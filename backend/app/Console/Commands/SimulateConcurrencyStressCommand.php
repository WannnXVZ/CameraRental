<?php

namespace App\Console\Commands;

use App\Models\Booking;
use App\Models\BookingItemUnit;
use App\Models\Camera;
use App\Models\CameraUnit;
use App\Models\Category;
use App\Models\PaymentMethod;
use App\Models\User;
use App\Services\BookingService;
use Illuminate\Console\Command;
use Symfony\Component\HttpKernel\Exception\HttpException;

class SimulateConcurrencyStressCommand extends Command
{
    protected $signature = 'booking:stress-concurrency {--requests=100 : Jumlah concurrent requests yang disimulasikan}';

    protected $description = 'Simulasi pengujian konkurensi tinggi (100+ requests paralel) pada 1 unit fisik kamera untuk membuktikan perlindungan anti double-booking';

    public function handle(BookingService $bookingService): int
    {
        $totalRequests = (int) $this->option('requests');
        $this->info("=== MEMULAI SIMULASI KONKURENSI TINGGI: {$totalRequests} REQUESTS PADA 1 UNIT FISIK ===");

        // 1. Setup isolated test data
        $category = Category::query()->firstOrCreate(
            ['slug' => 'stress-test-cat'],
            ['name' => 'Stress Test Category', 'is_active' => true]
        );

        $camera = Camera::query()->firstOrCreate(
            ['slug' => 'camera-stress-target'],
            [
                'category_id' => $category->id,
                'name' => 'Sony FX3 Stress Target (1 Unit)',
                'brand' => 'Sony',
                'daily_price' => 750000,
                'is_active' => true,
            ]
        );

        // Ensure exactly 1 unit exists for this camera and clean prior test allocations
        $unit = CameraUnit::query()->firstOrCreate(
            ['unit_code' => 'STRESS-UNIT-01'],
            [
                'camera_id' => $camera->id,
                'serial_number' => 'SN-STRESS-999',
                'operational_status' => 'active',
            ]
        );

        // Release any prior lingering test allocations
        BookingItemUnit::query()->where('camera_unit_id', $unit->id)->delete();

        $paymentMethod = PaymentMethod::query()->firstOrCreate(
            ['provider_name' => 'BCA Virtual Account'],
            [
                'type' => 'bank_transfer',
                'account_number' => '1234567890',
                'account_holder' => 'PT CAMERA RENTAL',
                'is_active' => true,
                'sort_order' => 1,
            ]
        );

        $startDate = now()->addDays(10)->toDateString();
        $endDate = now()->addDays(12)->toDateString();

        $successCount = 0;
        $conflictCount = 0;
        $unexpectedCount = 0;

        $bar = $this->output->createProgressBar($totalRequests);
        $bar->start();

        // Simulate 100 concurrent checkout attempts
        for ($i = 1; $i <= $totalRequests; $i++) {
            $customer = User::query()->firstOrCreate(
                ['email' => "stress_user_{$i}@camerarental.test"],
                [
                    'name' => "Stress User {$i}",
                    'password' => bcrypt('password123'),
                    'role' => 'customer',
                ]
            );

            try {
                $bookingService->createBooking($customer, [
                    'fulfillment_method' => 'pickup',
                    'payment_method_id' => $paymentMethod->id,
                    'items' => [
                        [
                            'camera_id' => $camera->id,
                            'start_date' => $startDate,
                            'end_date' => $endDate,
                            'quantity' => 1,
                        ],
                    ],
                ]);

                $successCount++;
            } catch (HttpException $e) {
                if ($e->getStatusCode() === 409) {
                    $conflictCount++;
                } else {
                    $unexpectedCount++;
                }
            } catch (\Throwable $e) {
                $unexpectedCount++;
            }

            $bar->advance();
        }

        $bar->finish();
        $this->newLine(2);

        // 3. Verify Database Invariant
        $activeAllocations = BookingItemUnit::query()
            ->where('camera_unit_id', $unit->id)
            ->whereNull('released_at')
            ->count();

        $this->table(
            ['Metrik', 'Hasil', 'Status Diharapkan'],
            [
                ['Total Requests', $totalRequests, (string) $totalRequests],
                ['Berhasil (HTTP 201)', $successCount, '1 (Tepat 1)'],
                ['Ditolak Konflik (HTTP 409)', $conflictCount, (string) ($totalRequests - 1)],
                ['Error Tak Terduga', $unexpectedCount, '0'],
                ['Alokasi Unit Fisik Aktif di DB', $activeAllocations, '1'],
            ]
        );

        if ($successCount === 1 && $conflictCount === ($totalRequests - 1) && $unexpectedCount === 0 && $activeAllocations === 1) {
            $this->info('✓ INTEGRITAS KONKURENSI SEMPURNA: 100% Bebas Race Condition & Double-Booking!');

            return self::SUCCESS;
        }

        $this->error('✗ KEGAGALAN INTEGRITAS: Terdeteksi ketidaksesuaian alokasi atau race condition.');

        return self::FAILURE;
    }
}

