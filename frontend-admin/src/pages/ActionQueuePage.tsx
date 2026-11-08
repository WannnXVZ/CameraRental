import React, { useState } from 'react';
import {
  CreditCard,
  FileText,
  Calendar,
  Repeat,
  CheckCircle,
  Clock,
  Building,
  Truck,
  ArrowRight,
  Eye,
  Wrench,
} from 'lucide-react';
import type { Booking } from '../types';

interface ActionQueuePageProps {
  pendingPayments: Booking[];
  pendingDocuments: Booking[];
  handoversToday: Booking[];
  returnsToday: Booking[];
  onReviewPayment: (booking: Booking) => void;
  onReviewDocument: (booking: Booking) => void;
  onInspectReturn: (booking: Booking) => void;
  onSelectBooking: (bookingId: string) => void;
}

export const ActionQueuePage: React.FC<ActionQueuePageProps> = ({
  pendingPayments,
  pendingDocuments,
  handoversToday,
  returnsToday,
  onReviewPayment,
  onReviewDocument,
  onInspectReturn,
  onSelectBooking,
}) => {
  const [activeTab, setActiveTab] = useState<'payments' | 'documents' | 'handovers' | 'returns'>(
    'payments'
  );

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#23272F]">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            Antrean Kerja Cepat (Action Required Task Queue)
          </h1>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Daftar tugas operasional yang membutuhkan persetujuan staff counter dan teknisi QC hari
            ini.
          </p>
        </div>
      </div>

      {/* 4 Task Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {[
          {
            id: 'payments',
            label: 'Bukti Bayar Pending',
            count: pendingPayments.length,
            icon: CreditCard,
          },
          {
            id: 'documents',
            label: 'Dokumen Jaminan KTP',
            count: pendingDocuments.length,
            icon: FileText,
          },
          {
            id: 'handovers',
            label: 'Pickup / Kirim Hari Ini',
            count: handoversToday.length,
            icon: Calendar,
          },
          {
            id: 'returns',
            label: 'Pengembalian Jatuh Tempo',
            count: returnsToday.length,
            icon: Repeat,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-[#E85D04] text-white shadow-md shadow-[#E85D04]/20'
                  : 'bg-[#14171D] text-[#9CA3AF] hover:text-white border border-[#23272F]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              <span
                className={`font-mono-tabular text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                  isActive ? 'bg-white text-[#E85D04]' : 'bg-[#222732] text-white'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Bukti Bayar */}
      {activeTab === 'payments' && (
        <div className="space-y-4">
          {pendingPayments.length === 0 ? (
            <div className="p-12 text-center bg-[#14171D] rounded-2xl border border-[#23272F] space-y-2">
              <CheckCircle className="w-10 h-10 text-[#10B981] mx-auto" />
              <div className="text-sm font-bold text-white">
                Semua Pembayaran Telah Selesai Diverifikasi
              </div>
              <p className="text-xs text-[#9CA3AF]">
                Tidak ada antrean bukti transfer yang tertunda saat ini.
              </p>
            </div>
          ) : (
            pendingPayments.map((booking) => (
              <div
                key={booking.id}
                className="bg-[#14171D] rounded-2xl border border-[#23272F] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <span className="font-mono-tabular font-bold text-white text-sm">
                      {booking.booking_code}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      Menunggu Review Admin
                    </span>
                  </div>
                  <div className="text-xs text-[#D1D5DB]">
                    Pelanggan: <strong className="text-white">{booking.customer_name}</strong> (
                    {booking.customer_phone})
                  </div>
                  <div className="text-xs text-[#9CA3AF]">
                    Gear: {booking.items.map((i) => i.camera_name_snapshot).join(', ')} &bull;
                    Subtotal:{' '}
                    <span className="text-white font-mono-tabular font-bold">
                      {formatRupiah(booking.total_amount)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onReviewPayment(booking)}
                    className="px-4 py-2.5 rounded-xl bg-[#E85D04] hover:bg-[#D9531E] text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md shadow-[#E85D04]/20"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Review Bukti Transfer</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Dokumen KTP */}
      {activeTab === 'documents' && (
        <div className="space-y-4">
          {pendingDocuments.length === 0 ? (
            <div className="p-12 text-center bg-[#14171D] rounded-2xl border border-[#23272F] space-y-2">
              <CheckCircle className="w-10 h-10 text-[#10B981] mx-auto" />
              <div className="text-sm font-bold text-white">
                Semua Dokumen Jaminan Telah Sah Terverifikasi
              </div>
              <p className="text-xs text-[#9CA3AF]">
                Tidak ada antrean dokumen identitas yang tertunda.
              </p>
            </div>
          ) : (
            pendingDocuments.map((booking) => (
              <div
                key={booking.id}
                className="bg-[#14171D] rounded-2xl border border-[#23272F] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <span className="font-mono-tabular font-bold text-white text-sm">
                      {booking.booking_code}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
                      Dokumen KTP Perlu Dicek
                    </span>
                  </div>
                  <div className="text-xs text-[#D1D5DB]">
                    Nama: <strong className="text-white">{booking.customer_name}</strong> &bull;
                    NIK: {booking.guarantee_doc?.document_number || '-'}
                  </div>
                  <div className="text-xs text-[#9CA3AF]">
                    Jenis: {booking.guarantee_doc?.document_type || 'KTP Asli'} &bull; Status Sewa:{' '}
                    {booking.status}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onReviewDocument(booking)}
                    className="px-4 py-2.5 rounded-xl bg-[#E85D04] hover:bg-[#D9531E] text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md shadow-[#E85D04]/20"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Verifikasi Dokumen</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 3: Serah Terima Hari Ini */}
      {activeTab === 'handovers' && (
        <div className="space-y-4">
          {handoversToday.length === 0 ? (
            <div className="p-12 text-center bg-[#14171D] rounded-2xl border border-[#23272F] space-y-2">
              <CheckCircle className="w-10 h-10 text-[#10B981] mx-auto" />
              <div className="text-sm font-bold text-white">
                Tidak Ada Jadwal Serah Terima Tersisa Hari Ini
              </div>
              <p className="text-xs text-[#9CA3AF]">
                Seluruh unit pickup dan pengiriman kurir telah diserahterimakan.
              </p>
            </div>
          ) : (
            handoversToday.map((booking) => (
              <div
                key={booking.id}
                className="bg-[#14171D] rounded-2xl border border-[#23272F] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono-tabular font-bold text-white text-sm">
                      {booking.booking_code}
                    </span>
                    {booking.fulfillment_method === 'pickup' ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                        <Building className="w-3 h-3" /> Ambil di Toko Senayan
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center gap-1">
                        <Truck className="w-3 h-3" /> Kurir Rental Antar
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[#D1D5DB]">
                    Penyewa: <strong className="text-white">{booking.customer_name}</strong> &bull;
                    Jadwal: {booking.start_date}
                  </div>
                  <div className="text-xs text-[#9CA3AF]">
                    Unit:{' '}
                    {booking.items
                      .map(
                        (i) =>
                          `${i.camera_name_snapshot} (${i.item_units?.[0]?.unit_code_snapshot || 'Unit Kandidat'})`
                      )
                      .join(', ')}
                  </div>
                </div>

                <button
                  onClick={() => onSelectBooking(booking.id)}
                  className="px-4 py-2.5 rounded-xl bg-[#181B20] hover:bg-[#20252E] border border-[#2A2F3A] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <span>Proses Serah Terima</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#E85D04]" />
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 4: Pengembalian Hari Ini */}
      {activeTab === 'returns' && (
        <div className="space-y-4">
          {returnsToday.length === 0 ? (
            <div className="p-12 text-center bg-[#14171D] rounded-2xl border border-[#23272F] space-y-2">
              <CheckCircle className="w-10 h-10 text-[#10B981] mx-auto" />
              <div className="text-sm font-bold text-white">
                Tidak Ada Jadwal Pengembalian Tersisa Hari Ini
              </div>
              <p className="text-xs text-[#9CA3AF]">
                Semua unit telah selesai diperiksa oleh tim teknisi.
              </p>
            </div>
          ) : (
            returnsToday.map((booking) => (
              <div
                key={booking.id}
                className="bg-[#14171D] rounded-2xl border border-[#23272F] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono-tabular font-bold text-white text-sm">
                      {booking.booking_code}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#E85D04]/10 text-[#E85D04] border border-[#E85D04]/30 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Jatuh Tempo Kembali: {booking.end_date} 21:00
                      WIB
                    </span>
                  </div>
                  <div className="text-xs text-[#D1D5DB]">
                    Penyewa: <strong className="text-white">{booking.customer_name}</strong> (
                    {booking.customer_phone})
                  </div>
                  <div className="text-xs text-[#9CA3AF]">
                    Unit Fisik:{' '}
                    <span className="font-mono-tabular text-white font-bold">
                      {booking.items[0]?.item_units?.[0]?.unit_code_snapshot || 'CAM-SNY-A7M4-02'}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => onInspectReturn(booking)}
                  className="px-4 py-2.5 rounded-xl bg-[#E85D04] hover:bg-[#D9531E] text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md shadow-[#E85D04]/20"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Inspeksi Fisik & Selesaikan</span>
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
