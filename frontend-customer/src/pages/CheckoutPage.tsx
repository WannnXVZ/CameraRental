import React, { useState } from 'react';
import {
  Calendar,
  Building,
  Truck,
  CreditCard,
  QrCode,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Check,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import type { Booking } from '../types';
import { api } from '../lib/api';

interface CheckoutPageProps {
  onBackToCart: () => void;
  onBookingSuccess: (booking: Booking) => void;
  onExploreCatalog: () => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  onBackToCart,
  onBookingSuccess,
  onExploreCatalog,
}) => {
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();

  // Form states
  const [customerName, setCustomerName] = useState(user?.name || 'Budi Pratama');
  const [customerEmail, setCustomerEmail] = useState(user?.email || 'budi.pratama@example.com');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '080000000000');
  const [customerNik, setCustomerNik] = useState('0000000000000000');

  // Fulfillment: 'pickup' or 'delivery'
  const [fulfillmentMethod, setFulfillmentMethod] = useState<'pickup' | 'delivery'>('pickup');
  const [addressLabel, setAddressLabel] = useState('Rumah / Kantor');
  const [fullAddress, setFullAddress] = useState(
    'Jl. Contoh Alamat Pengiriman No. 10, RT 01 / RW 01'
  );
  const [city, setCity] = useState('Jakarta Selatan');

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState<'bca' | 'mandiri' | 'bni' | 'qris'>('bca');

  // Terms agreement
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const deliveryFee = fulfillmentMethod === 'delivery' ? 50000 : 0;
  const grandTotal = totalPrice + deliveryFee;

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (items.length === 0) {
      setErrorMsg('Keranjang belanja kosong. Silakan pilih unit gear terlebih dahulu.');
      return;
    }

    if (!customerName || !customerEmail || !customerPhone) {
      setErrorMsg('Mohon lengkapi seluruh data identitas penyewa.');
      return;
    }

    if (customerNik.trim().length < 16) {
      setErrorMsg('NIK KTP harus terdiri dari 16 digit angka resmi.');
      return;
    }

    if (fulfillmentMethod === 'delivery' && (!fullAddress || !city)) {
      setErrorMsg('Mohon lengkapi alamat pengiriman kurir.');
      return;
    }

    if (!termsAccepted) {
      setErrorMsg('Anda wajib menyetujui syarat & ketentuan sewa.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Map payment details
      const methodInfo = {
        bca: {
          provider_name: 'BCA Virtual Account',
          account_number: '8270 1928 3341',
          account_holder: 'PT CAMERA RENTAL INDONESIA',
        },
        mandiri: {
          provider_name: 'Mandiri Virtual Account',
          account_number: '8801 2093 1184',
          account_holder: 'PT CAMERA RENTAL INDONESIA',
        },
        bni: {
          provider_name: 'BNI Virtual Account',
          account_number: '9881 4059 8122',
          account_holder: 'PT CAMERA RENTAL INDONESIA',
        },
        qris: {
          provider_name: 'QRIS Standard Indonesia',
          account_number: 'NMID: ID1020038192019',
          account_holder: 'PT CAMERA RENTAL INDONESIA',
        },
      }[paymentMethod];

      const newBooking = await api.createBooking({
        fulfillment_method: fulfillmentMethod,
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        rental_subtotal: totalPrice,
        delivery_fee: deliveryFee,
        start_date: items[0]?.startDate,
        end_date: items[0]?.endDate,
        delivery_address_snapshot:
          fulfillmentMethod === 'delivery'
            ? {
                label: addressLabel,
                full_address: fullAddress,
                city: city,
              }
            : undefined,
        payment: {
          id: 'pay-' + Date.now(),
          status: 'waiting',
          amount_due: grandTotal,
          method_snapshot: methodInfo,
        },
        items: items.map((i) => ({
          id: 'item-' + Math.random().toString(36).substring(2, 7),
          camera_id: i.camera.id,
          camera_name_snapshot: i.camera.name,
          daily_price_snapshot: i.camera.daily_price,
          quantity: i.quantity,
          start_date: i.startDate,
          end_date: i.endDate,
          total_days: i.totalDays,
          subtotal: i.subtotal,
        })),
      });

      clearCart();
      onBookingSuccess(newBooking);
    } catch {
      setErrorMsg('Gagal memproses pesanan. Silakan coba kembali.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-[#093552] border border-[#68899C]/40 flex items-center justify-center mx-auto text-[#CED9D8]">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-[#F6F5EE]">Keranjang Sewa Kosong</h2>
        <p className="text-sm text-[#CED9D8] max-w-md mx-auto">
          Anda belum memilih kamera atau lensa untuk disewa. Silakan jelajahi katalog gear kami
          terlebih dahulu.
        </p>
        <button
          onClick={onExploreCatalog}
          className="px-6 py-3 rounded-xl bg-[#D90B1A] hover:bg-[#8F101B] text-[#F6F5EE] font-semibold text-sm transition-colors"
        >
          Buka Katalog Gear
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-6 mb-8 border-b border-[#68899C]/30">
        <div>
          <button
            onClick={onBackToCart}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#CED9D8] hover:text-[#F6F5EE] transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Keranjang</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F6F5EE] tracking-tight">
            Checkout Booking Gear
          </h1>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#093552] border border-[#68899C]/40 text-xs font-medium text-[#10B981]">
          <ShieldCheck className="w-4 h-4 text-[#10B981]" />
          <span>Transaksi Terproteksi & Unit Terverifikasi</span>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-[#DC2626]/10 border border-[#DC2626]/30 text-xs sm:text-sm text-[#EF4444] flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleCheckoutSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Form (Left 7 cols) */}
          <div className="lg:col-span-7 space-y-8">
            {/* Step 1: Identitas Penyewa */}
            <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-6 space-y-5">
              <div className="flex items-center gap-3 pb-3 border-b border-[#68899C]/25">
                <div className="w-7 h-7 rounded-full bg-[#D90B1A] text-[#F6F5EE] text-xs font-bold flex items-center justify-center">
                  1
                </div>
                <h2 className="text-lg font-bold text-[#F6F5EE]">Identitas Lengkap Penyewa</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#CED9D8] mb-1.5">
                    Nama Sesuai KTP <span className="text-[#D90B1A]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-sm focus:border-[#D90B1A] focus:outline-none"
                    placeholder="Nama lengkap"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#CED9D8] mb-1.5">
                    Nomor WhatsApp / HP <span className="text-[#D90B1A]">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-sm focus:border-[#D90B1A] focus:outline-none"
                    placeholder="0812xxxxxxx"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#CED9D8] mb-1.5">
                    Email Konfirmasi <span className="text-[#D90B1A]">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-sm focus:border-[#D90B1A] focus:outline-none"
                    placeholder="nama@email.com"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#CED9D8] mb-1.5">
                    Nomor Induk Kependudukan (NIK) <span className="text-[#D90B1A]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={16}
                    value={customerNik}
                    onChange={(e) => setCustomerNik(e.target.value.replace(/\D/g, ''))}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-sm font-mono-tabular focus:border-[#D90B1A] focus:outline-none"
                    placeholder="16 digit NIK KTP"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#061D33] border border-[#68899C]/35 text-xs text-[#CED9D8] flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                <span>
                  KTP asli wajib ditunjukkan fisik saat serah-terima unit di toko atau kepada kurir
                  rental kami.
                </span>
              </div>
            </div>

            {/* Step 2: Opsi Pengambilan / Fulfillment */}
            <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-6 space-y-5">
              <div className="flex items-center gap-3 pb-3 border-b border-[#68899C]/25">
                <div className="w-7 h-7 rounded-full bg-[#D90B1A] text-[#F6F5EE] text-xs font-bold flex items-center justify-center">
                  2
                </div>
                <h2 className="text-lg font-bold text-[#F6F5EE]">Metode Serah Terima Gear</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Store Pickup Option */}
                <div
                  onClick={() => setFulfillmentMethod('pickup')}
                  className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                    fulfillmentMethod === 'pickup'
                      ? 'bg-[#061D33] border-[#D90B1A] ring-1 ring-[#D90B1A]'
                      : 'bg-[#061D33]/60 border-[#68899C]/35 hover:border-[#CED9D8]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 font-bold text-[#F6F5EE] text-sm">
                      <Building className="w-4 h-4 text-[#CED9D8]" />
                      <span>Ambil Sendiri di Toko</span>
                    </div>
                    <span className="text-xs font-bold text-[#10B981] bg-[#10B981]/10 px-2 py-0.5 rounded">
                      Gratis
                    </span>
                  </div>
                  <p className="text-xs text-[#CED9D8] leading-relaxed">
                    Jl. Contoh Alamat No. 123, Kota Anda (Data Dummy). Buka setiap hari 08:00 - 21:00
                    WIB.
                  </p>
                </div>

                {/* Courier Delivery Option */}
                <div
                  onClick={() => setFulfillmentMethod('delivery')}
                  className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                    fulfillmentMethod === 'delivery'
                      ? 'bg-[#061D33] border-[#D90B1A] ring-1 ring-[#D90B1A]'
                      : 'bg-[#061D33]/60 border-[#68899C]/35 hover:border-[#CED9D8]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 font-bold text-[#F6F5EE] text-sm">
                      <Truck className="w-4 h-4 text-[#CED9D8]" />
                      <span>Kurir Internal Rental</span>
                    </div>
                    <span className="text-xs font-mono-tabular font-bold text-[#F6F5EE] bg-[#093552] px-2 py-0.5 rounded">
                      Rp 50.000
                    </span>
                  </div>
                  <p className="text-xs text-[#CED9D8] leading-relaxed">
                    Diantar langsung oleh kurir ber-SOP khusus gear kamera ke lokasi Anda
                    (Jabodetabek).
                  </p>
                </div>
              </div>

              {fulfillmentMethod === 'delivery' && (
                <div className="pt-2 space-y-4 animate-in fade-in duration-200">
                  <div>
                    <label className="block text-xs font-semibold text-[#CED9D8] mb-1.5">
                      Label Alamat / Nama Lokasi
                    </label>
                    <input
                      type="text"
                      value={addressLabel}
                      onChange={(e) => setAddressLabel(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-sm focus:border-[#D90B1A] focus:outline-none"
                      placeholder="Contoh: Rumah, Studio Lantai 2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#CED9D8] mb-1.5">
                      Alamat Pengiriman Lengkap <span className="text-[#D90B1A]">*</span>
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={fullAddress}
                      onChange={(e) => setFullAddress(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-sm focus:border-[#D90B1A] focus:outline-none resize-none"
                      placeholder="Nama jalan, nomor bangunan, patokan jelas"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#CED9D8] mb-1.5">
                      Kota / Kabupaten <span className="text-[#D90B1A]">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-sm focus:border-[#D90B1A] focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Step 3: Metode Pembayaran */}
            <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-6 space-y-5">
              <div className="flex items-center gap-3 pb-3 border-b border-[#68899C]/25">
                <div className="w-7 h-7 rounded-full bg-[#D90B1A] text-[#F6F5EE] text-xs font-bold flex items-center justify-center">
                  3
                </div>
                <h2 className="text-lg font-bold text-[#F6F5EE]">Pilih Pembayaran</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: 'bca',
                    name: 'BCA Virtual Account / Transfer',
                    desc: 'Verifikasi cepat 24 jam',
                    icon: CreditCard,
                  },
                  {
                    id: 'mandiri',
                    name: 'Mandiri Virtual Account',
                    desc: 'Verifikasi otomatis',
                    icon: CreditCard,
                  },
                  {
                    id: 'bni',
                    name: 'BNI Virtual Account',
                    desc: 'ATM, Mobile & Internet Banking',
                    icon: CreditCard,
                  },
                  {
                    id: 'qris',
                    name: 'QRIS Instant Payment',
                    desc: 'Scan via GoPay, BCA, Dana, OVO',
                    icon: QrCode,
                  },
                ].map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setPaymentMethod(item.id as any)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                      paymentMethod === item.id
                        ? 'bg-[#061D33] border-[#D90B1A] ring-1 ring-[#D90B1A]'
                        : 'bg-[#061D33]/60 border-[#68899C]/35 hover:border-[#CED9D8]'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#093552] flex items-center justify-center text-[#F6F5EE] shrink-0 mt-0.5">
                      <item.icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-[#F6F5EE] text-xs sm:text-sm">{item.name}</div>
                      <div className="text-[11px] text-[#CED9D8]">{item.desc}</div>
                    </div>
                    {paymentMethod === item.id && (
                      <Check className="w-4 h-4 text-[#D90B1A] shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar Summary (Right 5 cols) */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
            <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-6 space-y-6">
              <h3 className="text-base font-bold text-[#F6F5EE] pb-3 border-b border-[#68899C]/25">
                Ringkasan Pesanan ({items.length} Unit)
              </h3>

              {/* Items List */}
              <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-3 text-left">
                    <img
                      src={
                        item.camera.primary_image?.image_url ||
                        'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=200&q=80'
                      }
                      alt={item.camera.name}
                      className="w-14 h-14 rounded-lg object-cover bg-[#061D33] shrink-0 border border-[#68899C]/35"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-[#F6F5EE] truncate">{item.camera.name}</h4>
                      <div className="text-[11px] text-[#CED9D8] flex items-center gap-1.5 mt-0.5">
                        <Calendar className="w-3 h-3 text-[#68899C]" />
                        <span>
                          {item.startDate} s/d {item.endDate} ({item.totalDays} hari)
                        </span>
                      </div>
                      <div className="text-xs font-mono-tabular text-[#CED9D8] mt-1">
                        {item.quantity} unit × {formatRupiah(item.camera.daily_price)} ={' '}
                        <span className="font-bold text-[#F6F5EE]">{formatRupiah(item.subtotal)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Calculation breakdown */}
              <div className="space-y-2.5 pt-4 border-t border-[#68899C]/25 text-xs">
                <div className="flex justify-between text-[#CED9D8]">
                  <span>Subtotal Sewa Gear</span>
                  <span className="font-mono-tabular text-[#F6F5EE] font-medium">
                    {formatRupiah(totalPrice)}
                  </span>
                </div>
                <div className="flex justify-between text-[#CED9D8]">
                  <span>Ongkos Kirim Kurir</span>
                  <span className="font-mono-tabular text-[#F6F5EE] font-medium">
                    {deliveryFee > 0 ? formatRupiah(deliveryFee) : 'Gratis (Ambil di Toko)'}
                  </span>
                </div>
                <div className="flex justify-between text-[#CED9D8]">
                  <span>Deposit Jaminan Fisik</span>
                  <span className="text-[#10B981] font-medium">KTP Asli Dititipkan</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-[#F6F5EE] pt-3 border-t border-[#68899C]/25">
                  <span>Total Tagihan</span>
                  <span className="font-mono-tabular text-[#F6F5EE] text-base">
                    {formatRupiah(grandTotal)}
                  </span>
                </div>
              </div>

              {/* Terms Checkbox */}
              <label className="flex items-start gap-3 p-3 rounded-xl bg-[#061D33] border border-[#68899C]/35 cursor-pointer text-left">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-[#68899C] text-[#D90B1A] focus:ring-[#D90B1A] bg-[#093552]"
                />
                <span className="text-[11px] text-[#CED9D8] leading-snug">
                  Saya menyetujui{' '}
                  <span className="text-[#F6F5EE] underline">Syarat & Ketentuan Sewa</span>, termasuk
                  kewajiban menunjukkan KTP fisik, menjaga kebersihan sensor optik, dan biaya
                  penggantian apabila unit rusak/hilang.
                </span>
              </label>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting || !termsAccepted}
                className="w-full py-3.5 px-4 rounded-xl bg-[#D90B1A] hover:bg-[#8F101B] disabled:bg-[#68899C]/40 text-[#F6F5EE] font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-lg shadow-[#D90B1A]/20"
              >
                {isSubmitting ? (
                  <span>Memproses Pesanan...</span>
                ) : (
                  <>
                    <span>Konfirmasi & Buat Booking</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
