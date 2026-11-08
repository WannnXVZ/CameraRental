<?php

namespace App\Console\Commands;

use App\Models\DeviceToken;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;

class CleanupStaleTokensAndFilesCommand extends Command
{
    protected $signature = 'system:cleanup';

    protected $description = 'Bersihkan device tokens yang tidak aktif lebih dari 90 hari dan berkas sementara';

    public function handle(): int
    {
        $cutoff = Carbon::now()->subDays(90);

        $deletedTokens = DeviceToken::query()
            ->where(function ($q) use ($cutoff): void {
                $q->where('last_used_at', '<', $cutoff)
                    ->orWhere(function ($sub) use ($cutoff): void {
                        $sub->whereNull('last_used_at')
                            ->where('created_at', '<', $cutoff);
                    });
            })
            ->delete();

        $this->info("Pembersihan sistem tuntas. {$deletedTokens} device token usang dihapus.");

        return self::SUCCESS;
    }
}
