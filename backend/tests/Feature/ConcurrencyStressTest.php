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

class ConcurrencyStressTest extends TestCase
{
    use RefreshDatabase;

    public function test_high_volume_100_concurrent_requests_for_single_unit_prevents_double_booking(): void
    {
        $camera = Camera::factory()->create([
            'name' => 'Sony FX3 Cinema Rig',
            'daily_price' => 750000,
        ]);

        // Only 1 single physical unit in inventory
        $unit = CameraUnit::factory()->create([
            'camera_id' => $camera->id,
            'unit_code' => 'CAM-FX3-ULTRA-01',
            'operational_status' => 'active',
        ]);

        $paymentMethod = PaymentMethod::factory()->create([
            'provider_name' => 'BCA Virtual Account',
            'type' => 'bank_transfer',
            'is_active' => true,
        ]);

        $startDate = now()->addDays(5)->toDateString();
        $endDate = now()->addDays(7)->toDateString();

        // 100 distinct customer users attempting to book simultaneously
        $customers = User::factory()->count(100)->create(['role' => 'customer']);

        $successCount = 0;
        $conflictCount = 0;
        $otherCount = 0;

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
            } else {
                $otherCount++;
            }
        }

        // Assert exact invariants
        $this->assertEquals(1, $successCount, 'Exactly 1 request out of 100 must succeed (HTTP 201).');
        $this->assertEquals(99, $conflictCount, 'Exactly 99 requests out of 100 must fail with conflict (HTTP 409).');
        $this->assertEquals(0, $otherCount, 'No unexpected error codes must occur.');

        // Invariant: Exactly 1 booking in database and 1 active unit allocation
        $this->assertEquals(1, Booking::count());
        $this->assertEquals(1, BookingItemUnit::whereNull('released_at')->count());
        $this->assertDatabaseHas('booking_item_units', [
            'camera_unit_id' => $unit->id,
            'released_at' => null,
        ]);
    }
}

