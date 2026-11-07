<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SettingSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $settings = [
            [
                'key' => 'payment_deadline_hours',
                'value' => json_encode(24),
                'description' => 'Batas waktu pembayaran setelah booking dibuat (dalam satuan jam).',
            ],
            [
                'key' => 'late_tolerance_minutes',
                'value' => json_encode(120),
                'description' => 'Toleransi keterlambatan pengembalian tanpa dikenai denda (dalam menit).',
            ],
            [
                'key' => 'daily_late_fee_percentage',
                'value' => json_encode(100),
                'description' => 'Persentase denda keterlambatan per hari dari harga sewa harian (default 100%).',
            ],
            [
                'key' => 'max_active_bookings_per_customer',
                'value' => json_encode(2),
                'description' => 'Batas maksimal booking aktif secara bersamaan per akun pelanggan.',
            ],
            [
                'key' => 'store_operational_hours',
                'value' => json_encode([
                    'open' => '08:00',
                    'close' => '21:00',
                    'timezone' => 'Asia/Jakarta',
                ]),
                'description' => 'Jam operasional gerai untuk serah-terima dan pengembalian fisik.',
            ],
            [
                'key' => 'store_address',
                'value' => json_encode([
                    'name' => 'Camera Rental Central Studio',
                    'street' => 'Jl. Boulevard Fotografi No. 88',
                    'city' => 'Jakarta Selatan',
                    'province' => 'DKI Jakarta',
                    'postal_code' => '12340',
                    'phone' => '021-5556677',
                    'whatsapp' => '081234567890',
                ]),
                'description' => 'Alamat dan kontak gerai utama untuk metode serah-terima pickup.',
            ],
        ];

        foreach ($settings as $setting) {
            DB::table('settings')->updateOrInsert(
                ['key' => $setting['key']],
                array_merge($setting, [
                    'created_at' => now(),
                    'updated_at' => now(),
                ])
            );
        }
    }
}

