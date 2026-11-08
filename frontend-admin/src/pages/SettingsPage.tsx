import React, { useState, useEffect } from 'react';
import { Save, CheckCircle, Clock, Building } from 'lucide-react';
import type { SystemSettings } from '../types';
import { adminApi, initialSettings } from '../lib/api';

export const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<SystemSettings>(initialSettings);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    adminApi.getSettings().then((s) => setSettings(s));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      await adminApi.updateSettings(settings);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="pb-4 border-b border-[#23272F]">
        <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
          Pengaturan Sistem & Operasional Toko
        </h1>
        <p className="text-xs text-[#9CA3AF] mt-0.5">
          Parameter batas waktu otomatis, toleransi denda keterlambatan pengembalian, dan profil
          counter.
        </p>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 flex items-center gap-2 text-xs text-[#10B981]">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>
            Pengaturan sistem berhasil diperbarui dan diterapkan ke seluruh modul backend.
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Profil Toko & Jam Operasional */}
        <div className="bg-[#14171D] rounded-2xl border border-[#23272F] p-6 space-y-4">
          <h2 className="text-sm font-bold text-white pb-3 border-b border-[#23272F] flex items-center gap-2">
            <Building className="w-4 h-4 text-[#E85D04]" />
            <span>Profil Toko & Jam Serah-Terima</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[#D1D5DB] font-semibold mb-1">Nama Bisnis Rental:</label>
              <input
                type="text"
                required
                value={settings.store_name}
                onChange={(e) => setSettings({ ...settings, store_name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#181B20] border border-[#2A2F3A] text-white text-xs"
              />
            </div>

            <div>
              <label className="block text-[#D1D5DB] font-semibold mb-1">
                Alamat Counter Senayan:
              </label>
              <input
                type="text"
                required
                value={settings.store_address}
                onChange={(e) => setSettings({ ...settings, store_address: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#181B20] border border-[#2A2F3A] text-white text-xs"
              />
            </div>

            <div>
              <label className="block text-[#D1D5DB] font-semibold mb-1">
                Jam Buka Serah Terima:
              </label>
              <input
                type="time"
                required
                value={settings.operating_hours_start}
                onChange={(e) =>
                  setSettings({ ...settings, operating_hours_start: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#181B20] border border-[#2A2F3A] text-white text-xs"
              />
            </div>

            <div>
              <label className="block text-[#D1D5DB] font-semibold mb-1">
                Jam Tutup Serah Terima:
              </label>
              <input
                type="time"
                required
                value={settings.operating_hours_end}
                onChange={(e) => setSettings({ ...settings, operating_hours_end: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#181B20] border border-[#2A2F3A] text-white text-xs"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Aturan Timeout & Denda Otomatis */}
        <div className="bg-[#14171D] rounded-2xl border border-[#23272F] p-6 space-y-4">
          <h2 className="text-sm font-bold text-white pb-3 border-b border-[#23272F] flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#E85D04]" />
            <span>Parameter Batas Waktu & Denda Otomatis</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[#D1D5DB] font-semibold mb-1">
                Batas Waktu Pembayaran (Menit):
              </label>
              <input
                type="number"
                min={15}
                required
                value={settings.payment_timeout_minutes}
                onChange={(e) =>
                  setSettings({ ...settings, payment_timeout_minutes: Number(e.target.value) })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#181B20] border border-[#2A2F3A] text-white text-xs font-mono-tabular"
              />
              <span className="text-[10px] text-[#9CA3AF] mt-0.5 block">
                Stok booking otomatis dilepas jika melewati waktu ini (Default: 180 menit = 3 jam).
              </span>
            </div>

            <div>
              <label className="block text-[#D1D5DB] font-semibold mb-1">
                Toleransi Keterlambatan Kembali (Menit):
              </label>
              <input
                type="number"
                min={0}
                required
                value={settings.overdue_grace_minutes}
                onChange={(e) =>
                  setSettings({ ...settings, overdue_grace_minutes: Number(e.target.value) })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#181B20] border border-[#2A2F3A] text-white text-xs font-mono-tabular"
              />
              <span className="text-[10px] text-[#9CA3AF] mt-0.5 block">
                Grace period bebas denda sebelum tarif per jam diaktifkan (Default: 60 menit).
              </span>
            </div>

            <div>
              <label className="block text-[#D1D5DB] font-semibold mb-1">
                Tarif Denda per Jam Keterlambatan (%):
              </label>
              <input
                type="number"
                min={1}
                max={50}
                required
                value={settings.late_penalty_hourly_percentage}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    late_penalty_hourly_percentage: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#181B20] border border-[#2A2F3A] text-white text-xs font-mono-tabular"
              />
              <span className="text-[10px] text-[#9CA3AF] mt-0.5 block">
                Persentase dari tarif harian kamera yang dikenakan per jam telat (Default: 10%).
              </span>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-3 rounded-xl bg-[#E85D04] hover:bg-[#D9531E] text-white text-xs font-bold flex items-center gap-2 transition-colors shadow-lg shadow-[#E85D04]/20"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Menyimpan...' : 'Simpan Perubahan Pengaturan'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
