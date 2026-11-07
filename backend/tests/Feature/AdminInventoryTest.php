<?php

namespace Tests\Feature;

use App\Models\Camera;
use App\Models\CameraUnit;
use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminInventoryTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_manage_categories(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        // Create category
        $createRes = $this->actingAs($admin)->postJson('/api/v1/admin/categories', [
            'name' => 'Lensa Prime',
            'description' => 'Lensa dengan focal length tetap.',
            'sort_order' => 1,
        ]);

        $createRes->assertStatus(201)
            ->assertJsonPath('data.name', 'Lensa Prime')
            ->assertJsonPath('data.slug', 'lensa-prime');

        $categoryId = (string) $createRes->json('data.id');

        // Update category
        $updateRes = $this->actingAs($admin)->putJson("/api/v1/admin/categories/{$categoryId}", [
            'name' => 'Lensa Prime & Fixed',
        ]);

        $updateRes->assertStatus(200)
            ->assertJsonPath('data.name', 'Lensa Prime & Fixed')
            ->assertJsonPath('data.slug', 'lensa-prime-fixed');

        // Delete unused category
        $deleteRes = $this->actingAs($admin)->deleteJson("/api/v1/admin/categories/{$categoryId}");
        $deleteRes->assertStatus(200);

        $this->assertSoftDeleted('categories', ['id' => $categoryId]);
    }

    public function test_admin_cannot_delete_category_with_existing_cameras(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $category = Category::factory()->create();
        Camera::factory()->create(['category_id' => $category->id]);

        $response = $this->actingAs($admin)->deleteJson("/api/v1/admin/categories/{$category->id}");

        $response->assertStatus(422);
    }

    public function test_admin_can_create_camera_with_specifications(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $category = Category::factory()->create();

        $response = $this->actingAs($admin)->postJson('/api/v1/admin/cameras', [
            'category_id' => $category->id,
            'name' => 'Sony Alpha 7 IV',
            'brand' => 'Sony',
            'daily_price' => 350000,
            'specifications' => [
                ['spec_name' => 'Sensor', 'spec_value' => 'Full-Frame 33MP Exmor R'],
                ['spec_name' => 'Mount', 'spec_value' => 'Sony E-mount'],
            ],
            'images' => [
                ['storage_path' => 'cameras/sony-a7iv/main.jpg', 'is_primary' => true],
            ],
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.name', 'Sony Alpha 7 IV')
            ->assertJsonPath('data.slug', 'sony-alpha-7-iv');

        $this->assertDatabaseHas('cameras', ['name' => 'Sony Alpha 7 IV']);
        $this->assertDatabaseHas('camera_specifications', ['spec_name' => 'Sensor', 'spec_value' => 'Full-Frame 33MP Exmor R']);
        $this->assertDatabaseHas('camera_images', ['storage_path' => 'cameras/sony-a7iv/main.jpg', 'is_primary' => true]);
    }

    public function test_admin_can_register_and_manage_camera_units(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $camera = Camera::factory()->create();

        $response = $this->actingAs($admin)->postJson("/api/v1/admin/cameras/{$camera->id}/units", [
            'unit_code' => 'CAM-SONY-001',
            'serial_number' => 'SN-99887766',
            'operational_status' => 'active',
            'condition_notes' => 'Unit baru dalam kondisi prima.',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.unit_code', 'CAM-SONY-001');

        $unitId = (string) $response->json('data.id');

        // Update operational status
        $updateRes = $this->actingAs($admin)->patchJson("/api/v1/admin/units/{$unitId}", [
            'operational_status' => 'damaged',
            'condition_notes' => 'Ada lecet pada bodi samping.',
        ]);

        $updateRes->assertStatus(200)
            ->assertJsonPath('data.operational_status', 'damaged');
    }

    public function test_admin_maintenance_lifecycle_updates_unit_status(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $unit = CameraUnit::factory()->create(['operational_status' => 'active']);

        // Schedule maintenance
        $maintRes = $this->actingAs($admin)->postJson("/api/v1/admin/units/{$unit->id}/maintenances", [
            'start_date' => now()->toDateString(),
            'end_date' => now()->addDays(3)->toDateString(),
            'reason' => 'Pergantian shutter button.',
            'status' => 'in_progress',
        ]);

        $maintRes->assertStatus(201);
        $maintId = (string) $maintRes->json('data.id');

        // Unit should now be in 'maintenance' status
        $this->assertEquals('maintenance', $unit->fresh()->operational_status);

        // Mark maintenance completed
        $completeRes = $this->actingAs($admin)->patchJson("/api/v1/admin/maintenances/{$maintId}", [
            'status' => 'completed',
        ]);

        $completeRes->assertStatus(200);

        // Unit should be restored to 'active' status
        $this->assertEquals('active', $unit->fresh()->operational_status);
    }

    public function test_customer_cannot_access_admin_inventory_routes(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);

        $response = $this->actingAs($customer)->getJson('/api/v1/admin/cameras');

        $response->assertStatus(403);
    }
}
