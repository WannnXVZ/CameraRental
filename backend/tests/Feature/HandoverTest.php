<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\BookingItem;
use App\Models\BookingItemUnit;
use App\Models\Camera;
use App\Models\CameraUnit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HandoverTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_schedule_outbound_fulfillment(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $customer = User::factory()->create(['role' => 'customer']);

        $booking = Booking::factory()->create([
            'user_id' => $customer->id,
            'status' => 'confirmed',
            'fulfillment_method' => 'delivery',
            'delivery_fee' => 50000,
        ]);

        $scheduledAt = now()->addDay()->setHour(10)->setMinute(0)->toIso8601String();

        $response = $this->actingAs($admin)->postJson("/api/v1/admin/bookings/{$booking->id}/fulfillment/schedule", [
            'scheduled_at' => $scheduledAt,
            'method' => 'delivery',
            'courier_name' => 'Budi Express',
            'courier_phone' => '081234567890',
            'notes' => 'Antar sebelum jam makan siang.',
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.method', 'delivery')
            ->assertJsonPath('data.courier_name', 'Budi Express')
            ->assertJsonPath('data.status', 'scheduled');

        $this->assertDatabaseHas('fulfillments', [
            'booking_id' => $booking->id,
            'direction' => 'outbound',
            'courier_name' => 'Budi Express',
            'status' => 'scheduled',
        ]);
    }

    public function test_scheduling_fails_if_booking_not_confirmed(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $booking = Booking::factory()->create(['status' => 'pending_payment']);

        $response = $this->actingAs($admin)->postJson("/api/v1/admin/bookings/{$booking->id}/fulfillment/schedule", [
            'scheduled_at' => now()->addDay()->toIso8601String(),
        ]);

        $response->assertStatus(422);
    }

    public function test_customer_cannot_access_handover_endpoints(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);
        $booking = Booking::factory()->create(['status' => 'confirmed']);

        $response = $this->actingAs($customer)->postJson("/api/v1/admin/bookings/{$booking->id}/fulfillment/schedule", [
            'scheduled_at' => now()->addDay()->toIso8601String(),
        ]);

        $response->assertStatus(403);
    }

    public function test_admin_can_swap_unit_with_another_available_unit_of_same_camera(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $customer = User::factory()->create(['role' => 'customer']);

        $camera = Camera::factory()->create();
        $unitA = CameraUnit::factory()->create(['camera_id' => $camera->id, 'unit_code' => 'CAM-001', 'operational_status' => 'active']);
        $unitB = CameraUnit::factory()->create(['camera_id' => $camera->id, 'unit_code' => 'CAM-002', 'operational_status' => 'active']);

        $startDate = now()->addDays(2)->toDateString();
        $endDate = now()->addDays(4)->toDateString();

        $booking = Booking::factory()->create([
            'user_id' => $customer->id,
            'status' => 'confirmed',
        ]);

        $bookingItem = BookingItem::factory()->create([
            'booking_id' => $booking->id,
            'camera_id' => $camera->id,
            'start_date' => $startDate,
            'end_date' => $endDate,
        ]);

        $itemUnit = BookingItemUnit::factory()->create([
            'booking_item_id' => $bookingItem->id,
            'camera_unit_id' => $unitA->id,
            'unit_code_snapshot' => $unitA->unit_code,
            'start_date' => $startDate,
            'end_date' => $endDate,
        ]);

        $response = $this->actingAs($admin)->postJson("/api/v1/admin/bookings/{$booking->id}/handover/swap-unit", [
            'booking_item_unit_id' => $itemUnit->id,
            'new_camera_unit_id' => $unitB->id,
            'reason' => 'Unit awal sensor kotor sebelum diserahkan.',
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.camera_unit_id', $unitB->id)
            ->assertJsonPath('data.unit_code_snapshot', 'CAM-002');

        $this->assertDatabaseHas('booking_item_units', [
            'id' => $itemUnit->id,
            'camera_unit_id' => $unitB->id,
            'unit_code_snapshot' => 'CAM-002',
        ]);

        $this->assertDatabaseHas('booking_status_histories', [
            'booking_id' => $booking->id,
            'actor_type' => 'admin',
            'actor_id' => $admin->id,
        ]);
    }

    public function test_swap_fails_if_new_unit_is_from_different_camera_model(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $cameraA = Camera::factory()->create();
        $cameraB = Camera::factory()->create();

        $unitA = CameraUnit::factory()->create(['camera_id' => $cameraA->id, 'operational_status' => 'active']);
        $unitOther = CameraUnit::factory()->create(['camera_id' => $cameraB->id, 'operational_status' => 'active']);

        $booking = Booking::factory()->create(['status' => 'confirmed']);
        $bookingItem = BookingItem::factory()->create(['booking_id' => $booking->id, 'camera_id' => $cameraA->id]);
        $itemUnit = BookingItemUnit::factory()->create([
            'booking_item_id' => $bookingItem->id,
            'camera_unit_id' => $unitA->id,
        ]);

        $response = $this->actingAs($admin)->postJson("/api/v1/admin/bookings/{$booking->id}/handover/swap-unit", [
            'booking_item_unit_id' => $itemUnit->id,
            'new_camera_unit_id' => $unitOther->id,
            'reason' => 'Ingin tukar model.',
        ]);

        $response->assertStatus(422)
            ->assertJsonPath('message', 'Unit pengganti harus merupakan model kamera yang sama.');
    }

    public function test_swap_fails_if_new_unit_is_already_booked_on_overlapping_dates(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $camera = Camera::factory()->create();

        $unitA = CameraUnit::factory()->create(['camera_id' => $camera->id, 'operational_status' => 'active']);
        $unitB = CameraUnit::factory()->create(['camera_id' => $camera->id, 'operational_status' => 'active']);

        $startDate = now()->addDays(2)->toDateString();
        $endDate = now()->addDays(5)->toDateString();

        // Booking 1
        $booking1 = Booking::factory()->create(['status' => 'confirmed']);
        $item1 = BookingItem::factory()->create(['booking_id' => $booking1->id, 'camera_id' => $camera->id, 'start_date' => $startDate, 'end_date' => $endDate]);
        $itemUnit1 = BookingItemUnit::factory()->create([
            'booking_item_id' => $item1->id,
            'camera_unit_id' => $unitA->id,
            'start_date' => $startDate,
            'end_date' => $endDate,
        ]);

        // Booking 2 has unitB on overlapping dates
        $booking2 = Booking::factory()->create(['status' => 'confirmed']);
        $item2 = BookingItem::factory()->create(['booking_id' => $booking2->id, 'camera_id' => $camera->id, 'start_date' => $startDate, 'end_date' => $endDate]);
        BookingItemUnit::factory()->create([
            'booking_item_id' => $item2->id,
            'camera_unit_id' => $unitB->id,
            'start_date' => $startDate,
            'end_date' => $endDate,
            'released_at' => null,
        ]);

        // Attempt to swap booking 1 to unit B
        $response = $this->actingAs($admin)->postJson("/api/v1/admin/bookings/{$booking1->id}/handover/swap-unit", [
            'booking_item_unit_id' => $itemUnit1->id,
            'new_camera_unit_id' => $unitB->id,
            'reason' => 'Unit rusak.',
        ]);

        $response->assertStatus(409);
    }

    public function test_admin_can_complete_handover_transitioning_booking_to_ongoing(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $camera = Camera::factory()->create();
        $unit = CameraUnit::factory()->create(['camera_id' => $camera->id, 'operational_status' => 'active']);

        $booking = Booking::factory()->create(['status' => 'confirmed', 'fulfillment_method' => 'pickup']);
        $bookingItem = BookingItem::factory()->create(['booking_id' => $booking->id, 'camera_id' => $camera->id]);
        $itemUnit = BookingItemUnit::factory()->create([
            'booking_item_id' => $bookingItem->id,
            'camera_unit_id' => $unit->id,
            'unit_code_snapshot' => $unit->unit_code,
        ]);

        $response = $this->actingAs($admin)->postJson("/api/v1/admin/bookings/{$booking->id}/handover/complete", [
            'items' => [
                [
                    'booking_item_unit_id' => $itemUnit->id,
                    'notes' => 'Body mulus, sensor bersih, baterai 100%.',
                ],
            ],
            'proof_path' => 'proofs/handover_signed.jpg',
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'ongoing');

        $this->assertDatabaseHas('bookings', [
            'id' => $booking->id,
            'status' => 'ongoing',
        ]);

        $this->assertDatabaseHas('booking_item_units', [
            'id' => $itemUnit->id,
            'handover_condition_notes' => 'Body mulus, sensor bersih, baterai 100%.',
        ]);

        $this->assertDatabaseHas('fulfillments', [
            'booking_id' => $booking->id,
            'status' => 'completed',
            'proof_path' => 'proofs/handover_signed.jpg',
        ]);

        $this->assertDatabaseHas('booking_status_histories', [
            'booking_id' => $booking->id,
            'from_status' => 'confirmed',
            'to_status' => 'ongoing',
        ]);
    }
}
