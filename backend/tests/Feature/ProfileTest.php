<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_view_profile(): void
    {
        $user = User::factory()->create(['role' => 'customer', 'name' => 'John Doe']);

        $response = $this->actingAs($user)->getJson('/api/v1/profile');

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.id', $user->id)
            ->assertJsonPath('data.user.name', 'John Doe');
    }

    public function test_customer_can_update_profile(): void
    {
        $user = User::factory()->create(['role' => 'customer']);

        $response = $this->actingAs($user)->patchJson('/api/v1/profile', [
            'name' => 'Jane Doe',
            'phone' => '08987654321',
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.name', 'Jane Doe')
            ->assertJsonPath('data.user.phone', '08987654321');

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'name' => 'Jane Doe',
            'phone' => '08987654321',
        ]);
    }

    public function test_customer_can_register_and_delete_device_token(): void
    {
        $user = User::factory()->create(['role' => 'customer']);

        $tokenStr = 'ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]';

        $storeResponse = $this->actingAs($user)->postJson('/api/v1/profile/device-tokens', [
            'token' => $tokenStr,
            'platform' => 'android',
            'device_name' => 'Pixel 8 Pro',
        ]);

        $storeResponse->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.device_token.token', $tokenStr);

        $this->assertDatabaseHas('device_tokens', [
            'user_id' => $user->id,
            'token' => $tokenStr,
            'platform' => 'android',
        ]);

        // Delete device token
        $deleteResponse = $this->actingAs($user)->deleteJson("/api/v1/profile/device-tokens/{$tokenStr}");
        $deleteResponse->assertStatus(204);

        $this->assertDatabaseMissing('device_tokens', [
            'user_id' => $user->id,
            'token' => $tokenStr,
        ]);
    }
}
