import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  Eye,
  CreditCard,
  Building,
  Truck,
  MessageCircle,
} from 'lucide-react';
import type { Booking } from '../types';
import { api } from '../lib/api';

interface OrdersPageProps {
  onSelectBooking: (bookingId: string) => void;
  onPayBooking: (booking: Booking) => void;
  onExploreCatalog: () => void;
}

export const OrdersPage: React.FC<OrdersPageProps> = ({
  onSelectBooking,
  onPayBooking,
  onExploreCatalog,
}) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeTab, setActiveTab] = useState<
    'all' | 'pending' | 'active' | 'completed' | 'cancelled'
  >('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      setIsLoading(true);
      try {
        const data = await api.getBookings();
        setBookings(data);
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrders();
  }, []);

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
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F59E0B]/10 border border-[#F59E0B]/30 text-xs font-bold text-[#F59E0B]">
            <Clock className="w-3.5 h-3.5" />
            <span>Menunggu Pembayaran</span>
          </span>
        );
      case 'pending_verification':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-xs font-bold text-blue-400">
            <Clock className="w-3.5 h-3.5" />
            <span>Verifikasi Pembayaran</span>
          </span>
        );
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-xs font-bold text-emerald-400">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Booking Dikonfirmasi</span>
          </span>
        );
      case 'ongoing':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-xs font-bold text-emerald-400">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Sewa Berjalan</span>
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-500/10 border border-gray-500/30 text-xs font-bold text-gray-300">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Selesai & Dikembalikan</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/30 text-xs font-bold text-red-400">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Dibatalkan</span>
          </span>
        );
      default:
        return null;
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'pending')
      return b.status === 'pending_payment' || b.status === 'pending_verification';
    if (activeTab === 'active') return b.status === 'confirmed' || b.status === 'ongoing';
    if (activeTab === 'completed') return b.status === 'completed';
    if (activeTab === 'cancelled') return b.status === 'cancelled';
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-[#68899C]/30">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F6F5EE] tracking-tight">
            Pesanan & Riwayat Sewa
          </h1>
          <p className="text-xs sm:text-sm text-[#CED9D8] mt-1">
            Pantau status verifikasi dokumen, pembayaran, alokasi nomor unit, dan jadwal serah
            terima kamera Anda.
          </p>
        </div>

        <button
          onClick={onExploreCatalog}
          className="px-4 py-2.5 rounded-xl bg-[#093552] hover:bg-[#093552]/80 border border-[#68899C]/40 text-[#F6F5EE] text-xs sm:text-sm font-semibold transition-colors"
        >
          Sewa Gear Baru
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {[
          { id: 'all', label: 'Semua Pesanan' },
          { id: 'pending', label: 'Menunggu Bayar & Verifikasi' },
          { id: 'active', label: 'Aktif / Berjalan' },
          { id: 'completed', label: 'Selesai' },
          { id: 'cancelled', label: 'Dibatalkan' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'bg-[#D90B1A] text-[#F6F5EE] shadow-md shadow-[#D90B1A]/20'
                : 'bg-[#093552] text-[#CED9D8] hover:text-[#F6F5EE] border border-[#68899C]/35'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Orders List */}
      {isLoading ? (
        <div className="py-20 text-center text-sm text-[#CED9D8]">Memuat riwayat pesanan...</div>
      ) : filteredBookings.length === 0 ? (
        <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#061D33] border border-[#68899C]/40 flex items-center justify-center mx-auto text-[#CED9D8]">
            <Calendar className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-[#F6F5EE]">Tidak ada pesanan di kategori ini</h3>
          <p className="text-xs text-[#CED9D8] max-w-sm mx-auto">
            Anda belum memiliki riwayat rental pada filter yang dipilih. Silakan cari kamera atau
            lensa di katalog gear.
          </p>
          <button
            onClick={onExploreCatalog}
            className="px-5 py-2.5 rounded-xl bg-[#D90B1A] hover:bg-[#8F101B] text-[#F6F5EE] text-xs font-bold transition-colors"
          >
            Buka Katalog Gear
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredBookings.map((order) => (
            <div
              key={order.id}
              className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-5 sm:p-6 space-y-5 transition-all hover:border-[#CED9D8]/60"
            >
              {/* Order Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#68899C]/25">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono-tabular font-extrabold text-[#F6F5EE] text-base">
                    {order.booking_code}
                  </span>
                  <span className="text-xs text-[#68899C]">|</span>
                  <span className="text-xs text-[#CED9D8]">
                    Dibuat pada{' '}
                    {new Date(order.created_at).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs text-[#CED9D8]">
                    {order.fulfillment_method === 'pickup' ? (
                      <span className="inline-flex items-center gap-1 bg-[#061D33] px-2 py-0.5 rounded border border-[#68899C]/35">
                        <Building className="w-3 h-3 text-[#68899C]" /> Counter Toko
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 bg-[#061D33] px-2 py-0.5 rounded border border-[#68899C]/35">
                        <Truck className="w-3 h-3 text-[#68899C]" /> Kurir Rental
                      </span>
                    )}
                  </div>
                </div>

                <div>{getStatusBadge(order.status)}</div>
              </div>

              {/* Items List */}
              <div className="space-y-3">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-[#F6F5EE] text-sm truncate">
                        {item.camera_name_snapshot}
                      </div>
                      <div className="text-xs text-[#CED9D8] flex items-center gap-2 mt-1">
                        <Calendar className="w-3.5 h-3.5 text-[#68899C]" />
                        <span>
                          {item.start_date} s/d {item.end_date} ({item.total_days} hari)
                        </span>
                        <span className="text-[#68899C]">•</span>
                        <span>{item.quantity} unit</span>
                      </div>

                      {/* Display assigned physical unit code if present */}
                      {item.item_units && item.item_units.length > 0 && (
                        <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#061D33] border border-[#68899C]/35 text-[11px] font-mono-tabular text-[#10B981]">
                          <CheckCircle className="w-3 h-3 text-[#10B981]" />
                          <span>Unit Fisik: {item.item_units[0].unit_code_snapshot}</span>
                        </div>
                      )}
                    </div>

                    <div className="text-right">
                      <div className="font-mono-tabular text-sm font-bold text-[#F6F5EE]">
                        {formatRupiah(item.subtotal)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Footer & Actions */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4 border-t border-[#68899C]/25">
                <div>
                  <div className="text-[11px] text-[#CED9D8]">Total Tagihan</div>
                  <div className="font-mono-tabular text-base font-extrabold text-[#F6F5EE]">
                    {formatRupiah(order.total_amount)}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                  {order.status === 'pending_payment' && (
                    <button
                      onClick={() => onPayBooking(order)}
                      className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-[#D90B1A] hover:bg-[#8F101B] text-[#F6F5EE] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-md shadow-[#D90B1A]/20"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Bayar / Unggah Bukti</span>
                    </button>
                  )}

                  <button
                    onClick={() => onSelectBooking(order.id)}
                    className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-[#061D33] hover:bg-[#061D33]/80 border border-[#68899C]/40 text-[#F6F5EE] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Lacak & Detail</span>
                  </button>

                  <a
                    href="https://wa.me/6280000000000"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl bg-[#061D33] hover:bg-[#061D33]/80 border border-[#68899C]/40 text-[#10B981] transition-colors"
                    title="Bantuan WhatsApp CS"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
