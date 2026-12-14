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
        $admin = User::query()->firstOrNew(['email' => 'admin@camerarental.local']);
        if (! $admin->exists) {
            $admin->forceFill([
                'name' => 'System Administrator',
                'phone' => '081234567890',
                'password' => Hash::make('AdminSecure123!'),
                'role' => 'admin',
                'is_active' => true,
                'email_verified_at' => now(),
            ])->save();
        }

        $customer = User::query()->firstOrNew(['email' => 'customer@camerarental.local']);
        if (! $customer->exists) {
            $customer->forceFill([
                'name' => 'John Doe (Sample Customer)',
                'phone' => '089876543210',
                'password' => Hash::make('Customer123!'),
                'role' => 'customer',
                'is_active' => true,
                'email_verified_at' => now(),
            ])->save();
        }
    }
}
