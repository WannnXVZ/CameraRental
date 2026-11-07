<?php

namespace Tests\Feature;

use App\Models\Address;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AddressTest extends TestCase
{
    use RefreshDatabase;

    public function test_first_created_address_is_automatically_primary(): void
    {
        $user = User::factory()->create(['role' => 'customer']);

        $response = $this->actingAs($user)->postJson('/api/v1/addresses', [
            'label' => 'Rumah',
            'recipient_name' => 'Budi Santoso',
            'phone' => '081234567890',
            'street_address' => 'Jl. Sudirman No. 12',
            'district' => 'Kebayoran Baru',
            'city' => 'Jakarta Selatan',
            'province' => 'DKI Jakarta',
            'postal_code' => '12190',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.is_primary', true)
            ->assertJsonPath('data.label', 'Rumah');

        $this->assertDatabaseHas('addresses', [
            'user_id' => $user->id,
            'label' => 'Rumah',
            'is_primary' => true,
        ]);
    }

    public function test_second_address_defaults_to_not_primary(): void
    {
        $user = User::factory()->create(['role' => 'customer']);

        // First address
        $this->actingAs($user)->postJson('/api/v1/addresses', [
            'label' => 'Rumah',
            'recipient_name' => 'Budi Santoso',
            'phone' => '081234567890',
            'street_address' => 'Jl. Sudirman No. 12',
            'district' => 'Kebayoran Baru',
            'city' => 'Jakarta Selatan',
            'province' => 'DKI Jakarta',
        ]);

        // Second address without is_primary
        $response = $this->actingAs($user)->postJson('/api/v1/addresses', [
            'label' => 'Kantor',
            'recipient_name' => 'Budi Kantor',
            'phone' => '081234567890',
            'street_address' => 'Jl. Thamrin No. 45',
            'district' => 'Menteng',
            'city' => 'Jakarta Pusat',
            'province' => 'DKI Jakarta',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.is_primary', false);
    }

    public function test_setting_primary_address_unsets_previous_primary(): void
    {
        $user = User::factory()->create(['role' => 'customer']);

        $addr1 = Address::factory()->create([
            'user_id' => $user->id,
            'label' => 'Alamat 1',
            'is_primary' => true,
        ]);

        $addr2 = Address::factory()->create([
            'user_id' => $user->id,
            'label' => 'Alamat 2',
            'is_primary' => false,
        ]);

        $response = $this->actingAs($user)->postJson("/api/v1/addresses/{$addr2->id}/set-primary");

        $response->assertStatus(200)
            ->assertJsonPath('data.is_primary', true);

        $this->assertFalse((bool) $addr1->fresh()->is_primary);
        $this->assertTrue((bool) $addr2->fresh()->is_primary);
    }

    public function test_deleting_primary_address_promotes_remaining_address_to_primary(): void
    {
        $user = User::factory()->create(['role' => 'customer']);

        $addr1 = Address::factory()->create([
            'user_id' => $user->id,
            'label' => 'Alamat Utama',
            'is_primary' => true,
        ]);

        $addr2 = Address::factory()->create([
            'user_id' => $user->id,
            'label' => 'Alamat Cadangan',
            'is_primary' => false,
        ]);

        $response = $this->actingAs($user)->deleteJson("/api/v1/addresses/{$addr1->id}");

        $response->assertStatus(200);

        $this->assertSoftDeleted('addresses', ['id' => $addr1->id]);
        $this->assertTrue((bool) $addr2->fresh()->is_primary);
    }

    public function test_customer_cannot_access_another_users_address(): void
    {
        $userA = User::factory()->create(['role' => 'customer']);
        $userB = User::factory()->create(['role' => 'customer']);

        $addrA = Address::factory()->create([
            'user_id' => $userA->id,
            'label' => 'Alamat A',
        ]);

        $response = $this->actingAs($userB)->getJson("/api/v1/addresses/{$addrA->id}");

        $response->assertStatus(404);
    }

    public function test_admin_is_forbidden_from_customer_address_routes(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($admin)->getJson('/api/v1/addresses');

        $response->assertStatus(403);
    }
}
