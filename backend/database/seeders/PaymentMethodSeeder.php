<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PaymentMethodSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $methods = [
            [
                'type' => 'bank_transfer',
                'provider_name' => 'Bank Central Asia (BCA)',
                'account_number' => '8012345678',
                'account_holder' => 'PT CAMERA RENTAL INDONESIA',
                'instructions' => "1. Transfer ke rekening BCA di atas.\n2. Cantumkan Kode Booking pada berita transfer.\n3. Simpan dan unggah bukti transfer di halaman pembayaran.",
                'sort_order' => 1,
            ],
            [
                'type' => 'bank_transfer',
                'provider_name' => 'Bank Mandiri',
                'account_number' => '1370012345678',
                'account_holder' => 'PT CAMERA RENTAL INDONESIA',
                'instructions' => "1. Transfer ke rekening Mandiri di atas.\n2. Cantumkan Kode Booking pada berita transfer.\n3. Unggah bukti transfer.",
                'sort_order' => 2,
            ],
            [
                'type' => 'bank_transfer',
                'provider_name' => 'Bank Negara Indonesia (BNI)',
                'account_number' => '0891234567',
                'account_holder' => 'PT CAMERA RENTAL INDONESIA',
                'instructions' => "1. Transfer ke rekening BNI di atas.\n2. Unggah bukti transfer pada form pembayaran.",
                'sort_order' => 3,
            ],
        ];

        foreach ($methods as $method) {
            DB::table('payment_methods')->updateOrInsert(
                [
                    'provider_name' => $method['provider_name'],
                    'account_number' => $method['account_number'],
                ],
                array_merge($method, [
                    'id' => (string) Str::uuid(),
                    'is_active' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ])
            );
        }
    }
}

