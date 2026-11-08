<?php

namespace Tests\Feature;

use App\Models\Camera;
use App\Models\CameraUnit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CartTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_add_item_to_cart_and_view(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);
        $camera = Camera::factory()->create(['daily_price' => 200000]);
        CameraUnit::factory()->create(['camera_id' => $camera->id, 'operational_status' => 'active']);

        $startDate = now()->addDays(2)->toDateString();
        $endDate = now()->addDays(4)->toDateString();

        // 1. Add item to cart
        $addRes = $this->actingAs($customer)->postJson('/api/v1/cart/items', [
            'camera_id' => $camera->id,
            'start_date' => $startDate,
            'end_date' => $endDate,
            'quantity' => 1,
        ]);

        $addRes->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.quantity', 1);

        // 2. View cart (Duration is 3 days inclusive: 2, 3, 4 -> subtotal 600,000)
        $viewRes = $this->actingAs($customer)->getJson('/api/v1/cart');

        $viewRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonCount(1, 'data.items')
            ->assertJsonPath('data.items.0.total_days', 3)
            ->assertJsonPath('data.items.0.subtotal', 600000)
            ->assertJsonPath('data.items.0.is_available', true);
    }

    public function test_adding_same_camera_and_dates_increments_quantity(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);
        $camera = Camera::factory()->create();

        $startDate = now()->addDays(1)->toDateString();
        $endDate = now()->addDays(3)->toDateString();

        $this->actingAs($customer)->postJson('/api/v1/cart/items', [
            'camera_id' => $camera->id,
            'start_date' => $startDate,
            'end_date' => $endDate,
            'quantity' => 1,
        ]);

        $this->actingAs($customer)->postJson('/api/v1/cart/items', [
            'camera_id' => $camera->id,
            'start_date' => $startDate,
            'end_date' => $endDate,
            'quantity' => 2,
        ]);

        $res = $this->actingAs($customer)->getJson('/api/v1/cart');
        $res->assertStatus(200)
            ->assertJsonCount(1, 'data.items')
            ->assertJsonPath('data.items.0.quantity', 3);
    }

    public function test_customer_can_update_and_remove_cart_item(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);
        $camera = Camera::factory()->create();

        $addRes = $this->actingAs($customer)->postJson('/api/v1/cart/items', [
            'camera_id' => $camera->id,
            'start_date' => now()->addDays(1)->toDateString(),
            'end_date' => now()->addDays(2)->toDateString(),
            'quantity' => 1,
        ]);

        $itemId = (string) $addRes->json('data.id');

        // Update quantity
        $updateRes = $this->actingAs($customer)->patchJson("/api/v1/cart/items/{$itemId}", [
            'quantity' => 4,
        ]);

        $updateRes->assertStatus(200)
            ->assertJsonPath('data.quantity', 4);

        // Delete item
        $deleteRes = $this->actingAs($customer)->deleteJson("/api/v1/cart/items/{$itemId}");
        $deleteRes->assertStatus(200);

        $this->assertDatabaseMissing('cart_items', ['id' => $itemId]);
    }
}
