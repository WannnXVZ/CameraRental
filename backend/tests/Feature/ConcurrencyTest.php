<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\BookingItemUnit;
use App\Models\Camera;
use App\Models\CameraUnit;
use App\Models\PaymentMethod;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ConcurrencyTest extends TestCase
{
    use RefreshDatabase;

    public function test_concurrent_booking_attempts_for_single_unit_results_in_exactly_one_success(): void
    {
        $camera = Camera::factory()->create([
            'name' => 'Sony FX3 Cinema Camera',
            'daily_price' => 750000,
        ]);

        // Only 1 single physical unit in inventory
        $unit = CameraUnit::factory()->create([
            'camera_id' => $camera->id,
            'unit_code' => 'CAM-FX3-01',
            'operational_status' => 'active',
        ]);

        $paymentMethod = PaymentMethod::factory()->create(['is_active' => true]);

        $startDate = now()->addDays(3)->toDateString();
        $endDate = now()->addDays(5)->toDateString();

        // Create 20 distinct customers attempting to book the exact same unit for identical dates
        $customers = User::factory()->count(20)->create(['role' => 'customer']);

        $successCount = 0;
        $conflictCount = 0;

        foreach ($customers as $customer) {
            $response = $this->actingAs($customer)->postJson('/api/v1/bookings', [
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

            if ($response->status() === 201) {
                $successCount++;
            } elseif ($response->status() === 409) {
                $conflictCount++;
            }
        }

        // Exactly 1 must succeed, remaining 19 must fail with 409
        $this->assertEquals(1, $successCount, 'Exactly 1 customer must successfully book the single physical unit.');
        $this->assertEquals(19, $conflictCount, 'All 19 conflicting requests must receive HTTP 409 Conflict.');

        // Database verification: Exactly 1 booking record and 1 unit allocation
        $this->assertEquals(1, Booking::count());
        $this->assertEquals(1, BookingItemUnit::whereNull('released_at')->count());
        $this->assertDatabaseHas('booking_item_units', [
            'camera_unit_id' => $unit->id,
            'released_at' => null,
        ]);
    }

    public function test_concurrent_booking_for_multiple_units_allocates_up_to_capacity(): void
    {
        $camera = Camera::factory()->create([
            'name' => 'Canon EOS R5',
            'daily_price' => 550000,
        ]);

        // Exactly 3 physical units in inventory
        CameraUnit::factory()->count(3)->create([
            'camera_id' => $camera->id,
            'operational_status' => 'active',
        ]);

        $paymentMethod = PaymentMethod::factory()->create(['is_active' => true]);

        $startDate = now()->addDays(7)->toDateString();
        $endDate = now()->addDays(9)->toDateString();

        // 10 concurrent customer requests
        $customers = User::factory()->count(10)->create(['role' => 'customer']);

        $successCount = 0;
        $conflictCount = 0;

        foreach ($customers as $customer) {
            $response = $this->actingAs($customer)->postJson('/api/v1/bookings', [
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

            if ($response->status() === 201) {
                $successCount++;
            } elseif ($response->status() === 409) {
                $conflictCount++;
            }
        }

        // Exactly 3 must succeed, 7 must be rejected with 409
        $this->assertEquals(3, $successCount, 'Exactly 3 customers can book the 3 available physical units.');
        $this->assertEquals(7, $conflictCount, 'Remaining 7 requests must receive HTTP 409 Conflict.');

        $this->assertEquals(3, Booking::count());
        $this->assertEquals(3, BookingItemUnit::whereNull('released_at')->count());
    }
}

