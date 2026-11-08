<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\GuaranteeDocumentType;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PaymentAndDocumentTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_upload_guarantee_document_and_admin_verifies(): void
    {
        Storage::fake('local');

        $customer = User::factory()->create(['role' => 'customer']);
        $admin = User::factory()->create(['role' => 'admin']);
        $docType = GuaranteeDocumentType::factory()->create([
            'name' => 'KTP Elektronik',
            'is_required' => true,
        ]);
        $booking = Booking::factory()->create(['user_id' => $customer->id]);

        $file = UploadedFile::fake()->create('ktp.jpg', 500, 'image/jpeg');

        // Customer uploads document
        $uploadRes = $this->actingAs($customer)->postJson("/api/v1/bookings/{$booking->id}/documents", [
            'guarantee_document_type_id' => $docType->id,
            'file' => $file,
        ]);

        $uploadRes->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'pending');

        $docId = (string) $uploadRes->json('data.id');

        // Admin verifies document
        $verifyRes = $this->actingAs($admin)->postJson("/api/v1/admin/booking-documents/{$docId}/verify", [
            'status' => 'verified',
        ]);

        $verifyRes->assertStatus(200)
            ->assertJsonPath('data.status', 'verified');
    }

    public function test_uploading_payment_proof_transitions_booking_to_pending_verification(): void
    {
        Storage::fake('local');

        $customer = User::factory()->create(['role' => 'customer']);
        $booking = Booking::factory()->create([
            'user_id' => $customer->id,
            'status' => 'pending_payment',
        ]);
        $payment = Payment::factory()->create([
            'booking_id' => $booking->id,
            'status' => 'waiting',
        ]);

        $file = UploadedFile::fake()->create('receipt.png', 400, 'image/png');

        $res = $this->actingAs($customer)->postJson("/api/v1/bookings/{$booking->id}/payment-proof", [
            'file' => $file,
            'transfer_amount' => 750000,
            'transfer_date' => now()->toDateString(),
            'sender_name' => 'Budi Santoso',
            'sender_bank' => 'BCA',
        ]);

        $res->assertStatus(201)
            ->assertJsonPath('success', true);

        // Booking status must be pending_verification
        $this->assertEquals('pending_verification', $booking->fresh()->status);
        $this->assertEquals('submitted', $payment->fresh()->status);
    }

    public function test_booking_auto_confirms_when_payment_and_required_documents_are_verified(): void
    {
        Storage::fake('local');

        $admin = User::factory()->create(['role' => 'admin']);
        $customer = User::factory()->create(['role' => 'customer']);
        $docType = GuaranteeDocumentType::factory()->create(['is_required' => true]);

        $booking = Booking::factory()->create([
            'user_id' => $customer->id,
            'status' => 'pending_verification',
        ]);
        $payment = Payment::factory()->create([
            'booking_id' => $booking->id,
            'status' => 'submitted',
        ]);

        // Upload and verify required document
        $file = UploadedFile::fake()->create('ktp.pdf', 300, 'application/pdf');
        $uploadRes = $this->actingAs($customer)->postJson("/api/v1/bookings/{$booking->id}/documents", [
            'guarantee_document_type_id' => $docType->id,
            'file' => $file,
        ]);
        $docId = (string) $uploadRes->json('data.id');

        // Admin verifies document
        $this->actingAs($admin)->postJson("/api/v1/admin/booking-documents/{$docId}/verify", [
            'status' => 'verified',
        ]);

        // Booking should not be confirmed yet because payment is still submitted
        $this->assertEquals('pending_verification', $booking->fresh()->status);

        // Admin verifies payment
        $verifyPayRes = $this->actingAs($admin)->postJson("/api/v1/admin/payments/{$payment->id}/verify", [
            'status' => 'verified',
        ]);
        $verifyPayRes->assertStatus(200);

        // BOTH are now verified! Booking must auto-transition to confirmed!
        $this->assertEquals('confirmed', $booking->fresh()->status);
        $this->assertNotNull($booking->fresh()->confirmed_at);
    }
}
