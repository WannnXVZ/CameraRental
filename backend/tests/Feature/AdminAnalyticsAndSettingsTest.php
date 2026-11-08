<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\BookingItem;
use App\Models\Camera;
use App\Models\CameraUnit;
use App\Models\Penalty;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminAnalyticsAndSettingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_access_dashboard_metrics_and_charts(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $customer = User::factory()->create(['role' => 'customer']);

        $camera = Camera::factory()->create(['brand' => 'Sony', 'name' => 'Sony A7 IV']);
        CameraUnit::factory()->create(['camera_id' => $camera->id, 'operational_status' => 'active']);

        $booking = Booking::factory()->create([
            'user_id' => $customer->id,
            'status' => 'ongoing',
            'rental_subtotal' => 500000,
            'delivery_fee' => 50000,
            'total_amount' => 550000,
        ]);
        BookingItem::factory()->create([
            'booking_id' => $booking->id,
            'camera_id' => $camera->id,
        ]);

        // 1. Summary metrics
        $summaryRes = $this->actingAs($admin)->getJson('/api/v1/admin/dashboard/summary');
        $summaryRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.active_rentals', 1)
            ->assertJsonPath('data.revenue.all_time', 550000);

        // 2. Revenue chart
        $chartRes = $this->actingAs($admin)->getJson('/api/v1/admin/dashboard/revenue-chart?period=7d');
        $chartRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonCount(7, 'data');

        // 3. Top cameras & inventory distribution
        $topRes = $this->actingAs($admin)->getJson('/api/v1/admin/dashboard/top-cameras');
        $topRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.unit_status_breakdown.active', 1)
            ->assertJsonPath('data.top_cameras.0.id', $camera->id);
    }

    public function test_admin_can_view_and_export_reports(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $customer = User::factory()->create(['role' => 'customer']);

        $camera = Camera::factory()->create(['brand' => 'Canon', 'name' => 'Canon EOS R5']);
        CameraUnit::factory()->create(['camera_id' => $camera->id]);

        $booking = Booking::factory()->create([
            'user_id' => $customer->id,
            'status' => 'completed',
            'rental_subtotal' => 800000,
            'delivery_fee' => 0,
            'total_amount' => 800000,
        ]);
        BookingItem::factory()->create([
            'booking_id' => $booking->id,
            'camera_id' => $camera->id,
            'total_days' => 2,
        ]);

        Penalty::factory()->create([
            'booking_id' => $booking->id,
            'type' => 'late',
            'amount' => 100000,
            'status' => 'paid',
            'paid_at' => now(),
            'created_by' => $admin->id,
        ]);

        // 1. Transactions Report & CSV Export
        $txRes = $this->actingAs($admin)->getJson('/api/v1/admin/reports/transactions');
        $txRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonCount(1, 'data');

        $txCsv = $this->actingAs($admin)->get('/api/v1/admin/reports/transactions/export');
        $txCsv->assertStatus(200)
            ->assertHeader('content-type', 'text/csv; charset=UTF-8');
        $this->assertStringContainsString($booking->booking_code, $txCsv->getContent());

        // 2. Revenue Report & CSV Export
        $revRes = $this->actingAs($admin)->getJson('/api/v1/admin/reports/revenue');
        $revRes->assertStatus(200)
            ->assertJsonPath('data.rental_subtotal', 800000)
            ->assertJsonPath('data.penalties_collected', 100000)
            ->assertJsonPath('data.gross_revenue', 900000);

        $revCsv = $this->actingAs($admin)->get('/api/v1/admin/reports/revenue/export');
        $revCsv->assertStatus(200)
            ->assertHeader('content-type', 'text/csv; charset=UTF-8');

        // 3. Unit Utilization Report & CSV Export
        $utilRes = $this->actingAs($admin)->getJson('/api/v1/admin/reports/utilization');
        $utilRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.0.name', 'Canon EOS R5')
            ->assertJsonPath('data.0.rented_days_sum', 2);

        $utilCsv = $this->actingAs($admin)->get('/api/v1/admin/reports/utilization/export');
        $utilCsv->assertStatus(200)
            ->assertHeader('content-type', 'text/csv; charset=UTF-8');

        // 4. Penalty Report & CSV Export
        $penRes = $this->actingAs($admin)->getJson('/api/v1/admin/reports/penalties');
        $penRes->assertStatus(200)
            ->assertJsonPath('data.summary.total_amount', 100000)
            ->assertJsonPath('data.summary.paid_amount', 100000);

        $penCsv = $this->actingAs($admin)->get('/api/v1/admin/reports/penalties/export');
        $penCsv->assertStatus(200)
            ->assertHeader('content-type', 'text/csv; charset=UTF-8');
    }

    public function test_admin_can_manage_system_settings(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        Setting::set('store.name', 'Camera Rental Indonesia', $admin->id, 'Nama resmi rental');

        // List settings
        $listRes = $this->actingAs($admin)->getJson('/api/v1/admin/settings');
        $listRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.0.key', 'store.name');

        // Update settings
        $updateRes = $this->actingAs($admin)->patchJson('/api/v1/admin/settings', [
            'settings' => [
                'booking.payment_timeout_minutes' => 120,
                'booking.deposit_percentage' => 25,
            ],
        ]);

        $updateRes->assertStatus(200)
            ->assertJsonPath('success', true);

        $this->assertEquals(120, Setting::get('booking.payment_timeout_minutes'));
        $this->assertEquals(25, Setting::get('booking.deposit_percentage'));
    }

    public function test_health_check_endpoint(): void
    {
        $response = $this->getJson('/api/v1/health');

        $response->assertStatus(200)
            ->assertJsonPath('status', 'healthy')
            ->assertJsonPath('services.database', true)
            ->assertJsonPath('services.storage', true)
            ->assertJsonPath('services.cache', true);
    }

    public function test_customer_cannot_access_admin_analytics_and_settings(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);

        $res1 = $this->actingAs($customer)->getJson('/api/v1/admin/dashboard/summary');
        $res1->assertStatus(403);

        $res2 = $this->actingAs($customer)->getJson('/api/v1/admin/reports/transactions');
        $res2->assertStatus(403);

        $res3 = $this->actingAs($customer)->getJson('/api/v1/admin/settings');
        $res3->assertStatus(403);
    }
}
