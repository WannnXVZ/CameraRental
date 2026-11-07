<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class GuaranteeDocumentTypeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $types = [
            [
                'name' => 'KTP / e-KTP',
                'description' => 'Kartu Tanda Penduduk Republik Indonesia asli yang masih berlaku.',
                'is_required' => true,
                'allowed_mime_types' => json_encode(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
                'max_size_kb' => 5120,
                'sort_order' => 1,
            ],
            [
                'name' => 'SIM A / SIM C',
                'description' => 'Surat Izin Mengemudi yang masih berlaku sebagai dokumen identitas pendukung.',
                'is_required' => true,
                'allowed_mime_types' => json_encode(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
                'max_size_kb' => 5120,
                'sort_order' => 2,
            ],
            [
                'name' => 'Kartu Keluarga (KK)',
                'description' => 'Kartu Keluarga asli untuk verifikasi domisili.',
                'is_required' => false,
                'allowed_mime_types' => json_encode(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
                'max_size_kb' => 5120,
                'sort_order' => 3,
            ],
            [
                'name' => 'Paspor',
                'description' => 'Paspor Republik Indonesia atau Paspor Internasional.',
                'is_required' => false,
                'allowed_mime_types' => json_encode(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
                'max_size_kb' => 5120,
                'sort_order' => 4,
            ],
        ];

        foreach ($types as $type) {
            DB::table('guarantee_document_types')->updateOrInsert(
                ['name' => $type['name']],
                array_merge($type, [
                    'id' => (string) Str::uuid(),
                    'is_active' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ])
            );
        }
    }
}

