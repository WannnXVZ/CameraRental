<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\BookingItem;
use App\Models\BookingItemUnit;
use App\Models\DeviceToken;
use App\Models\User;
use App\Notifications\BookingCreatedNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class NotificationAndJobsTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_manage_in_app_notifications(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);
        $booking = Booking::factory()->create(['user_id' => $customer->id]);

        // Send two notifications
        $customer->notify(new BookingCreatedNotification($booking));
        $customer->notify(new BookingCreatedNotification($booking));

        // 1. Check unread count
        $countRes = $this->actingAs($customer)->getJson('/api/v1/notifications/unread-count');
        $countRes->assertStatus(200)
            ->assertJsonPath('data.unread_count', 2);

        // 2. List notifications
        $listRes = $this->actingAs($customer)->getJson('/api/v1/notifications');
        $listRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonCount(2, 'data');

        $notifId = (string) $listRes->json('data.0.id');

        // 3. Mark single notification as read
        $readRes = $this->actingAs($customer)->patchJson("/api/v1/notifications/{$notifId}/read");
        $readRes->assertStatus(200)
            ->assertJsonPath('success', true);

        // Verify unread count is now 1
        $countAfter = $this->actingAs($customer)->getJson('/api/v1/notifications/unread-count');
        $countAfter->assertJsonPath('data.unread_count', 1);

        // 4. Mark all as read
        $markAllRes = $this->actingAs($customer)->postJson('/api/v1/notifications/mark-all-read');
        $markAllRes->assertStatus(200);

        $countFinal = $this->actingAs($customer)->getJson('/api/v1/notifications/unread-count');
        $countFinal->assertJsonPath('data.unread_count', 0);
    }

    public function test_job_expire_pending_bookings_cancels_and_releases_units(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);

        // Booking 1: Expired
        $expiredBooking = Booking::factory()->create([
            'user_id' => $customer->id,
            'status' => 'pending_payment',
            'expires_at' => Carbon::now()->subMinutes(10),
        ]);
        $item1 = BookingItem::factory()->create(['booking_id' => $expiredBooking->id]);
        $itemUnit1 = BookingItemUnit::factory()->create(['booking_item_id' => $item1->id, 'released_at' => null]);

        // Booking 2: Still active
        $activeBooking = Booking::factory()->create([
            'user_id' => $customer->id,
            'status' => 'pending_payment',
            'expires_at' => Carbon::now()->addHour(),
        ]);
        $item2 = BookingItem::factory()->create(['booking_id' => $activeBooking->id]);
        $itemUnit2 = BookingItemUnit::factory()->create(['booking_item_id' => $item2->id, 'released_at' => null]);

        // Run artisan command
        $this->artisan('booking:expire-pending')
            ->expectsOutputToContain('Berhasil membatalkan 1 booking')
            ->assertExitCode(0);

        // Verify expired booking is cancelled and unit is released
        $this->assertDatabaseHas('bookings', [
            'id' => $expiredBooking->id,
            'status' => 'cancelled',
            'cancelled_by' => null,
        ]);
        $this->assertNotNull($itemUnit1->fresh()->released_at);

        // Verify active booking is untouched
        $this->assertDatabaseHas('bookings', [
            'id' => $activeBooking->id,
            'status' => 'pending_payment',
        ]);
        $this->assertNull($itemUnit2->fresh()->released_at);
    }

    public function test_job_remind_payment_and_handover_schedule(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);

        // Booking nearing payment expiration
        Booking::factory()->create([
            'user_id' => $customer->id,
            'status' => 'pending_payment',
            'expires_at' => Carbon::now()->addMinutes(15),
        ]);

        $this->artisan('booking:remind-payment')
            ->expectsOutputToContain('Pengingat batas waktu pembayaran dikirimkan ke 1 pesanan.')
            ->assertExitCode(0);

        // Booking confirmed starting today
        Booking::factory()->create([
            'user_id' => $customer->id,
            'status' => 'confirmed',
            'start_date' => Carbon::today()->toDateString(),
        ]);

        $this->artisan('booking:remind-handover')
            ->expectsOutputToContain('Pengingat jadwal serah-terima dikirimkan ke 1 pesanan.')
            ->assertExitCode(0);
    }

    public function test_job_check_overdue_returns(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);

        // Ongoing booking past end_date
        Booking::factory()->create([
            'user_id' => $customer->id,
            'status' => 'ongoing',
            'end_date' => Carbon::yesterday()->toDateString(),
        ]);

        $this->artisan('booking:check-overdue')
            ->expectsOutputToContain('1 pesanan terdeteksi')
            ->assertExitCode(0);
    }

    public function test_job_cleanup_stale_device_tokens(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);

        // Stale token (> 90 days ago)
        $staleToken = DeviceToken::factory()->create([
            'user_id' => $customer->id,
            'token' => 'ExponentPushToken[stale_token_123]',
            'last_used_at' => Carbon::now()->subDays(100),
        ]);

        // Fresh token (< 90 days ago)
        $freshToken = DeviceToken::factory()->create([
            'user_id' => $customer->id,
            'token' => 'ExponentPushToken[fresh_token_456]',
            'last_used_at' => Carbon::now()->subDays(10),
        ]);

        $this->artisan('system:cleanup')
            ->expectsOutputToContain('1 device token usang dihapus')
            ->assertExitCode(0);

        $this->assertDatabaseMissing('device_tokens', ['id' => $staleToken->id]);
        $this->assertDatabaseHas('device_tokens', ['id' => $freshToken->id]);
    }
}
