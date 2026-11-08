<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// ==========================================
// BACKGROUND AUTOMATED SCHEDULER (CRON)
// ==========================================

// JOB-01: Auto-expire booking pending_payment yang lewat batas waktu
Schedule::command('booking:expire-pending')->everyMinute();

// JOB-02: Pengingat batas waktu pembayaran (30 menit sebelum expired)
Schedule::command('booking:remind-payment')->everyFifteenMinutes();

// JOB-03: Pengingat jadwal serah-terima unit H-1 dan Hari H
Schedule::command('booking:remind-handover')->dailyAt('08:00');

// JOB-04: Pengingat batas pengembalian dan deteksi keterlambatan
Schedule::command('booking:check-overdue')->hourly();

// JOB-05: Pembersihan device token usang (> 90 hari) dan berkas sementara
Schedule::command('system:cleanup')->daily();
