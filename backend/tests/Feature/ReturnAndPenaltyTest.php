<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\BookingItem;
use App\Models\BookingItemUnit;
use App\Models\Camera;
use App\Models\CameraUnit;
use App\Models\Penalty;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReturnAndPenaltyTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_receive_physical_return(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $booking = Booking::factory()->create(['status' => 'ongoing']);

        $response = $this->actingAs($admin)->postJson("/api/v1/admin/bookings/{$booking->id}/returns/receive", [
            'notes' => 'Unit diterima di counter cabang Senayan.',
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'inspecting');

        $this->assertDatabaseHas('returns', [
            'booking_id' => $booking->id,
            'status' => 'inspecting',
            'received_by' => $admin->id,
        ]);
    }

    public function test_receiving_return_fails_if_booking_not_ongoing(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $booking = Booking::factory()->create(['status' => 'confirmed']);

        $response = $this->actingAs($admin)->postJson("/api/v1/admin/bookings/{$booking->id}/returns/receive");

        $response->assertStatus(422);
    }

    public function test_admin_can_inspect_unit_on_time_with_good_condition(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $camera = Camera::factory()->create(['daily_price' => 300000]);
        $unit = CameraUnit::factory()->create(['camera_id' => $camera->id, 'operational_status' => 'active']);

        $startDate = now()->subDays(3)->toDateString();
        $endDate = now()->toDateString(); // return today before end of day -> on-time

        $booking = Booking::factory()->create(['status' => 'ongoing']);
        $item = BookingItem::factory()->create([
            'booking_id' => $booking->id,
            'camera_id' => $camera->id,
            'daily_price_snapshot' => 300000,
            'start_date' => $startDate,
            'end_date' => $endDate,
        ]);
        $itemUnit = BookingItemUnit::factory()->create([
            'booking_item_id' => $item->id,
            'camera_unit_id' => $unit->id,
            'start_date' => $startDate,
            'end_date' => $endDate,
        ]);

        // Start return reception
        $this->actingAs($admin)->postJson("/api/v1/admin/bookings/{$booking->id}/returns/receive");

        // Inspect unit
        $response = $this->actingAs($admin)->postJson("/api/v1/admin/bookings/{$booking->id}/returns/inspect", [
            'booking_item_unit_id' => $itemUnit->id,
            'returned_at' => now()->toIso8601String(),
            'condition_result' => 'good',
            'notes' => 'Kondisi mulus sempurna tanpa cacat.',
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.condition_result', 'good')
            ->assertJsonPath('data.late_days', 0);

        $this->assertDatabaseHas('return_items', [
            'booking_item_unit_id' => $itemUnit->id,
            'condition_result' => 'good',
            'late_days' => 0,
        ]);

        $this->assertEquals(0, Penalty::query()->where('booking_id', $booking->id)->count());
        $this->assertDatabaseHas('camera_units', [
            'id' => $unit->id,
            'operational_status' => 'active',
        ]);
    }

    public function test_admin_inspect_unit_late_with_damage_creates_penalties_and_updates_unit_status(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $camera = Camera::factory()->create(['daily_price' => 200000]);
        $unit = CameraUnit::factory()->create(['camera_id' => $camera->id, 'operational_status' => 'active']);

        $startDate = now()->subDays(5)->toDateString();
        $endDate = now()->subDays(2)->toDateString(); // scheduled end was 2 days ago

        $booking = Booking::factory()->create(['status' => 'ongoing']);
        $item = BookingItem::factory()->create([
            'booking_id' => $booking->id,
            'camera_id' => $camera->id,
            'daily_price_snapshot' => 200000,
            'start_date' => $startDate,
            'end_date' => $endDate,
        ]);
        $itemUnit = BookingItemUnit::factory()->create([
            'booking_item_id' => $item->id,
            'camera_unit_id' => $unit->id,
            'start_date' => $startDate,
            'end_date' => $endDate,
        ]);

        // Start return reception
        $this->actingAs($admin)->postJson("/api/v1/admin/bookings/{$booking->id}/returns/receive");

        // Inspect unit late (returned now, which is ~2 days late) with damage
        $response = $this->actingAs($admin)->postJson("/api/v1/admin/bookings/{$booking->id}/returns/inspect", [
            'booking_item_unit_id' => $itemUnit->id,
            'returned_at' => now()->toIso8601String(),
            'condition_result' => 'damaged',
            'damage_fee' => 350000,
            'notes' => 'Terdapat goresan dalam pada mount lensa.',
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.condition_result', 'damaged');

        // Check unit operational_status transitioned to damaged
        $this->assertDatabaseHas('camera_units', [
            'id' => $unit->id,
            'operational_status' => 'damaged',
        ]);

        // Check late penalty generated (at least 1-2 days)
        $this->assertDatabaseHas('penalties', [
            'booking_id' => $booking->id,
            'type' => 'late',
            'status' => 'unpaid',
        ]);

        // Check damage penalty generated
        $this->assertDatabaseHas('penalties', [
            'booking_id' => $booking->id,
            'type' => 'damage',
            'amount' => 350000,
            'status' => 'unpaid',
        ]);
    }

    public function test_admin_can_complete_return_releasing_units_and_completing_booking(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $camera = Camera::factory()->create();
        $unit = CameraUnit::factory()->create(['camera_id' => $camera->id]);

        $booking = Booking::factory()->create(['status' => 'ongoing']);
        $item = BookingItem::factory()->create(['booking_id' => $booking->id, 'camera_id' => $camera->id]);
        $itemUnit = BookingItemUnit::factory()->create([
            'booking_item_id' => $item->id,
            'camera_unit_id' => $unit->id,
        ]);

        // Receive
        $this->actingAs($admin)->postJson("/api/v1/admin/bookings/{$booking->id}/returns/receive");

        // Inspect unit
        $this->actingAs($admin)->postJson("/api/v1/admin/bookings/{$booking->id}/returns/inspect", [
            'booking_item_unit_id' => $itemUnit->id,
            'condition_result' => 'good',
        ]);

        // Complete return
        $response = $this->actingAs($admin)->postJson("/api/v1/admin/bookings/{$booking->id}/returns/complete");

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'completed');

        // Verify booking status
        $this->assertDatabaseHas('bookings', [
            'id' => $booking->id,
            'status' => 'completed',
        ]);

        // Verify return status
        $this->assertDatabaseHas('returns', [
            'booking_id' => $booking->id,
            'status' => 'completed',
        ]);

        // Verify booking item unit released_at is set
        $this->assertNotNull($itemUnit->fresh()->released_at);

        // Verify status history
        $this->assertDatabaseHas('booking_status_histories', [
            'booking_id' => $booking->id,
            'from_status' => 'ongoing',
            'to_status' => 'completed',
        ]);
    }

    public function test_complete_return_fails_if_units_are_uninspected(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $booking = Booking::factory()->create(['status' => 'ongoing']);
        $item = BookingItem::factory()->create(['booking_id' => $booking->id]);
        BookingItemUnit::factory()->create(['booking_item_id' => $item->id]);

        // Receive return without inspecting item
        $this->actingAs($admin)->postJson("/api/v1/admin/bookings/{$booking->id}/returns/receive");

        $response = $this->actingAs($admin)->postJson("/api/v1/admin/bookings/{$booking->id}/returns/complete");

        $response->assertStatus(422)
            ->assertJsonPath('message', 'Masih ada unit yang belum selesai diperiksa (0/1).');
    }

    public function test_admin_can_list_and_update_penalties(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $booking = Booking::factory()->create();

        $penalty = Penalty::factory()->create([
            'booking_id' => $booking->id,
            'type' => 'late',
            'amount' => 150000,
            'status' => 'unpaid',
            'created_by' => $admin->id,
        ]);

        // List penalties
        $listRes = $this->actingAs($admin)->getJson("/api/v1/admin/bookings/{$booking->id}/penalties");
        $listRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $penalty->id);

        // Mark penalty as paid
        $updateRes = $this->actingAs($admin)->patchJson("/api/v1/admin/penalties/{$penalty->id}", [
            'status' => 'paid',
        ]);

        $updateRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'paid');

        $this->assertDatabaseHas('penalties', [
            'id' => $penalty->id,
            'status' => 'paid',
        ]);
        $this->assertNotNull($penalty->fresh()->paid_at);
    }
}
