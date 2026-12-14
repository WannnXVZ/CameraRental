import React, { useState } from 'react';
import {
  Calendar,
  ShieldCheck,
  Star,
  CheckCircle,
  Truck,
  Building,
  ArrowLeft,
  ShoppingBag,
} from 'lucide-react';
import type { Camera } from '../types';
import { useCart } from '../context/CartContext';

interface CameraDetailPageProps {
  camera: Camera;
  onBack: () => void;
  onProceedToCheckout: () => void;
  onRequireAuth: (action: () => void) => void;
}

export const CameraDetailPage: React.FC<CameraDetailPageProps> = ({
  camera,
  onBack,
  onProceedToCheckout,
  onRequireAuth,
}) => {
  const { addItem } = useCart();

  // Selected photo
  const images =
    camera.images && camera.images.length > 0
      ? camera.images
      : [
          {
            image_url:
              camera.primary_image?.image_url ||
              'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
            is_primary: true,
          },
        ];

  const [activeImage, setActiveImage] = useState(images[0].image_url);

  // Default dates: tomorrow to +2 days
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter = new Date(tomorrow);
  dayAfter.setDate(dayAfter.getDate() + 2);

  const [startDate, setStartDate] = useState(tomorrow.toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(dayAfter.toISOString().slice(0, 10));
  const [quantity, setQuantity] = useState(1);

  // Calculate rental duration in days inclusive
  const calculateDays = (start: string, end: string): number => {
    const s = new Date(start);
    const e = new Date(end);
    const diff = Math.ceil((e.getTime() - s.getTime()) / (1000 * 3600 * 24)) + 1;
    return diff > 0 ? diff : 1;
  };

  const totalDays = calculateDays(startDate, endDate);
  const totalSubtotal = camera.daily_price * totalDays * quantity;

  const handleAddToCart = () => {
    onRequireAuth(() => {
      addItem(camera, startDate, endDate, quantity);
    });
  };

  const handleRentNow = () => {
    onRequireAuth(() => {
      addItem(camera, startDate, endDate, quantity);
      onProceedToCheckout();
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Back button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#CED9D8] hover:text-[#F6F5EE] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Katalog</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Side: Images & Tech Specs */}
        <div className="lg:col-span-7 space-y-10">
          {/* Main Photo Gallery */}
          <div className="space-y-4">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#093552] border border-[#68899C]/35 relative">
              <img
                src={activeImage}
                alt={camera.name}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute top-4 left-4 px-3 py-1 rounded bg-[#061D33]/85 backdrop-blur-md border border-[#68899C]/40 text-[#F6F5EE] text-xs font-bold uppercase tracking-wider">
                {camera.brand}
              </div>
            </div>

            {/* Thumbnail selector if multiple images */}
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(img.image_url)}
                    className={`w-20 h-16 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                      activeImage === img.image_url
                        ? 'border-[#D90B1A] opacity-100'
                        : 'border-[#68899C]/35 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img.image_url}
                      alt={`Preview ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <div className="space-y-3 border-t border-[#68899C]/30 pt-6">
            <h2 className="text-xl font-bold text-[#F6F5EE]">Deskripsi & Performa Alat</h2>
            <p className="text-sm text-[#CED9D8] leading-relaxed">
              {camera.description ||
                'Kamera berkualitas profesional yang dirawat secara berkala oleh teknisi berlisensi.'}
            </p>
          </div>

          {/* Kit Contents Box (Kelengkapan Sewa) */}
          <div className="p-5 rounded-2xl bg-[#093552] border border-[#68899C]/35 space-y-3">
            <div className="flex items-center gap-2 text-[#F6F5EE] font-bold text-sm">
              <CheckCircle className="w-4 h-4 text-[#10B981]" />
              <span>Kelengkapan Standar Sewa (Sudah Termasuk)</span>
            </div>
            <p className="text-xs text-[#CED9D8] leading-relaxed pl-6">
              {camera.kit_contents ||
                'Bodi kamera, 2x baterai original, 1x dual charger, 1x memory card high-speed, strap bodi, dan hard case pelindung.'}
            </p>
          </div>

          {/* Technical Specifications Table */}
          {camera.specifications && camera.specifications.length > 0 && (
            <div className="space-y-4 border-t border-[#68899C]/30 pt-6">
              <h2 className="text-xl font-bold text-[#F6F5EE]">Spesifikasi Teknis</h2>
              <div className="rounded-xl border border-[#68899C]/35 overflow-hidden">
                <table className="w-full text-xs text-left">
                  <tbody>
                    {camera.specifications.map((spec, idx) => (
                      <tr key={idx} className={idx % 2 === 0 ? 'bg-[#093552]' : 'bg-[#061D33]'}>
                        <td className="py-3 px-4 font-semibold text-[#CED9D8] w-1/3 border-b border-[#68899C]/25">
                          {spec.spec_name}
                        </td>
                        <td className="py-3 px-4 text-[#F6F5EE] font-mono-tabular border-b border-[#68899C]/25">
                          {spec.spec_value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* User Reviews */}
          <div className="space-y-4 border-t border-[#68899C]/30 pt-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#F6F5EE]">Ulasan Penyewa Terverifikasi</h2>
              <div className="flex items-center gap-1.5 text-sm font-bold text-[#F59E0B]">
                <Star className="w-4 h-4 fill-current" />
                <span>{camera.average_rating || 5.0} / 5.0</span>
              </div>
            </div>

            <div className="space-y-3">
              {(camera.reviews || []).map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-xl bg-[#093552] border border-[#68899C]/35 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#F6F5EE] text-xs">
                      {rev.user?.name || 'Penyewa Terverifikasi'}
                    </span>
                    <span className="text-[11px] text-[#CED9D8]/80">{rev.created_at}</span>
                  </div>
                  <div className="flex text-[#F59E0B]">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-current" />
                    ))}
                  </div>
                  <p className="text-xs text-[#CED9D8] leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Sticky Booking Calculator Box */}
        <div className="lg:col-span-5 sticky top-28 space-y-6">
          <div className="rounded-2xl bg-[#093552] border border-[#68899C]/40 p-6 shadow-2xl space-y-6">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#CED9D8]">
                {camera.brand}
              </div>
              <h1 className="text-2xl font-extrabold text-[#F6F5EE] mt-1">{camera.name}</h1>

              <div className="mt-4 pt-4 border-t border-[#68899C]/30 flex items-baseline justify-between">
                <div>
                  <div className="text-[11px] text-[#CED9D8]">Harga Sewa Harian</div>
                  <div className="text-2xl font-extrabold text-[#F6F5EE] font-mono-tabular">
                    Rp {camera.daily_price.toLocaleString('id-ID')}
                    <span className="text-xs text-[#CED9D8] font-normal"> /hari</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="px-2.5 py-1 rounded-full bg-[#10B981]/20 border border-[#10B981]/50 text-[#10B981] text-xs font-semibold">
                    Unit Siap Sewa
                  </span>
                </div>
              </div>
            </div>

            {/* Date Range Selector */}
            <div className="space-y-4 pt-4 border-t border-[#68899C]/30">
              <div className="text-xs font-bold text-[#F6F5EE] uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#68899C]" />
                <span>Pilih Jadwal Sewa</span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[#CED9D8] font-semibold mb-1">Mulai Sewa</label>
                  <input
                    type="date"
                    min={new Date().toISOString().slice(0, 10)}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 bg-[#061D33] border border-[#68899C]/40 rounded-xl text-[#F6F5EE] font-mono-tabular focus:border-[#D90B1A]"
                  />
                </div>
                <div>
                  <label className="block text-[#CED9D8] font-semibold mb-1">Selesai Sewa</label>
                  <input
                    type="date"
                    min={startDate}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 bg-[#061D33] border border-[#68899C]/40 rounded-xl text-[#F6F5EE] font-mono-tabular focus:border-[#D90B1A]"
                  />
                </div>
              </div>

              {/* Quantity */}
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-[#CED9D8] font-semibold">Jumlah Unit:</span>
                <div className="flex items-center gap-2 bg-[#061D33] border border-[#68899C]/40 rounded-lg p-1">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-7 h-7 rounded flex items-center justify-center text-sm font-bold text-[#CED9D8] hover:text-[#F6F5EE] hover:bg-[#093552]"
                  >
                    -
                  </button>
                  <span className="w-8 text-center text-xs font-bold font-mono-tabular text-[#F6F5EE]">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-7 h-7 rounded flex items-center justify-center text-sm font-bold text-[#CED9D8] hover:text-[#F6F5EE] hover:bg-[#093552]"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Total Calculation Snapshot */}
            <div className="p-4 rounded-xl bg-[#061D33] border border-[#68899C]/35 space-y-2 text-xs">
              <div className="flex justify-between text-[#CED9D8]">
                <span>Durasi Masa Sewa:</span>
                <span className="text-[#F6F5EE] font-bold font-mono-tabular">{totalDays} Hari</span>
              </div>
              <div className="flex justify-between text-[#CED9D8]">
                <span>
                  Biaya Sewa ({quantity} unit x {totalDays} hari):
                </span>
                <span className="text-[#F6F5EE] font-mono-tabular">
                  Rp {totalSubtotal.toLocaleString('id-ID')}
                </span>
              </div>
              <div className="pt-2 border-t border-[#68899C]/25 flex justify-between text-sm font-bold text-[#F6F5EE]">
                <span>Subtotal:</span>
                <span className="text-base text-[#F6F5EE] font-mono-tabular">
                  Rp {totalSubtotal.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {/* CTAs */}
            <div className="space-y-3 pt-2">
              <button
                onClick={handleRentNow}
                className="w-full py-3.5 rounded-xl bg-[#D90B1A] hover:bg-[#8F101B] text-[#F6F5EE] text-sm font-bold transition-all shadow-lg shadow-[#D90B1A]/25 focus-visible:ring-2 focus-visible:ring-[#F6F5EE]"
              >
                Sewa Sekarang
              </button>
              <button
                onClick={handleAddToCart}
                className="w-full py-3.5 rounded-xl bg-[#061D33] hover:bg-[#061D33]/80 border border-[#68899C]/50 text-[#F6F5EE] text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Tambah ke Keranjang</span>
              </button>
            </div>

            {/* Trust Assurances */}
            <div className="space-y-2 pt-4 border-t border-[#68899C]/30 text-[11px] text-[#CED9D8]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
                <span>Sensor Optik 100% Bersih & Lensa Terkalibrasi</span>
              </div>
              <div className="flex items-center gap-2">
                <Building className="w-4 h-4 text-[#68899C] shrink-0" />
                <span>Bisa Ambil Langsung di Counter Toko (Gratis)</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#68899C] shrink-0" />
                <span>Opsi Kirim Kurir Aman Khusus Kamera se-Jakarta</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
