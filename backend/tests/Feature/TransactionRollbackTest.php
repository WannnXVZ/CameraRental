<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\BookingItem;
use App\Models\BookingItemUnit;
use App\Models\Camera;
use App\Models\CameraUnit;
use App\Models\PaymentMethod;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TransactionRollbackTest extends TestCase
{
    use RefreshDatabase;

    public function test_multi_item_checkout_rolls_back_completely_when_second_item_is_unavailable(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);
        $paymentMethod = PaymentMethod::factory()->create(['is_active' => true]);

        // Camera A has 1 unit available
        $cameraA = Camera::factory()->create(['daily_price' => 300000]);
        $unitA = CameraUnit::factory()->create([
            'camera_id' => $cameraA->id,
            'operational_status' => 'active',
        ]);

        // Camera B has 0 active units (e.g. only 1 unit that is under maintenance)
        $cameraB = Camera::factory()->create(['daily_price' => 500000]);
        CameraUnit::factory()->create([
            'camera_id' => $cameraB->id,
            'operational_status' => 'maintenance',
        ]);

        $startDate = now()->addDays(2)->toDateString();
        $endDate = now()->addDays(4)->toDateString();

        // Customer attempts to checkout both Camera A and Camera B together in 1 transaction
        $response = $this->actingAs($customer)->postJson('/api/v1/bookings', [
            'fulfillment_method' => 'pickup',
            'payment_method_id' => $paymentMethod->id,
            'items' => [
                [
                    'camera_id' => $cameraA->id,
                    'start_date' => $startDate,
                    'end_date' => $endDate,
                    'quantity' => 1,
                ],
                [
                    'camera_id' => $cameraB->id,
                    'start_date' => $startDate,
                    'end_date' => $endDate,
                    'quantity' => 1,
                ],
            ],
        ]);

        // Must reject with 409 Conflict due to Camera B being unavailable
        $response->assertStatus(409);

        // Verification of Transaction Rollback:
        // 1. Zero bookings created
        $this->assertEquals(0, Booking::count(), 'No partial booking should exist in database.');

        // 2. Zero booking items created
        $this->assertEquals(0, BookingItem::count(), 'No partial booking items should exist in database.');

        // 3. Zero booking item unit locks created
        $this->assertEquals(0, BookingItemUnit::count(), 'No unit allocation lock should exist in database.');

        // 4. Unit A must remain completely free and available for another customer
        $otherCustomer = User::factory()->create(['role' => 'customer']);
        $retryResponse = $this->actingAs($otherCustomer)->postJson('/api/v1/bookings', [
            'fulfillment_method' => 'pickup',
            'payment_method_id' => $paymentMethod->id,
            'items' => [
                [
                    'camera_id' => $cameraA->id,
                    'start_date' => $startDate,
                    'end_date' => $endDate,
                    'quantity' => 1,
                ],
            ],
        ]);

        // Camera A can immediately be booked by another customer because transaction rolled back cleanly
        $retryResponse->assertStatus(201);
        $this->assertEquals(1, Booking::count());
    }

    public function test_zero_orphaned_records_on_cancelled_booking_and_unit_release(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);
        $paymentMethod = PaymentMethod::factory()->create(['is_active' => true]);

        $camera = Camera::factory()->create(['daily_price' => 250000]);
        $unit = CameraUnit::factory()->create([
            'camera_id' => $camera->id,
            'operational_status' => 'active',
        ]);

        $startDate = now()->addDays(5)->toDateString();
        $endDate = now()->addDays(7)->toDateString();

        $createResponse = $this->actingAs($customer)->postJson('/api/v1/bookings', [
            'fulfillment_method' => 'pickup',
            'payment_method_id' => $paymentMethod->id,
            'items' => [
                [
                    'camera_id' => $camera->id,
                    'start_date' => $startDate,
                    'end_date' => $endDate,
                    'quantity' => 1,
                ],
            ],
        ]);

        $createResponse->assertStatus(201);
        $bookingId = $createResponse->json('data.id');

        // Verify active allocation lock exists
        $this->assertDatabaseHas('booking_item_units', [
            'camera_unit_id' => $unit->id,
            'released_at' => null,
        ]);

        // Customer cancels booking
        $cancelResponse = $this->actingAs($customer)->postJson("/api/v1/bookings/{$bookingId}/cancel", [
            'reason' => 'Perubahan rencana produksi shoot.',
        ]);
        $cancelResponse->assertStatus(200);

        // Verify status transitioned to cancelled
        $this->assertDatabaseHas('bookings', [
            'id' => $bookingId,
            'status' => 'cancelled',
        ]);

        // Verify unit lock released_at is set (unit released back to pool)
        $this->assertDatabaseMissing('booking_item_units', [
            'camera_unit_id' => $unit->id,
            'released_at' => null,
        ]);
    }
}

