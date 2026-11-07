<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::query()->firstOrCreate(
            ['email' => 'admin@camerarental.local'],
            [
                'name' => 'System Administrator',
                'phone' => '081234567890',
                'password' => Hash::make('AdminSecure123!'),
                'role' => 'admin',
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );

        User::query()->firstOrCreate(
            ['email' => 'customer@camerarental.local'],
            [
                'name' => 'John Doe (Sample Customer)',
                'phone' => '089876543210',
                'password' => Hash::make('Customer123!'),
                'role' => 'customer',
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );
    }
}
