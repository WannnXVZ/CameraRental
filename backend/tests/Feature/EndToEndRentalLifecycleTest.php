<?php

namespace Tests\Feature;

use App\Models\Camera;
use App\Models\CameraUnit;
use App\Models\Category;
use App\Models\GuaranteeDocumentType;
use App\Models\PaymentMethod;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class EndToEndRentalLifecycleTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('private');
        Storage::fake('public');
    }

    public function test_complete_end_to_end_rental_lifecycle_from_guest_to_review(): void
    {
        // ---------------------------------------------------------
        // SETUP: Base Master Data
        // ---------------------------------------------------------
        $admin = User::factory()->create([
            'name' => 'Admin Operasional Senayan',
            'email' => 'admin.senayan@camerarental.test',
            'role' => 'admin',
        ]);

        $category = Category::factory()->create([
            'name' => 'Mirrorless Full-Frame',
            'slug' => 'mirrorless-full-frame',
            'is_active' => true,
        ]);

        $camera = Camera::factory()->create([
            'category_id' => $category->id,
            'name' => 'Sony Alpha A7 IV Body',
            'slug' => 'sony-alpha-a7-iv-body',
            'brand' => 'Sony',
            'daily_price' => 350000,
            'is_active' => true,
        ]);

        // Physical camera unit
        $unit = CameraUnit::factory()->create([
            'camera_id' => $camera->id,
            'unit_code' => 'CAM-SNY-A7M4-01',
            'serial_number' => 'SN-78901234',
            'operational_status' => 'active',
        ]);

        $paymentMethod = PaymentMethod::factory()->create([
            'provider_name' => 'BCA Virtual Account',
            'type' => 'bank_transfer',
            'is_active' => true,
        ]);

        $docType = GuaranteeDocumentType::factory()->create([
            'name' => 'KTP Elektronik',
            'is_required' => true,
            'is_active' => true,
        ]);

        // ---------------------------------------------------------
        // STEP 1: Guest User Registration
        // ---------------------------------------------------------
        $regResponse = $this->postJson('/api/v1/auth/register', [
            'name' => 'Arya Sinematografer',
            'email' => 'arya.cinema@example.com',
            'phone' => '081299887766',
            'password' => 'RahasiaKamera2026!',
            'password_confirmation' => 'RahasiaKamera2026!',
        ]);

        $regResponse->assertStatus(201)
            ->assertJsonPath('success', true);

        $customer = User::query()->where('email', 'arya.cinema@example.com')->firstOrFail();
        $this->assertEquals('customer', $customer->role);

        // ---------------------------------------------------------
        // STEP 2: Public Catalog Browsing
        // ---------------------------------------------------------
        $catResponse = $this->getJson('/api/v1/categories');
        $catResponse->assertStatus(200)
            ->assertJsonPath('success', true);

        $camResponse = $this->getJson("/api/v1/cameras/{$camera->slug}");
        $camResponse->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.camera.name', 'Sony Alpha A7 IV Body');

        // ---------------------------------------------------------
        // STEP 3: Add to Cart
        // ---------------------------------------------------------
        $startDate = now()->addDays(2)->toDateString();
        $endDate = now()->addDays(4)->toDateString(); // 3 days inclusive

        $cartResponse = $this->actingAs($customer)->postJson('/api/v1/cart/items', [
            'camera_id' => $camera->id,
            'start_date' => $startDate,
            'end_date' => $endDate,
            'quantity' => 1,
        ]);

        $cartResponse->assertStatus(201)
            ->assertJsonPath('success', true);

        // ---------------------------------------------------------
        // STEP 4: Checkout & Create Booking
        // ---------------------------------------------------------
        $checkoutResponse = $this->actingAs($customer)->postJson('/api/v1/bookings', [
            'fulfillment_method' => 'pickup',
            'payment_method_id' => $paymentMethod->id,
            'notes' => 'Harap pastikan sensor bersih untuk shoot film pendek.',
            'items' => [
                [
                    'camera_id' => $camera->id,
                    'start_date' => $startDate,
                    'end_date' => $endDate,
                    'quantity' => 1,
                ],
            ],
        ]);

        $checkoutResponse->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'pending_payment');

        $bookingId = $checkoutResponse->json('data.id');
        $itemId = $checkoutResponse->json('data.items.0.id');
        $itemUnitId = $checkoutResponse->json('data.items.0.item_units.0.id');

        // ---------------------------------------------------------
        // STEP 5: Customer Uploads Guarantee Document & Payment Proof
        // ---------------------------------------------------------
        $fakeKtp = UploadedFile::fake()->create('ktp_arya.jpg', 300, 'image/jpeg');
        $docUploadResponse = $this->actingAs($customer)->postJson("/api/v1/bookings/{$bookingId}/documents", [
            'guarantee_document_type_id' => $docType->id,
            'document_number' => '3174092208950001',
            'file' => $fakeKtp,
        ]);

        $docUploadResponse->assertStatus(201)
            ->assertJsonPath('success', true);
        $documentId = $docUploadResponse->json('data.id');

        $fakeStruk = UploadedFile::fake()->create('struk_bca.jpg', 250, 'image/jpeg');
        $proofUploadResponse = $this->actingAs($customer)->postJson("/api/v1/bookings/{$bookingId}/payment-proof", [
            'file' => $fakeStruk,
            'transfer_amount' => $checkoutResponse->json('data.total_amount'),
            'transfer_date' => now()->toDateString(),
            'sender_bank' => 'BCA',
            'sender_account_name' => 'Arya Sinematografer',
            'sender_account_number' => '5420192837',
        ]);

        $proofUploadResponse->assertStatus(201)
            ->assertJsonPath('success', true);

        // Status is now pending_verification
        $this->assertDatabaseHas('bookings', [
            'id' => $bookingId,
            'status' => 'pending_verification',
        ]);

        // ---------------------------------------------------------
        // STEP 6: Admin Verification of Document & Payment
        // ---------------------------------------------------------
        $verifyDocResponse = $this->actingAs($admin)->postJson("/api/v1/admin/booking-documents/{$documentId}/verify", [
            'status' => 'verified',
            'admin_notes' => 'KTP asli terverifikasi.',
        ]);
        $verifyDocResponse->assertStatus(200);

        $paymentId = $checkoutResponse->json('data.payment.id');
        $verifyPayResponse = $this->actingAs($admin)->postJson("/api/v1/admin/payments/{$paymentId}/verify", [
            'status' => 'verified',
            'admin_notes' => 'Mutasi BCA masuk dan cocok 100%.',
        ]);
        $verifyPayResponse->assertStatus(200);

        // Booking automatically transitions to confirmed
        $this->assertDatabaseHas('bookings', [
            'id' => $bookingId,
            'status' => 'confirmed',
        ]);

        // Admin generates official invoice
        $genInvoiceResponse = $this->actingAs($admin)->postJson("/api/v1/admin/bookings/{$bookingId}/invoices/generate");
        $genInvoiceResponse->assertStatus(201)
            ->assertJsonPath('success', true);

        $this->assertDatabaseHas('invoices', [
            'booking_id' => $bookingId,
            'status' => 'paid',
        ]);

        // ---------------------------------------------------------
        // STEP 7: Admin Handover (Unit Pickup)
        // ---------------------------------------------------------
        $handoverResponse = $this->actingAs($admin)->postJson("/api/v1/admin/bookings/{$bookingId}/handover/complete", [
            'items' => [
                [
                    'booking_item_unit_id' => $itemUnitId,
                    'notes' => 'Kamera diserahkan dalam kondisi mulus, sensor steril, kelengkapan 2x baterai + charger.',
                ],
            ],
            'proof_path' => 'proofs/handover_arya_signed.jpg',
        ]);

        $handoverResponse->assertStatus(200)
            ->assertJsonPath('data.status', 'ongoing');

        $this->assertDatabaseHas('bookings', [
            'id' => $bookingId,
            'status' => 'ongoing',
        ]);

        // ---------------------------------------------------------
        // STEP 8: Return Reception, Inspection & Completion
        // ---------------------------------------------------------
        $receiveResponse = $this->actingAs($admin)->postJson("/api/v1/admin/bookings/{$bookingId}/returns/receive", [
            'notes' => 'Unit dikembalikan di meja front desk Senayan tepat waktu.',
        ]);
        $receiveResponse->assertStatus(200);

        $inspectResponse = $this->actingAs($admin)->postJson("/api/v1/admin/bookings/{$bookingId}/returns/inspect", [
            'booking_item_unit_id' => $itemUnitId,
            'condition_result' => 'good',
            'notes' => 'Sensor bersih tanpa debu, bodi mulus tanpa goresan.',
        ]);
        $inspectResponse->assertStatus(200);

        $completeReturnResponse = $this->actingAs($admin)->postJson("/api/v1/admin/bookings/{$bookingId}/returns/complete");
        $completeReturnResponse->assertStatus(200);

        $this->assertDatabaseHas('bookings', [
            'id' => $bookingId,
            'status' => 'completed',
        ]);

        // Physical unit released back to pool
        $this->assertDatabaseMissing('booking_item_units', [
            'id' => $itemUnitId,
            'released_at' => null,
        ]);

        // ---------------------------------------------------------
        // STEP 9: Customer Writes 5-Star Verified Review
        // ---------------------------------------------------------
        $reviewResponse = $this->actingAs($customer)->postJson("/api/v1/bookings/{$bookingId}/items/{$itemId}/reviews", [
            'rating' => 5,
            'comment' => 'Kualitas bodi Sony A7 IV sangat prima! Sensor bersih steril dan baterai tahan seharian.',
        ]);

        $reviewResponse->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.rating', 5);

        $this->assertDatabaseHas('reviews', [
            'camera_id' => $camera->id,
            'rating' => 5,
            'is_visible' => true,
        ]);
    }
}
