import React from 'react';
import {
  DollarSign,
  Camera,
  Clock,
  Activity,
  ArrowUpRight,
  TrendingUp,
  AlertCircle,
  Building,
} from 'lucide-react';
import type {
  DashboardMetrics,
  RevenueChartPoint,
  PopularCameraMetric,
  InventoryStatusBreakdown,
} from '../types';

interface DashboardOverviewPageProps {
  metrics: DashboardMetrics;
  revenueChart: RevenueChartPoint[];
  popularCameras: PopularCameraMetric[];
  inventoryBreakdown: InventoryStatusBreakdown[];
  onGoToQueue: (tab?: string) => void;
  onGoToInventory: () => void;
}

export const DashboardOverviewPage: React.FC<DashboardOverviewPageProps> = ({
  metrics,
  revenueChart,
  popularCameras,
  inventoryBreakdown,
  onGoToQueue,
  onGoToInventory,
}) => {
  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const maxRevenue = Math.max(...revenueChart.map((r) => r.revenue), 1);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Urgent Action Banner if pending tasks exist */}
      {(metrics.pending_payments_count > 0 || metrics.returns_due_today_count > 0) && (
        <div className="p-4 rounded-2xl bg-[#093552] border border-[#D90B1A]/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#D90B1A]/20 flex items-center justify-center text-[#F6F5EE] shrink-0">
              <AlertCircle className="w-5 h-5 text-[#D90B1A]" />
            </div>
            <div>
              <div className="text-xs font-bold text-[#F6F5EE]">
                Terdapat {metrics.pending_payments_count} Pembayaran &{' '}
                {metrics.pending_documents_count} Dokumen Menunggu Verifikasi
              </div>
              <div className="text-[11px] text-[#CED9D8]">
                Serta {metrics.returns_due_today_count} unit kamera jatuh tempo pengembalian hari
                ini.
              </div>
            </div>
          </div>
          <button
            onClick={() => onGoToQueue('payments')}
            className="px-4 py-2 rounded-xl bg-[#D90B1A] hover:bg-[#8F101B] text-[#F6F5EE] text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <span>Buka Antrean Kerja Cepat</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Pendapatan Bulan Ini */}
        <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-[#CED9D8]">
            <span className="font-semibold">Pendapatan Bulan Ini</span>
            <div className="w-8 h-8 rounded-lg bg-[#061D33] border border-[#68899C]/40 flex items-center justify-center text-[#10B981]">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="font-mono-tabular text-2xl font-extrabold text-[#F6F5EE]">
            {formatRupiah(metrics.total_revenue_this_month)}
          </div>
          <div className="text-[11px] text-[#CED9D8] flex items-center gap-1">
            <span className="text-[#10B981] font-bold flex items-center">
              <TrendingUp className="w-3 h-3 mr-0.5" /> +18.4%
            </span>
            <span>vs bulan lalu</span>
          </div>
        </div>

        {/* KPI 2: Unit Disewa Aktif */}
        <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-[#CED9D8]">
            <span className="font-semibold">Unit Sedang Disewa</span>
            <div className="w-8 h-8 rounded-lg bg-[#061D33] border border-[#68899C]/40 flex items-center justify-center text-[#CED9D8]">
              <Camera className="w-4 h-4" />
            </div>
          </div>
          <div className="font-mono-tabular text-2xl font-extrabold text-[#F6F5EE]">
            {metrics.active_rentals_count} Unit
          </div>
          <div className="text-[11px] text-[#CED9D8]">Unit kamera fisik di tangan pelanggan</div>
        </div>

        {/* KPI 3: Antrean Tugas Urgent */}
        <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-[#CED9D8]">
            <span className="font-semibold">Antrean Verifikasi Pending</span>
            <div className="w-8 h-8 rounded-lg bg-[#061D33] border border-[#68899C]/40 flex items-center justify-center text-[#CED9D8]">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="font-mono-tabular text-2xl font-extrabold text-[#F6F5EE]">
            {metrics.pending_payments_count + metrics.pending_documents_count} Tugas
          </div>
          <div className="text-[11px] text-[#CED9D8]">
            {metrics.pending_payments_count} Bukti bayar &bull; {metrics.pending_documents_count}{' '}
            Dokumen
          </div>
        </div>

        {/* KPI 4: Utilisasi Inventaris */}
        <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-[#CED9D8]">
            <span className="font-semibold">Tingkat Utilisasi Unit</span>
            <div className="w-8 h-8 rounded-lg bg-[#061D33] border border-[#68899C]/40 flex items-center justify-center text-[#CED9D8]">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="font-mono-tabular text-2xl font-extrabold text-[#F6F5EE]">
            {metrics.overall_unit_utilization_rate}%
          </div>
          <div className="text-[11px] text-[#CED9D8]">Target operasional tercapai (&gt; 70%)</div>
        </div>
      </div>

      {/* Grid: 7-Day Revenue Bar Chart & Inventory Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: 7-Day Revenue Histogram (8 cols) */}
        <div className="lg:col-span-8 bg-[#093552] rounded-2xl border border-[#68899C]/35 p-6 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#68899C]/25">
            <div>
              <h2 className="text-sm font-bold text-[#F6F5EE]">
                Tren Pendapatan & Booking (7 Hari Terakhir)
              </h2>
              <p className="text-[11px] text-[#CED9D8]">
                Agregasi volume transaksi rental kamera harian
              </p>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-[#CED9D8]">Rata-rata Harian:</div>
              <div className="font-mono-tabular text-xs font-bold text-[#10B981]">
                {formatRupiah(Math.round(metrics.total_revenue_this_month / 7))}
              </div>
            </div>
          </div>

          {/* Bar Chart Visual */}
          <div className="h-56 flex items-end justify-between gap-3 pt-6 pb-2">
            {revenueChart.map((pt) => {
              const heightPct = Math.round((pt.revenue / maxRevenue) * 100);
              return (
                <div
                  key={pt.date}
                  className="flex-1 flex flex-col items-center gap-2 group h-full justify-end"
                >
                  {/* Tooltip on hover */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] bg-[#061D33] border border-[#68899C]/40 p-1.5 rounded-lg text-[#F6F5EE] font-mono-tabular text-center absolute -translate-y-16 pointer-events-none shadow-lg z-10 whitespace-nowrap">
                    <div>{formatRupiah(pt.revenue)}</div>
                    <div className="text-[#CED9D8] text-[9px]">{pt.bookings_count} Transaksi</div>
                  </div>

                  {/* Visual Bar */}
                  <div
                    style={{ height: `${Math.max(heightPct, 8)}%` }}
                    className="w-full max-w-[42px] rounded-t-lg bg-gradient-to-t from-[#8F101B] to-[#D90B1A] group-hover:brightness-125 transition-all relative overflow-hidden"
                  />

                  {/* Label */}
                  <span className="text-[11px] text-[#CED9D8] font-mono-tabular group-hover:text-[#F6F5EE] transition-colors">
                    {pt.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Inventory Breakdown Status (4 cols) */}
        <div className="lg:col-span-4 bg-[#093552] rounded-2xl border border-[#68899C]/35 p-6 space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-[#68899C]/25">
            <h2 className="text-sm font-bold text-[#F6F5EE]">Status Fisik Inventaris</h2>
            <button
              onClick={onGoToInventory}
              className="text-[11px] font-semibold text-[#CED9D8] hover:text-[#F6F5EE] hover:underline"
            >
              Kelola Unit &rarr;
            </button>
          </div>

          <div className="space-y-3">
            {inventoryBreakdown.map((item) => (
              <div
                key={item.status}
                className="p-3 rounded-xl bg-[#061D33] border border-[#68899C]/35 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#F6F5EE] flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span>{item.label}</span>
                  </span>
                  <span className="font-mono-tabular font-bold text-[#F6F5EE]">{item.count} Unit</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#093552] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${(item.count / 26) * 100}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="p-3.5 rounded-xl bg-[#061D33] border border-[#68899C]/35 text-xs text-[#CED9D8] flex items-start gap-2">
            <Building className="w-4 h-4 text-[#68899C] shrink-0 mt-0.5" />
            <span>
              Total 26 unit bodi dan lensa terdaftar aktif pada sistem inventaris rental.
            </span>
          </div>
        </div>
      </div>

      {/* Popular Gear Performance Table */}
      <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#68899C]/25">
          <div>
            <h2 className="text-sm font-bold text-[#F6F5EE]">
              Kamera & Lensa Paling Populer (Revenue Terbanyak)
            </h2>
            <p className="text-[11px] text-[#CED9D8]">
              Berdasarkan akumulasi sewa dan omset yang dihasilkan
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[#68899C]/25 text-[#CED9D8]">
                <th className="py-2.5 px-3">Model Kamera / Gear</th>
                <th className="py-2.5 px-3">Brand</th>
                <th className="py-2.5 px-3 text-center">Total Transaksi Sewa</th>
                <th className="py-2.5 px-3 text-right">Total Omset Dihasilkan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#68899C]/20">
              {popularCameras.map((cam, idx) => (
                <tr key={cam.camera_id} className="hover:bg-[#061D33]/60 transition-colors">
                  <td className="py-3 px-3 font-semibold text-[#F6F5EE] flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#061D33] border border-[#68899C]/40 text-[10px] font-mono-tabular font-bold flex items-center justify-center text-[#CED9D8]">
                      {idx + 1}
                    </span>
                    <span>{cam.name}</span>
                  </td>
                  <td className="py-3 px-3 text-[#CED9D8]">{cam.brand}</td>
                  <td className="py-3 px-3 text-center font-mono-tabular font-semibold text-[#F6F5EE]">
                    {cam.rentals_count} kali
                  </td>
                  <td className="py-3 px-3 text-right font-mono-tabular font-bold text-[#F6F5EE]">
                    {formatRupiah(cam.revenue_generated)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
