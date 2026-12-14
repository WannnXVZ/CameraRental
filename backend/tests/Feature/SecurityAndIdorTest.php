<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Camera;
use App\Models\CameraUnit;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\GuaranteeDocumentType;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\PaymentMethod;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SecurityAndIdorTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        RateLimiter::clear('auth');
        Storage::fake('private');
    }

    public function test_customer_cannot_view_or_access_another_customers_booking_idor(): void
    {
        $customerA = User::factory()->create(['role' => 'customer']);
        $customerB = User::factory()->create(['role' => 'customer']);

        $bookingA = Booking::factory()->create([
            'user_id' => $customerA->id,
            'status' => 'pending_payment',
        ]);

        // Customer B attempts to access Customer A's booking detail (scoped query returns 404)
        $response = $this->actingAs($customerB)->getJson("/api/v1/bookings/{$bookingA->id}");
        $this->assertTrue(in_array($response->status(), [403, 404], true));

        // Customer B attempts to cancel Customer A's booking
        $cancelResponse = $this->actingAs($customerB)->postJson("/api/v1/bookings/{$bookingA->id}/cancel", [
            'reason' => 'Malicious cancellation attempt',
        ]);
        $this->assertTrue(in_array($cancelResponse->status(), [403, 404], true));
    }

    public function test_customer_cannot_view_or_download_another_customers_invoice(): void
    {
        $customerA = User::factory()->create(['role' => 'customer']);
        $customerB = User::factory()->create(['role' => 'customer']);

        $bookingA = Booking::factory()->create([
            'user_id' => $customerA->id,
            'status' => 'confirmed',
        ]);

        $invoiceA = Invoice::create([
            'booking_id' => $bookingA->id,
            'invoice_number' => 'INV/2026/11/9999',
            'type' => 'rental',
            'status' => 'issued',
            'subtotal' => 500000,
            'delivery_fee' => 0,
            'penalty_total' => 0,
            'total' => 500000,
            'snapshot' => ['items' => []],
            'issued_at' => now(),
        ]);

        // Customer B attempts to view Customer A's invoice
        $response = $this->actingAs($customerB)->getJson("/api/v1/invoices/{$invoiceA->id}");
        $this->assertTrue(in_array($response->status(), [403, 404], true));

        // Customer B attempts to download Customer A's invoice PDF
        $pdfResponse = $this->actingAs($customerB)->getJson("/api/v1/invoices/{$invoiceA->id}/download");
        $this->assertTrue(in_array($pdfResponse->status(), [403, 404], true));
    }

    public function test_customer_cannot_view_or_modify_another_customers_cart(): void
    {
        $customerA = User::factory()->create(['role' => 'customer']);
        $customerB = User::factory()->create(['role' => 'customer']);

        $camera = Camera::factory()->create();

        $cartA = Cart::create(['user_id' => $customerA->id]);
        $cartItemA = CartItem::create([
            'cart_id' => $cartA->id,
            'camera_id' => $camera->id,
            'start_date' => now()->addDays(1)->toDateString(),
            'end_date' => now()->addDays(3)->toDateString(),
            'quantity' => 1,
        ]);

        // Customer B attempts to update Customer A's cart item (returns 404 as item is not in B's cart)
        $response = $this->actingAs($customerB)->putJson("/api/v1/cart/items/{$cartItemA->id}", [
            'quantity' => 5,
        ]);
        $this->assertTrue(in_array($response->status(), [403, 404], true));

        // Customer B attempts to delete Customer A's cart item
        $deleteResponse = $this->actingAs($customerB)->deleteJson("/api/v1/cart/items/{$cartItemA->id}");
        $this->assertTrue(in_array($deleteResponse->status(), [403, 404], true));
    }

    public function test_customer_cannot_upload_payment_or_document_for_another_customers_booking(): void
    {
        $customerA = User::factory()->create(['role' => 'customer']);
        $customerB = User::factory()->create(['role' => 'customer']);

        $paymentMethod = PaymentMethod::factory()->create(['is_active' => true]);

        $bookingA = Booking::factory()->create([
            'user_id' => $customerA->id,
            'status' => 'pending_payment',
        ]);

        Payment::create([
            'booking_id' => $bookingA->id,
            'payment_method_id' => $paymentMethod->id,
            'method_snapshot' => ['name' => 'BCA Virtual Account'],
            'amount_due' => 500000,
            'status' => 'pending',
        ]);

        $docType = GuaranteeDocumentType::factory()->create([
            'name' => 'KTP',
            'is_required' => true,
            'is_active' => true,
        ]);

        $file = UploadedFile::fake()->create('struk.jpg', 200, 'image/jpeg');

        // Customer B attempts to upload payment proof for Customer A's booking
        $paymentResponse = $this->actingAs($customerB)->postJson("/api/v1/bookings/{$bookingA->id}/payment-proof", [
            'file' => $file,
            'transfer_amount' => 500000,
            'transfer_date' => now()->toDateString(),
            'sender_bank' => 'BCA',
            'sender_account_name' => 'Attacker',
            'sender_account_number' => '1234567890',
        ]);
        $this->assertTrue(in_array($paymentResponse->status(), [403, 404], true));

        // Customer B attempts to upload guarantee document for Customer A's booking
        $docResponse = $this->actingAs($customerB)->postJson("/api/v1/bookings/{$bookingA->id}/documents", [
            'guarantee_document_type_id' => $docType->id,
            'document_number' => '3174052309920003',
            'file' => $file,
        ]);
        $this->assertTrue(in_array($docResponse->status(), [403, 404], true));
    }

    public function test_customer_is_forbidden_from_all_admin_endpoints_privilege_escalation(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);

        // Attempting to access Admin Dashboard summary
        $this->actingAs($customer)->getJson('/api/v1/admin/dashboard/summary')->assertStatus(403);

        // Attempting to access Admin Inventory
        $this->actingAs($customer)->getJson('/api/v1/admin/cameras')->assertStatus(403);

        // Attempting to access Admin System Settings
        $this->actingAs($customer)->getJson('/api/v1/admin/settings')->assertStatus(403);

        // Attempting to access Admin Reports
        $this->actingAs($customer)->getJson('/api/v1/admin/reports/transactions')->assertStatus(403);
    }

    public function test_brute_force_protection_rate_limiting_on_login(): void
    {
        User::factory()->create([
            'email' => 'victim@example.com',
            'password' => bcrypt('correct_password'),
            'role' => 'customer',
        ]);

        // Send 5 rapid invalid login attempts
        for ($i = 0; $i < 5; $i++) {
            $response = $this->postJson('/api/v1/auth/login', [
                'email' => 'victim@example.com',
                'password' => 'wrong_password_'.$i,
            ]);
            $this->assertEquals(401, $response->status());
        }

        // 6th attempt within the same minute must be rejected with 429 Too Many Requests
        $rateLimitedResponse = $this->postJson('/api/v1/auth/login', [
            'email' => 'victim@example.com',
            'password' => 'wrong_password_6',
        ]);

        $rateLimitedResponse->assertStatus(429);
    }

    public function test_user_role_cannot_be_mass_assigned_during_registration(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Test User',
            'email' => 'massassign@example.com',
            'phone' => '081234567899',
            'password' => 'StrongPass123!',
            'password_confirmation' => 'StrongPass123!',
            'role' => 'admin',
            'is_active' => false,
        ]);

        $response->assertStatus(201);
        $created = User::query()->where('email', 'massassign@example.com')->firstOrFail();
        $this->assertSame('customer', $created->role);
        $this->assertTrue($created->is_active);
        $this->assertNotContains('role', (new User)->getFillable());
        $this->assertNotContains('is_active', (new User)->getFillable());
    }

    public function test_csv_export_neutralizes_formula_injection_prefixes(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        Booking::factory()->create([
            'customer_name' => '=SUM(A1:A2)',
            'customer_email' => 'safe@example.com',
            'customer_phone' => '+628123456789',
            'status' => 'confirmed',
        ]);

        $response = $this->actingAs($admin)->get('/api/v1/admin/reports/transactions/export');
        $response->assertStatus(200);
        $csv = $response->getContent();
        $this->assertIsString($csv);
        $this->assertStringContainsString("'=SUM(A1:A2)", $csv);
        $this->assertStringContainsString("'+628123456789", $csv);
    }
}
