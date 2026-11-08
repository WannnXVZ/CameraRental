<?php

namespace Tests\Feature;

use App\Models\Camera;
use App\Models\CameraUnit;
use App\Models\PaymentMethod;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class BookingTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_preview_booking_calculation(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);
        $camera = Camera::factory()->create(['daily_price' => 250000]);

        $startDate = now()->addDays(2)->toDateString();
        $endDate = now()->addDays(3)->toDateString(); // 2 days inclusive

        $response = $this->actingAs($customer)->postJson('/api/v1/bookings/preview', [
            'fulfillment_method' => 'delivery',
            'items' => [
                [
                    'camera_id' => $camera->id,
                    'start_date' => $startDate,
                    'end_date' => $endDate,
                    'quantity' => 1,
                ],
            ],
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.rental_subtotal', 500000)
            ->assertJsonPath('data.delivery_fee', 50000)
            ->assertJsonPath('data.items.0.total_days', 2);
    }

    public function test_customer_can_create_booking_with_concurrency_lock(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);
        $camera = Camera::factory()->create(['daily_price' => 300000]);
        $unit = CameraUnit::factory()->create(['camera_id' => $camera->id, 'operational_status' => 'active']);
        $method = PaymentMethod::factory()->create(['is_active' => true]);

        $startDate = now()->addDays(1)->toDateString();
        $endDate = now()->addDays(3)->toDateString();
        $idempotencyKey = (string) Str::uuid();

        $response = $this->actingAs($customer)
            ->withHeader('Idempotency-Key', $idempotencyKey)
            ->postJson('/api/v1/bookings', [
                'fulfillment_method' => 'pickup',
                'payment_method_id' => $method->id,
                'notes' => 'Tolong siapkan ekstra kain pembersih optik.',
                'items' => [
                    [
                        'camera_id' => $camera->id,
                        'start_date' => $startDate,
                        'end_date' => $endDate,
                        'quantity' => 1,
                    ],
                ],
            ]);

        $response->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'pending_payment')
            ->assertJsonPath('data.items.0.item_units.0.camera_unit_id', $unit->id);

        $this->assertDatabaseHas('bookings', [
            'user_id' => $customer->id,
            'status' => 'pending_payment',
        ]);

        $this->assertDatabaseHas('booking_item_units', [
            'camera_unit_id' => $unit->id,
            'released_at' => null,
        ]);
    }

    public function test_anti_double_booking_rejects_overlapping_dates_with_409_conflict(): void
    {
        $custA = User::factory()->create(['role' => 'customer']);
        $custB = User::factory()->create(['role' => 'customer']);
        $camera = Camera::factory()->create();

        // Only 1 physical unit in inventory
        CameraUnit::factory()->create(['camera_id' => $camera->id, 'operational_status' => 'active']);
        $method = PaymentMethod::factory()->create(['is_active' => true]);

        $startDate = '2026-11-20';
        $endDate = '2026-11-25';

        // Customer A books the only unit
        $resA = $this->actingAs($custA)->postJson('/api/v1/bookings', [
            'fulfillment_method' => 'pickup',
            'payment_method_id' => $method->id,
            'items' => [
                [
                    'camera_id' => $camera->id,
                    'start_date' => $startDate,
                    'end_date' => $endDate,
                    'quantity' => 1,
                ],
            ],
        ]);
        $resA->assertStatus(201);

        // Customer B attempts to book overlapping dates (e.g. 2026-11-22 to 2026-11-28)
        $resB = $this->actingAs($custB)->postJson('/api/v1/bookings', [
            'fulfillment_method' => 'pickup',
            'payment_method_id' => $method->id,
            'items' => [
                [
                    'camera_id' => $camera->id,
                    'start_date' => '2026-11-22',
                    'end_date' => '2026-11-28',
                    'quantity' => 1,
                ],
            ],
        ]);

        // Must reject with 409 Conflict
        $resB->assertStatus(409);
    }

    public function test_idempotency_key_prevents_duplicate_booking(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);
        $camera = Camera::factory()->create();
        CameraUnit::factory()->create(['camera_id' => $camera->id, 'operational_status' => 'active']);
        $method = PaymentMethod::factory()->create(['is_active' => true]);

        $idempotencyKey = 'unique-key-12345';
        $payload = [
            'fulfillment_method' => 'pickup',
            'payment_method_id' => $method->id,
            'items' => [
                [
                    'camera_id' => $camera->id,
                    'start_date' => '2026-12-01',
                    'end_date' => '2026-12-03',
                    'quantity' => 1,
                ],
            ],
        ];

        // First attempt
        $res1 = $this->actingAs($customer)
            ->withHeader('Idempotency-Key', $idempotencyKey)
            ->postJson('/api/v1/bookings', $payload);
        $res1->assertStatus(201);
        $bookingId1 = $res1->json('data.id');

        // Second attempt with exact same key (e.g. network retry)
        $res2 = $this->actingAs($customer)
            ->withHeader('Idempotency-Key', $idempotencyKey)
            ->postJson('/api/v1/bookings', $payload);
        $res2->assertStatus(200);
        $bookingId2 = $res2->json('data.id');

        $this->assertEquals($bookingId1, $bookingId2);
    }

    public function test_customer_can_cancel_booking_and_unit_is_released(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);
        $camera = Camera::factory()->create();
        $unit = CameraUnit::factory()->create(['camera_id' => $camera->id, 'operational_status' => 'active']);
        $method = PaymentMethod::factory()->create(['is_active' => true]);

        $createRes = $this->actingAs($customer)->postJson('/api/v1/bookings', [
            'fulfillment_method' => 'pickup',
            'payment_method_id' => $method->id,
            'items' => [
                [
                    'camera_id' => $camera->id,
                    'start_date' => '2026-12-15',
                    'end_date' => '2026-12-18',
                    'quantity' => 1,
                ],
            ],
        ]);
        $bookingId = (string) $createRes->json('data.id');

        // Cancel booking
        $cancelRes = $this->actingAs($customer)->postJson("/api/v1/bookings/{$bookingId}/cancel", [
            'reason' => 'Perubahan jadwal syuting.',
        ]);

        $cancelRes->assertStatus(200)
            ->assertJsonPath('data.status', 'cancelled');

        // Unit allocation must now be released (released_at is NOT null)
        $this->assertDatabaseMissing('booking_item_units', [
            'camera_unit_id' => $unit->id,
            'released_at' => null,
        ]);
    }
}
