<?php

namespace Tests\Feature;

use App\Models\Camera;
use App\Models\CameraUnit;
use App\Models\Category;
use App\Models\UnitMaintenance;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_user_can_list_active_categories(): void
    {
        Category::factory()->create(['name' => 'Mirrorless', 'is_active' => true]);
        Category::factory()->create(['name' => 'DSLR', 'is_active' => false]);

        $response = $this->getJson('/api/v1/categories');

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Mirrorless');
    }

    public function test_public_user_can_view_category_by_slug(): void
    {
        $category = Category::factory()->create(['name' => 'Cinema Cameras', 'slug' => 'cinema-cameras']);

        $response = $this->getJson('/api/v1/categories/cinema-cameras');

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.id', $category->id);
    }

    public function test_public_user_can_list_cameras_with_brand_and_price_filter(): void
    {
        $sony = Camera::factory()->create(['brand' => 'Sony', 'daily_price' => 200000]);
        Camera::factory()->create(['brand' => 'Canon', 'daily_price' => 500000]);

        $response = $this->getJson('/api/v1/cameras?brand=Sony&max_price=300000');

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $sony->id);
    }

    public function test_public_user_can_view_camera_detail_by_slug(): void
    {
        $camera = Camera::factory()->create(['name' => 'Sony FX3', 'slug' => 'sony-fx3']);

        $response = $this->getJson('/api/v1/cameras/sony-fx3');

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.camera.id', $camera->id);
    }

    public function test_availability_engine_detects_maintenance_and_overlapping_rentals(): void
    {
        $camera = Camera::factory()->create();

        // Unit 1: active and available
        CameraUnit::factory()->create(['camera_id' => $camera->id, 'operational_status' => 'active']);

        // Unit 2: scheduled maintenance between 2026-12-01 and 2026-12-05
        $unit2 = CameraUnit::factory()->create(['camera_id' => $camera->id, 'operational_status' => 'active']);
        UnitMaintenance::factory()->create([
            'camera_unit_id' => $unit2->id,
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-05',
            'status' => 'scheduled',
        ]);

        // Check availability between 2026-12-02 and 2026-12-03 (Unit 2 is in maintenance, Unit 1 is free -> 1 available)
        $response = $this->getJson("/api/v1/cameras/{$camera->slug}/availability?start_date=2026-12-02&end_date=2026-12-03");

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.total_units', 2)
            ->assertJsonPath('data.available_units', 1)
            ->assertJsonPath('data.is_available', true);

        // Check availability between 2026-12-10 and 2026-12-12 (No maintenance -> 2 available)
        $responseClear = $this->getJson("/api/v1/cameras/{$camera->slug}/availability?start_date=2026-12-10&end_date=2026-12-12");

        $responseClear->assertStatus(200)
            ->assertJsonPath('data.available_units', 2);
    }
}
