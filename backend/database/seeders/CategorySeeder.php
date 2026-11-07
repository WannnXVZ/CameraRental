<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Mirrorless Cameras',
                'slug' => 'mirrorless-cameras',
                'description' => 'Kamera digital mirrorless full-frame dan APS-C terkini dari Sony, Canon, Fujifilm.',
                'sort_order' => 1,
            ],
            [
                'name' => 'Cinema & Video Cameras',
                'slug' => 'cinema-video-cameras',
                'description' => 'Kamera produksi film, dokumenter, dan video profesional (Sony FX series, Blackmagic).',
                'sort_order' => 2,
            ],
            [
                'name' => 'DSLR Cameras',
                'slug' => 'dslr-cameras',
                'description' => 'Kamera DSLR handal untuk fotografi studio, landscape, dan acara.',
                'sort_order' => 3,
            ],
            [
                'name' => 'Prime & Zoom Lenses',
                'slug' => 'prime-zoom-lenses',
                'description' => 'Lensa kualitas tinggi berbagai focal length (G-Master, L-Series, XF).',
                'sort_order' => 4,
            ],
            [
                'name' => 'Lighting & Audio Gear',
                'slug' => 'lighting-audio-gear',
                'description' => 'Perlengkapan pencahayaan Godox/Aputure dan mikrofon wireless Rode/DJI.',
                'sort_order' => 5,
            ],
        ];

        foreach ($categories as $cat) {
            DB::table('categories')->updateOrInsert(
                ['slug' => $cat['slug']],
                array_merge($cat, [
                    'id' => (string) Str::uuid(),
                    'is_active' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ])
            );
        }
    }
}

