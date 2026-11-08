<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\BookingItem;
use App\Models\Camera;
use App\Models\Invoice;
use App\Models\Review;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class InvoiceAndReviewTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_list_and_view_their_own_invoices(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);
        $otherUser = User::factory()->create(['role' => 'customer']);

        $booking = Booking::factory()->create(['user_id' => $customer->id, 'status' => 'confirmed']);
        $invoice = Invoice::factory()->create(['booking_id' => $booking->id]);

        $otherBooking = Booking::factory()->create(['user_id' => $otherUser->id]);
        Invoice::factory()->create(['booking_id' => $otherBooking->id]);

        // Customer lists invoices
        $response = $this->actingAs($customer)->getJson('/api/v1/invoices');
        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $invoice->id);

        // Customer views invoice detail
        $detailRes = $this->actingAs($customer)->getJson("/api/v1/invoices/{$invoice->id}");
        $detailRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.id', $invoice->id);

        // Customer cannot access other user's invoice
        $forbiddenRes = $this->actingAs($otherUser)->getJson("/api/v1/invoices/{$invoice->id}");
        $forbiddenRes->assertStatus(404);
    }

    public function test_customer_and_admin_can_download_invoice_pdf(): void
    {
        Storage::fake('local');

        $customer = User::factory()->create(['role' => 'customer']);
        $admin = User::factory()->create(['role' => 'admin']);

        $booking = Booking::factory()->create(['user_id' => $customer->id, 'status' => 'completed']);
        BookingItem::factory()->create(['booking_id' => $booking->id]);
        $invoice = Invoice::factory()->create(['booking_id' => $booking->id]);

        // Customer downloads PDF
        $res = $this->actingAs($customer)->get("/api/v1/invoices/{$invoice->id}/download");
        $res->assertStatus(200)
            ->assertHeader('content-type', 'application/pdf');

        // Admin downloads PDF
        $adminRes = $this->actingAs($admin)->get("/api/v1/admin/invoices/{$invoice->id}/download");
        $adminRes->assertStatus(200)
            ->assertHeader('content-type', 'application/pdf');
    }

    public function test_admin_can_generate_and_void_invoice(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $booking = Booking::factory()->create(['status' => 'confirmed']);
        BookingItem::factory()->create(['booking_id' => $booking->id]);

        // Generate invoice
        $genRes = $this->actingAs($admin)->postJson("/api/v1/admin/bookings/{$booking->id}/invoices/generate");
        $genRes->assertStatus(201)
            ->assertJsonPath('success', true);

        $invoiceId = (string) $genRes->json('data.id');

        // Void invoice
        $voidRes = $this->actingAs($admin)->postJson("/api/v1/admin/invoices/{$invoiceId}/void", [
            'reason' => 'Perubahan total harga dan diskon khusus persetujuan manager.',
        ]);

        $voidRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'void')
            ->assertJsonPath('data.void_reason', 'Perubahan total harga dan diskon khusus persetujuan manager.');
    }

    public function test_customer_can_review_completed_booking_item(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);
        $camera = Camera::factory()->create();

        $booking = Booking::factory()->create([
            'user_id' => $customer->id,
            'status' => 'completed',
        ]);
        $item = BookingItem::factory()->create([
            'booking_id' => $booking->id,
            'camera_id' => $camera->id,
        ]);

        // Submit review
        $response = $this->actingAs($customer)->postJson("/api/v1/bookings/{$booking->id}/items/{$item->id}/reviews", [
            'rating' => 5,
            'comment' => 'Kamera sangat tajam, autofocus kilat, kondisi fisik bersih seperti baru!',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.rating', 5);

        $this->assertDatabaseHas('reviews', [
            'booking_item_id' => $item->id,
            'user_id' => $customer->id,
            'camera_id' => $camera->id,
            'rating' => 5,
        ]);

        // Duplicate review fails with 409
        $dupRes = $this->actingAs($customer)->postJson("/api/v1/bookings/{$booking->id}/items/{$item->id}/reviews", [
            'rating' => 4,
            'comment' => 'Coba kirim lagi.',
        ]);
        $dupRes->assertStatus(409);
    }

    public function test_customer_cannot_review_uncompleted_booking(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);
        $booking = Booking::factory()->create([
            'user_id' => $customer->id,
            'status' => 'ongoing',
        ]);
        $item = BookingItem::factory()->create(['booking_id' => $booking->id]);

        $response = $this->actingAs($customer)->postJson("/api/v1/bookings/{$booking->id}/items/{$item->id}/reviews", [
            'rating' => 5,
            'comment' => 'Belum selesai tapi review.',
        ]);

        $response->assertStatus(422)
            ->assertJsonPath('message', 'Ulasan hanya dapat diberikan setelah masa sewa tuntas (status completed).');
    }

    public function test_public_can_view_visible_reviews_and_admin_can_moderate(): void
    {
        $camera = Camera::factory()->create();
        $admin = User::factory()->create(['role' => 'admin']);
        $customer = User::factory()->create(['role' => 'customer']);

        $review = Review::factory()->create([
            'camera_id' => $camera->id,
            'user_id' => $customer->id,
            'is_visible' => true,
            'rating' => 5,
            'comment' => 'Ulasan publik positif.',
        ]);

        // Public lists reviews
        $pubRes = $this->getJson("/api/v1/cameras/{$camera->id}/reviews");
        $pubRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('meta.average_rating', 5);

        // Admin hides review
        $hideRes = $this->actingAs($admin)->patchJson("/api/v1/admin/reviews/{$review->id}/visibility", [
            'is_visible' => false,
        ]);
        $hideRes->assertStatus(200)
            ->assertJsonPath('data.is_visible', false);

        // Public now sees 0 reviews
        $pubResAfter = $this->getJson("/api/v1/cameras/{$camera->id}/reviews");
        $pubResAfter->assertStatus(200)
            ->assertJsonCount(0, 'data');
    }
}
