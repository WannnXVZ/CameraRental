import React, { useState } from 'react';
import {
  Download,
  Calendar,
  FileSpreadsheet,
  DollarSign,
  Activity,
  AlertCircle,
} from 'lucide-react';
import { adminApi } from '../lib/api';

export const ReportsPage: React.FC = () => {
  const [reportType, setReportType] = useState<
    'transactions' | 'revenue' | 'utilization' | 'penalties'
  >('transactions');
  const [dateRange, setDateRange] = useState('month');
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await adminApi.exportCsv(reportType);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#68899C]/35">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#F6F5EE] tracking-tight">
            Laporan & Analitik Keuangan
          </h1>
          <p className="text-xs text-[#CED9D8] mt-0.5">
            Ekspor rekapitulasi data transaksi sewa, utilisasi unit kamera, omset kotor/bersih, dan
            denda dalam format CSV.
          </p>
        </div>

        <button
          onClick={handleExport}
          disabled={isExporting}
          className="px-4 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold flex items-center gap-2 transition-colors shadow-md shadow-[#10B981]/20 whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>{isExporting ? 'Mengunduh...' : 'Unduh Laporan CSV'}</span>
        </button>
      </div>

      {/* Filter Bars */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#093552] border border-[#68899C]/35">
        {/* Report Category */}
        <div className="flex items-center gap-2 overflow-x-auto">
          {[
            { id: 'transactions', label: 'Transaksi Rental', icon: FileSpreadsheet },
            { id: 'revenue', label: 'Pendapatan & Omset', icon: DollarSign },
            { id: 'utilization', label: 'Utilisasi Unit Kamera', icon: Activity },
            { id: 'penalties', label: 'Rekap Denda & Kerusakan', icon: AlertCircle },
          ].map((r) => {
            const Icon = r.icon;
            const isActive = reportType === r.id;
            return (
              <button
                key={r.id}
                onClick={() => setReportType(r.id as any)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-[#D90B1A] text-[#F6F5EE] shadow-md shadow-[#D90B1A]/20 font-bold'
                    : 'bg-[#061D33] text-[#CED9D8] hover:text-[#F6F5EE] border border-[#68899C]/35'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{r.label}</span>
              </button>
            );
          })}
        </div>

        {/* Date Presets */}
        <div className="flex items-center gap-2 text-xs">
          <Calendar className="w-4 h-4 text-[#CED9D8]" />
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-xs"
          >
            <option value="today">Hari Ini</option>
            <option value="week">7 Hari Terakhir</option>
            <option value="month">Bulan Berjalan (November 2026)</option>
            <option value="all">Semua Waktu</option>
          </select>
        </div>
      </div>

      {/* Report Preview Tables */}
      <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#68899C]/35">
          <div>
            <h2 className="text-sm font-bold text-[#F6F5EE]">
              Pratinjau Data Laporan ({reportType.toUpperCase()})
            </h2>
            <p className="text-[11px] text-[#CED9D8]">
              Data siap diekspor ke format CSV terstruktur standar akuntansi
            </p>
          </div>
        </div>

        {reportType === 'transactions' && (
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[#68899C]/35 text-[#CED9D8]">
                <th className="py-2.5 px-3">Kode Booking</th>
                <th className="py-2.5 px-3">Nama Pelanggan</th>
                <th className="py-2.5 px-3">Fulfillment</th>
                <th className="py-2.5 px-3 text-right">Subtotal</th>
                <th className="py-2.5 px-3 text-right">Total Tagihan</th>
                <th className="py-2.5 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#68899C]/25">
              <tr>
                <td className="py-2.5 px-3 font-mono-tabular text-[#F6F5EE] font-bold">
                  BK-202611-7892
                </td>
                <td className="py-2.5 px-3 text-[#F6F5EE]">Budi Pratama</td>
                <td className="py-2.5 px-3 text-[#CED9D8]">Pickup Toko Senayan</td>
                <td className="py-2.5 px-3 text-right font-mono-tabular">Rp 700.000</td>
                <td className="py-2.5 px-3 text-right font-mono-tabular font-bold text-[#F6F5EE]">
                  Rp 700.000
                </td>
                <td className="py-2.5 px-3 text-center text-[#10B981]">Sewa Berjalan</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-mono-tabular text-[#F6F5EE] font-bold">
                  BK-202611-4410
                </td>
                <td className="py-2.5 px-3 text-[#F6F5EE]">Sarah Amanda</td>
                <td className="py-2.5 px-3 text-[#CED9D8]">Kurir Rental (Rp 50.000)</td>
                <td className="py-2.5 px-3 text-right font-mono-tabular">Rp 1.100.000</td>
                <td className="py-2.5 px-3 text-right font-mono-tabular font-bold text-[#F6F5EE]">
                  Rp 1.150.000
                </td>
                <td className="py-2.5 px-3 text-center text-blue-400">Verifikasi Bukti</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-mono-tabular text-[#F6F5EE] font-bold">
                  BK-202611-1029
                </td>
                <td className="py-2.5 px-3 text-[#F6F5EE]">Reza Fahlevi</td>
                <td className="py-2.5 px-3 text-[#CED9D8]">Pickup Toko Senayan</td>
                <td className="py-2.5 px-3 text-right font-mono-tabular">Rp 850.000</td>
                <td className="py-2.5 px-3 text-right font-mono-tabular font-bold text-[#F6F5EE]">
                  Rp 850.000
                </td>
                <td className="py-2.5 px-3 text-center text-[#10B981]">Sewa Berjalan</td>
              </tr>
            </tbody>
          </table>
        )}

        {reportType === 'revenue' && (
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[#68899C]/35 text-[#CED9D8]">
                <th className="py-2.5 px-3">Tanggal Periode</th>
                <th className="py-2.5 px-3 text-center">Volume Booking</th>
                <th className="py-2.5 px-3 text-right">Pendapatan Sewa Unit</th>
                <th className="py-2.5 px-3 text-right">Pendapatan Ongkir Kurir</th>
                <th className="py-2.5 px-3 text-right">Total Pendapatan Kotor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#68899C]/25">
              <tr>
                <td className="py-2.5 px-3 font-mono-tabular text-[#F6F5EE]">08 Nov 2026 (Hari Ini)</td>
                <td className="py-2.5 px-3 text-center font-mono-tabular">3</td>
                <td className="py-2.5 px-3 text-right font-mono-tabular">Rp 1.600.000</td>
                <td className="py-2.5 px-3 text-right font-mono-tabular">Rp 50.000</td>
                <td className="py-2.5 px-3 text-right font-mono-tabular font-bold text-[#10B981]">
                  Rp 1.650.000
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-mono-tabular text-[#F6F5EE]">07 Nov 2026</td>
                <td className="py-2.5 px-3 text-center font-mono-tabular">6</td>
                <td className="py-2.5 px-3 text-right font-mono-tabular">Rp 3.700.000</td>
                <td className="py-2.5 px-3 text-right font-mono-tabular">Rp 100.000</td>
                <td className="py-2.5 px-3 text-right font-mono-tabular font-bold text-[#10B981]">
                  Rp 3.800.000
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-mono-tabular text-[#F6F5EE]">06 Nov 2026</td>
                <td className="py-2.5 px-3 text-center font-mono-tabular">7</td>
                <td className="py-2.5 px-3 text-right font-mono-tabular">Rp 4.000.000</td>
                <td className="py-2.5 px-3 text-right font-mono-tabular">Rp 100.000</td>
                <td className="py-2.5 px-3 text-right font-mono-tabular font-bold text-[#10B981]">
                  Rp 4.100.000
                </td>
              </tr>
            </tbody>
          </table>
        )}

        {reportType === 'utilization' && (
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[#68899C]/35 text-[#CED9D8]">
                <th className="py-2.5 px-3">Model Kamera</th>
                <th className="py-2.5 px-3">Brand</th>
                <th className="py-2.5 px-3 text-center">Total Unit Fisik</th>
                <th className="py-2.5 px-3 text-center">Unit Terpakai</th>
                <th className="py-2.5 px-3 text-right">Rasio Utilisasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#68899C]/25">
              <tr>
                <td className="py-2.5 px-3 font-bold text-[#F6F5EE]">Sony Alpha A7 IV Body</td>
                <td className="py-2.5 px-3 text-[#CED9D8]">Sony</td>
                <td className="py-2.5 px-3 text-center font-mono-tabular">4 unit</td>
                <td className="py-2.5 px-3 text-center font-mono-tabular">3 unit</td>
                <td className="py-2.5 px-3 text-right font-mono-tabular font-bold text-[#10B981]">
                  75.0%
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-[#F6F5EE]">Canon EOS R5 Mirrorless</td>
                <td className="py-2.5 px-3 text-[#CED9D8]">Canon</td>
                <td className="py-2.5 px-3 text-center font-mono-tabular">3 unit</td>
                <td className="py-2.5 px-3 text-center font-mono-tabular">2 unit</td>
                <td className="py-2.5 px-3 text-right font-mono-tabular font-bold text-[#10B981]">
                  66.7%
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-[#F6F5EE]">Sony FX3 Cinema Line</td>
                <td className="py-2.5 px-3 text-[#CED9D8]">Sony</td>
                <td className="py-2.5 px-3 text-center font-mono-tabular">2 unit</td>
                <td className="py-2.5 px-3 text-center font-mono-tabular">2 unit</td>
                <td className="py-2.5 px-3 text-right font-mono-tabular font-bold text-[#F6F5EE]">
                  100.0%
                </td>
              </tr>
            </tbody>
          </table>
        )}

        {reportType === 'penalties' && (
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[#68899C]/35 text-[#CED9D8]">
                <th className="py-2.5 px-3">No. Booking</th>
                <th className="py-2.5 px-3">Penyewa</th>
                <th className="py-2.5 px-3">Jenis Pelanggaran</th>
                <th className="py-2.5 px-3 text-right">Nominal Denda</th>
                <th className="py-2.5 px-3 text-center">Status Pembayaran</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#68899C]/25">
              <tr>
                <td className="py-2.5 px-3 font-mono-tabular text-[#F6F5EE] font-bold">
                  BK-202611-1029
                </td>
                <td className="py-2.5 px-3 text-[#F6F5EE]">Reza Fahlevi</td>
                <td className="py-2.5 px-3 text-[#EF4444]">
                  Keterlambatan 2 Jam (+ Biaya Bersih Sensor)
                </td>
                <td className="py-2.5 px-3 text-right font-mono-tabular font-bold text-[#EF4444]">
                  Rp 170.000
                </td>
                <td className="py-2.5 px-3 text-center text-[#10B981] font-bold">
                  Lunas Terpotong
                </td>
              </tr>
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
