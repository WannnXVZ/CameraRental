import React, { useState } from 'react';
import { Search, Eye, RefreshCw, Building, Truck } from 'lucide-react';
import type { Booking, Camera } from '../types';

interface BookingsManagementPageProps {
  bookings: Booking[];
  cameras: Camera[];
  onOpenPaymentModal: (booking: Booking) => void;
  onOpenDocModal?: (booking: Booking) => void;
  onOpenSwapModal: (booking: Booking) => void;
  onOpenInspectionModal: (booking: Booking) => void;
}

export const BookingsManagementPage: React.FC<BookingsManagementPageProps> = ({
  bookings,
  cameras: _cameras,
  onOpenPaymentModal,
  onOpenDocModal: _onOpenDocModal,
  onOpenSwapModal,
  onOpenInspectionModal,
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBookingDetail, setSelectedBookingDetail] = useState<Booking | null>(null);

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const getStatusBadge = (status: Booking['status']) => {
    switch (status) {
      case 'pending_payment':
        return (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
            Menunggu Bayar
          </span>
        );
      case 'pending_verification':
        return (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
            Perlu Verifikasi
          </span>
        );
      case 'confirmed':
        return (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            Dikonfirmasi
          </span>
        );
      case 'ongoing':
        return (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#D90B1A]/15 text-[#F6F5EE] border border-[#D90B1A]/35">
            Sedang Disewa
          </span>
        );
      case 'completed':
        return (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-gray-500/10 text-gray-300 border border-gray-500/20">
            Selesai
          </span>
        );
      case 'cancelled':
        return (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/20">
            Dibatalkan
          </span>
        );
      default:
        return null;
    }
  };

  const filtered = bookings.filter((b) => {
    if (filterStatus !== 'all' && b.status !== filterStatus) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchCode = b.booking_code.toLowerCase().includes(q);
      const matchName = b.customer_name.toLowerCase().includes(q);
      const matchPhone = b.customer_phone.includes(q);
      if (!matchCode && !matchName && !matchPhone) return false;
    }
    return true;
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#68899C]/35">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#F6F5EE] tracking-tight">
            Manajemen Transaksi Booking
          </h1>
          <p className="text-xs text-[#CED9D8] mt-0.5">
            Daftar seluruh pesanan rental, verifikasi transaksi manual, dan pergantian alokasi nomor
            unit.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#68899C]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kode booking, nama, HP..."
            className="w-full pl-9 pr-4 py-2 bg-[#093552] border border-[#68899C]/40 rounded-xl text-xs text-[#F6F5EE] placeholder-[#68899C] focus:border-[#D90B1A] focus:outline-none"
          />
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {[
          { id: 'all', label: 'Semua Status' },
          { id: 'pending_verification', label: 'Perlu Verifikasi' },
          { id: 'confirmed', label: 'Dikonfirmasi' },
          { id: 'ongoing', label: 'Sewa Berjalan' },
          { id: 'completed', label: 'Selesai' },
          { id: 'cancelled', label: 'Dibatalkan' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterStatus(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              filterStatus === tab.id
                ? 'bg-[#D90B1A] text-[#F6F5EE]'
                : 'bg-[#093552] text-[#CED9D8] hover:text-[#F6F5EE] border border-[#68899C]/35'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bookings Table */}
      <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[#68899C]/35 text-[#CED9D8] bg-[#061D33]">
                <th className="py-3 px-4">Kode Booking</th>
                <th className="py-3 px-4">Penyewa</th>
                <th className="py-3 px-4">Gear & Unit Fisik</th>
                <th className="py-3 px-4">Jadwal Sewa</th>
                <th className="py-3 px-4">Metode</th>
                <th className="py-3 px-4 text-right">Total Tagihan</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#68899C]/25">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-[#061D33]/40 transition-colors">
                  <td className="py-3 px-4 font-mono-tabular font-bold text-[#F6F5EE] whitespace-nowrap">
                    {b.booking_code}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#F6F5EE]">{b.customer_name}</div>
                    <div className="text-[11px] text-[#CED9D8]">{b.customer_phone}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-[#CED9D8]">
                      {b.items.map((i) => i.camera_name_snapshot).join(', ')}
                    </div>
                    {b.items[0]?.item_units?.[0] && (
                      <div className="text-[10px] font-mono-tabular text-[#10B981] mt-0.5">
                        Unit: {b.items[0].item_units[0].unit_code_snapshot}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono-tabular text-[#CED9D8] whitespace-nowrap">
                    {b.start_date} s/d {b.end_date}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    {b.fulfillment_method === 'pickup' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#CED9D8]">
                        <Building className="w-3 h-3 text-[#68899C]" /> Toko Senayan
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#CED9D8]">
                        <Truck className="w-3 h-3 text-[#68899C]" /> Kurir Rental
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right font-mono-tabular font-bold text-[#F6F5EE] whitespace-nowrap">
                    {formatRupiah(b.total_amount)}
                  </td>
                  <td className="py-3 px-4 text-center whitespace-nowrap">
                    {getStatusBadge(b.status)}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      {/* Contextual Action buttons */}
                      {b.status === 'pending_verification' && (
                        <button
                          onClick={() => onOpenPaymentModal(b)}
                          className="px-2.5 py-1 rounded bg-[#D90B1A] hover:bg-[#8F101B] text-[#F6F5EE] text-[11px] font-bold"
                        >
                          Review Bayar
                        </button>
                      )}

                      {b.status === 'confirmed' && (
                        <button
                          onClick={() => onOpenSwapModal(b)}
                          className="p-1.5 rounded bg-[#061D33] hover:bg-[#68899C]/30 text-[#CED9D8] hover:text-[#F6F5EE] border border-[#68899C]/35"
                          title="Tukar Unit Kandidat"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {b.status === 'ongoing' && (
                        <button
                          onClick={() => onOpenInspectionModal(b)}
                          className="px-2.5 py-1 rounded bg-[#D90B1A] hover:bg-[#8F101B] text-[#F6F5EE] text-[11px] font-bold"
                        >
                          Check-in Return
                        </button>
                      )}

                      <button
                        onClick={() => setSelectedBookingDetail(b)}
                        className="p-1.5 rounded bg-[#061D33] hover:bg-[#68899C]/30 text-[#CED9D8] hover:text-[#F6F5EE] border border-[#68899C]/35"
                        title="Lihat Detail Transaksi"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Drawer Modal */}
      {selectedBookingDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#093552] rounded-2xl border border-[#68899C]/40 w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#68899C]/35">
              <div>
                <h3 className="font-bold text-[#F6F5EE] text-base">
                  Detail Booking: {selectedBookingDetail.booking_code}
                </h3>
                <div className="text-xs text-[#CED9D8]">
                  {selectedBookingDetail.customer_name} ({selectedBookingDetail.customer_email})
                </div>
              </div>
              <button
                onClick={() => setSelectedBookingDetail(null)}
                className="text-[#CED9D8] hover:text-[#F6F5EE]"
              >
                Tutup
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-[#061D33] border border-[#68899C]/35 space-y-1.5">
                <div className="text-[#CED9D8] font-semibold">Alamat / Metode Serah Terima:</div>
                <div className="text-[#F6F5EE]">
                  {selectedBookingDetail.fulfillment_method === 'pickup'
                    ? 'Ambil Sendiri di Counter Senayan Raya No. 45'
                    : selectedBookingDetail.delivery_address_snapshot?.full_address ||
                      'Pengantaran Kurir'}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#061D33] border border-[#68899C]/35 space-y-2">
                <div className="text-[#CED9D8] font-semibold">Rincian Gear:</div>
                {selectedBookingDetail.items.map((i) => (
                  <div key={i.id} className="flex justify-between">
                    <span className="text-[#F6F5EE]">
                      {i.camera_name_snapshot} ({i.total_days} hari)
                    </span>
                    <span className="font-mono-tabular font-bold text-[#F6F5EE]">
                      {formatRupiah(i.subtotal)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="p-3 rounded-xl bg-[#061D33] border border-[#68899C]/35 space-y-1.5">
                <div className="flex justify-between text-[#CED9D8]">
                  <span>Subtotal:</span>
                  <span className="font-mono-tabular text-[#F6F5EE]">
                    {formatRupiah(selectedBookingDetail.rental_subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#CED9D8]">
                  <span>Ongkos Kirim:</span>
                  <span className="font-mono-tabular text-[#F6F5EE]">
                    {formatRupiah(selectedBookingDetail.delivery_fee)}
                  </span>
                </div>
                {selectedBookingDetail.penalty_total && (
                  <div className="flex justify-between text-[#EF4444]">
                    <span>Denda / Kerusakan:</span>
                    <span className="font-mono-tabular font-bold">
                      {formatRupiah(selectedBookingDetail.penalty_total)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-bold text-[#F6F5EE] pt-2 border-t border-[#68899C]/35">
                  <span>Total Transaksi:</span>
                  <span className="font-mono-tabular text-[#F6F5EE]">
                    {formatRupiah(selectedBookingDetail.total_amount)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedBookingDetail(null)}
                className="px-4 py-2 rounded-xl bg-[#061D33] border border-[#68899C]/35 text-xs font-semibold text-[#F6F5EE] hover:border-[#68899C]"
              >
                Tutup Detail
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
