import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  Building,
  Truck,
  Printer,
  Star,
  MessageCircle,
  ShieldCheck,
  X,
  Send,
} from 'lucide-react';
import type { Booking } from '../types';
import { api } from '../lib/api';

interface OrderDetailPageProps {
  booking: Booking;
  onBack: () => void;
  onPayNow: (booking: Booking) => void;
}

export const OrderDetailPage: React.FC<OrderDetailPageProps> = ({
  booking: initialBooking,
  onBack,
  onPayNow,
}) => {
  const [booking, setBooking] = useState<Booking>(initialBooking);

  // Review modal state
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedCameraId, setSelectedCameraId] = useState('');
  const [selectedCameraName, setSelectedCameraName] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Print invoice modal state
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);

  // Cancel booking state
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('Perubahan jadwal syuting');
  const [isCancelling, setIsCancelling] = useState(false);

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  // Stepper calculations
  const steps = [
    { id: 'created', label: 'Booking Dibuat', desc: 'Stok dialokasikan' },
    { id: 'verification', label: 'Verifikasi Pembayaran', desc: 'Pengecekan KTP & dana' },
    { id: 'ready', label: 'Siap Serah Terima', desc: 'Pengecekan kelengkapan' },
    { id: 'ongoing', label: 'Sewa Berjalan', desc: 'Unit sedang digunakan' },
    { id: 'completed', label: 'Selesai & Diperiksa', desc: 'Kondisi fisik verified' },
  ];

  const getActiveStepIndex = () => {
    if (booking.status === 'cancelled') return -1;
    if (booking.status === 'pending_payment') return 0;
    if (booking.status === 'pending_verification') return 1;
    if (booking.status === 'confirmed') return 2;
    if (booking.status === 'ongoing') return 3;
    if (booking.status === 'completed') return 4;
    return 0;
  };

  const activeStepIdx = getActiveStepIndex();

  const handleOpenReview = (cameraId: string, name: string) => {
    setSelectedCameraId(cameraId);
    setSelectedCameraName(name);
    setReviewComment('');
    setRating(5);
    setReviewSubmitted(false);
    setReviewModalOpen(true);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.submitReview(selectedCameraId, {
      rating,
      comment: reviewComment,
      user_name: booking.customer_name,
    });
    setReviewSubmitted(true);
    setTimeout(() => {
      setReviewModalOpen(false);
    }, 1500);
  };

  const handleCancelBooking = async () => {
    setIsCancelling(true);
    try {
      const ok = await api.cancelBooking(booking.id, cancelReason);
      if (ok) {
        setBooking({ ...booking, status: 'cancelled' });
        setCancelModalOpen(false);
      }
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Back button & Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-[#68899C]/30">
        <div>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#CED9D8] hover:text-[#F6F5EE] transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Riwayat Pesanan</span>
          </button>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F6F5EE] tracking-tight">
              Detail Booking:{' '}
              <span className="font-mono-tabular text-[#CED9D8]">{booking.booking_code}</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setInvoiceModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-[#093552] hover:bg-[#093552]/80 border border-[#68899C]/40 text-[#F6F5EE] text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors"
          >
            <Printer className="w-4 h-4 text-[#CED9D8]" />
            <span>Cetak Invoice</span>
          </button>

          <a
            href={`https://wa.me/6280000000000?text=Halo%20Admin%20CameraRental,%20saya%20ingin%20tanya%20mengenai%20booking%20${booking.booking_code}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-[#10B981]/15 hover:bg-[#10B981]/25 border border-[#10B981]/30 text-[#10B981] text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>CS WhatsApp</span>
          </a>
        </div>
      </div>

      {/* 5-Stage Stepper */}
      {booking.status === 'cancelled' ? (
        <div className="p-4 rounded-2xl bg-[#DC2626]/10 border border-[#DC2626]/30 text-[#EF4444] text-xs sm:text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>
            Pesanan ini telah dibatalkan. Unit gear yang sebelumnya dikunci telah dilepaskan kembali
            ke katalog.
          </span>
        </div>
      ) : (
        <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-6">
          <h2 className="text-xs font-bold text-[#CED9D8] uppercase tracking-wider mb-6">
            Status Progres Sewa
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 relative">
            {steps.map((step, idx) => {
              const isPast = idx < activeStepIdx;
              const isCurrent = idx === activeStepIdx;
              return (
                <div key={step.id} className="relative flex flex-col items-center text-center">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all mb-2 ${
                      isPast
                        ? 'bg-[#10B981] text-white shadow-md shadow-[#10B981]/20'
                        : isCurrent
                          ? 'bg-[#D90B1A] text-[#F6F5EE] ring-4 ring-[#D90B1A]/20 shadow-md shadow-[#D90B1A]/30'
                          : 'bg-[#061D33] text-[#CED9D8]/70 border border-[#68899C]/35'
                    }`}
                  >
                    {isPast ? <CheckCircle className="w-5 h-5" /> : idx + 1}
                  </div>
                  <div
                    className={`text-xs font-bold ${isCurrent ? 'text-[#F6F5EE]' : isPast ? 'text-[#CED9D8]' : 'text-[#CED9D8]/60'}`}
                  >
                    {step.label}
                  </div>
                  <div className="text-[11px] text-[#CED9D8]/85 mt-0.5">{step.desc}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Grid: Gear Units & Fulfillment */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Allocated Units & Item Details (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-6 space-y-5">
            <h2 className="text-base font-bold text-[#F6F5EE] pb-3 border-b border-[#68899C]/25">
              Gear Disewa & Alokasi Unit Fisik
            </h2>

            <div className="space-y-6">
              {booking.items.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-[#061D33] border border-[#68899C]/35 space-y-4"
                >
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h3 className="font-bold text-[#F6F5EE] text-sm">{item.camera_name_snapshot}</h3>
                      <div className="text-xs text-[#CED9D8] flex items-center gap-2 mt-1">
                        <Calendar className="w-3.5 h-3.5 text-[#68899C]" />
                        <span>
                          {item.start_date} s/d {item.end_date} ({item.total_days} hari)
                        </span>
                        <span>•</span>
                        <span>{item.quantity} unit</span>
                      </div>
                    </div>
                    <div className="font-mono-tabular font-bold text-sm text-[#F6F5EE]">
                      {formatRupiah(item.subtotal)}
                    </div>
                  </div>

                  {/* Physical Unit Identification */}
                  {item.item_units && item.item_units.length > 0 ? (
                    <div className="p-3.5 rounded-lg bg-[#093552]/70 border border-[#68899C]/30 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-[#CED9D8]">
                          Nomor Serial Fisik Unit:
                        </span>
                        <span className="text-xs font-mono-tabular font-bold text-[#10B981] bg-[#10B981]/10 px-2 py-0.5 rounded">
                          {item.item_units[0].unit_code_snapshot}
                        </span>
                      </div>
                      {item.item_units[0].handover_condition_notes && (
                        <div className="text-[11px] text-[#CED9D8] bg-[#061D33] p-2.5 rounded border border-[#68899C]/25">
                          <span className="font-semibold text-[#F6F5EE]">Catatan Serah Terima: </span>
                          {item.item_units[0].handover_condition_notes}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-xs text-[#CED9D8] bg-[#093552]/60 p-3 rounded-lg border border-[#68899C]/30 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#68899C]" />
                      <span>
                        Nomor unit fisik akan dialokasikan oleh tim QC toko sesaat sebelum serah
                        terima.
                      </span>
                    </div>
                  )}

                  {/* Review Button for Completed Orders */}
                  {booking.status === 'completed' && (
                    <button
                      onClick={() => handleOpenReview(item.camera_id, item.camera_name_snapshot)}
                      className="px-3 py-1.5 rounded-lg bg-[#093552] hover:bg-[#093552]/80 border border-[#68899C]/40 text-xs font-semibold text-[#F6F5EE] flex items-center gap-1.5 transition-colors"
                    >
                      <Star className="w-3.5 h-3.5 text-[#F59E0B]" />
                      <span>Tulis Ulasan & Rating Gear Ini</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Fulfillment Details */}
          <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-6 space-y-4">
            <h2 className="text-base font-bold text-[#F6F5EE] pb-3 border-b border-[#68899C]/25 flex items-center gap-2">
              {booking.fulfillment_method === 'pickup' ? (
                <>
                  <Building className="w-4 h-4 text-[#68899C]" />
                  <span>Ambil Sendiri di Counter Toko</span>
                </>
              ) : (
                <>
                  <Truck className="w-4 h-4 text-[#68899C]" />
                  <span>Pengiriman Kurir Rental ke Lokasi</span>
                </>
              )}
            </h2>

            {booking.fulfillment_method === 'pickup' ? (
              <div className="text-xs text-[#CED9D8] space-y-1.5 leading-relaxed">
                <div className="font-bold text-[#F6F5EE] text-sm">
                  Store Counter Camera Rental Jakarta
                </div>
                <div>Jl. Contoh Alamat No. 123, Kota Anda 00000 (Data Dummy)</div>
                <div className="text-[#CED9D8]/85">
                  Jam Operasional Serah Terima: 08:00 - 21:00 WIB Setiap Hari
                </div>
                <div className="text-[#CED9D8]/85">Harap membawa KTP fisik asli saat pengambilan.</div>
              </div>
            ) : (
              <div className="text-xs text-[#CED9D8] space-y-1.5 leading-relaxed">
                <div className="font-bold text-[#F6F5EE] text-sm">
                  {booking.delivery_address_snapshot?.label || 'Alamat Pengiriman'}
                </div>
                <div>{booking.delivery_address_snapshot?.full_address}</div>
                <div>Kota: {booking.delivery_address_snapshot?.city}</div>
                <div className="text-[#CED9D8]/85">
                  Penerima: {booking.customer_name} ({booking.customer_phone})
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Financial Summary & Actions (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-6 space-y-5">
            <h2 className="text-base font-bold text-[#F6F5EE] pb-3 border-b border-[#68899C]/25">
              Rincian Pembayaran
            </h2>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-[#CED9D8]">
                <span>Subtotal Sewa</span>
                <span className="font-mono-tabular text-[#F6F5EE]">
                  {formatRupiah(booking.rental_subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#CED9D8]">
                <span>Biaya Pengantaran Kurir</span>
                <span className="font-mono-tabular text-[#F6F5EE]">
                  {booking.delivery_fee > 0 ? formatRupiah(booking.delivery_fee) : 'Rp 0 (Pickup)'}
                </span>
              </div>
              <div className="flex justify-between text-[#CED9D8]">
                <span>Status Pembayaran</span>
                <span className="font-bold text-[#10B981]">
                  {booking.payment?.status === 'verified'
                    ? 'Lunas Terverifikasi'
                    : booking.payment?.status === 'submitted'
                      ? 'Menunggu Review Admin'
                      : 'Belum Dibayar'}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#F6F5EE] pt-3 border-t border-[#68899C]/25">
                <span>Total Akhir</span>
                <span className="font-mono-tabular text-[#F6F5EE] text-base">
                  {formatRupiah(booking.total_amount)}
                </span>
              </div>
            </div>

            {/* If pending payment, show CTA */}
            {booking.status === 'pending_payment' && (
              <div className="space-y-3 pt-3">
                <button
                  onClick={() => onPayNow(booking)}
                  className="w-full py-3 px-4 rounded-xl bg-[#D90B1A] hover:bg-[#8F101B] text-[#F6F5EE] font-bold text-xs sm:text-sm transition-colors shadow-lg shadow-[#D90B1A]/20"
                >
                  Bayar Sekarang & Unggah Struk
                </button>

                <button
                  onClick={() => setCancelModalOpen(true)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#061D33] hover:bg-[#061D33]/80 border border-[#68899C]/40 text-xs font-semibold text-[#EF4444] transition-colors"
                >
                  Batalkan Pesanan Ini
                </button>
              </div>
            )}
          </div>

          {/* Guarantee Policy Badge */}
          <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#F6F5EE]">
              <ShieldCheck className="w-4 h-4 text-[#10B981]" />
              <span>Garansi Kualitas Sensor & Kelengkapan</span>
            </div>
            <p className="text-[11px] text-[#CED9D8] leading-relaxed">
              Seluruh unit kamera dan lensa yang diserahterimakan telah melewati tes shutter count,
              pembersihan sensor steril, dan verifikasi kelengkapan baterai.
            </p>
          </div>
        </div>
      </div>

      {/* Modal: Write Review */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#093552] rounded-2xl border border-[#68899C]/40 w-full max-w-md p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#68899C]/30">
              <h3 className="font-bold text-[#F6F5EE] text-base">Ulas Gear: {selectedCameraName}</h3>
              <button
                onClick={() => setReviewModalOpen(false)}
                className="text-[#CED9D8] hover:text-[#F6F5EE]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {reviewSubmitted ? (
              <div className="p-6 text-center space-y-2">
                <CheckCircle className="w-10 h-10 text-[#10B981] mx-auto" />
                <div className="font-bold text-[#F6F5EE] text-sm">Terima Kasih Atas Ulasan Anda!</div>
                <div className="text-xs text-[#CED9D8]">
                  Ulasan Anda membantu penyewa lain memilih gear yang tepat.
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div>
                  <label className="block text-xs text-[#CED9D8] mb-2 font-semibold">
                    Pilih Rating Bintang
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-1 hover:scale-110 transition-transform"
                      >
                        <Star
                          className={`w-7 h-7 ${
                            star <= rating ? 'text-[#F59E0B] fill-[#F59E0B]' : 'text-[#68899C]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#CED9D8] mb-1.5 font-semibold">
                    Komentar / Pengalaman Menggunakan Unit
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="w-full p-3 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-xs sm:text-sm focus:border-[#D90B1A] focus:outline-none resize-none"
                    placeholder="Ceritakan performa kamera, kebersihan sensor, atau ketahanan baterai saat syuting..."
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-[#D90B1A] hover:bg-[#8F101B] text-[#F6F5EE] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span>Kirim Ulasan</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal: Printable Invoice */}
      {invoiceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="bg-white text-gray-900 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-8 space-y-6">
            <div className="flex items-start justify-between pb-6 border-b border-gray-200">
              <div>
                <div className="font-extrabold text-xl tracking-tight text-gray-900">
                  PT CAMERA RENTAL INDONESIA
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  Jl. Contoh Alamat No. 123, Kota Anda 00000 (Data Dummy)
                  <br />
                  NPWP: 00.000.000.0-000.000 | Telp: (021) 0000-0000
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono text-sm font-bold text-[#8F101B]">INVOICE RESMI</div>
                <div className="font-mono text-xs text-gray-600 mt-0.5">{booking.booking_code}</div>
                <div className="text-[11px] text-gray-400 mt-1">
                  Tgl: {new Date(booking.created_at).toLocaleDateString('id-ID')}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <div className="font-semibold text-gray-500">Ditagihkan Kepada:</div>
                <div className="font-bold text-gray-900 mt-0.5">{booking.customer_name}</div>
                <div className="text-gray-600">{booking.customer_phone}</div>
                <div className="text-gray-600">{booking.customer_email}</div>
              </div>
              <div>
                <div className="font-semibold text-gray-500">Metode Serah Terima:</div>
                <div className="font-bold text-gray-900 mt-0.5">
                  {booking.fulfillment_method === 'pickup'
                    ? 'Ambil di Counter Toko'
                    : 'Pengiriman Kurir Rental'}
                </div>
                <div className="text-gray-600">
                  Status Pembayaran: <span className="font-semibold text-emerald-600">LUNAS</span>
                </div>
              </div>
            </div>

            {/* Table */}
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="py-2">Item Gear</th>
                  <th className="py-2 text-center">Durasi</th>
                  <th className="py-2 text-center">Qty</th>
                  <th className="py-2 text-right">Tarif / Hari</th>
                  <th className="py-2 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {booking.items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2.5 font-medium text-gray-900">
                      {item.camera_name_snapshot}
                    </td>
                    <td className="py-2.5 text-center font-mono">{item.total_days} hari</td>
                    <td className="py-2.5 text-center font-mono">{item.quantity}</td>
                    <td className="py-2.5 text-right font-mono">
                      {formatRupiah(item.daily_price_snapshot)}
                    </td>
                    <td className="py-2.5 text-right font-mono font-bold text-gray-900">
                      {formatRupiah(item.subtotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Calculations */}
            <div className="space-y-1.5 pt-4 border-t border-gray-200 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal Rental</span>
                <span className="font-mono">{formatRupiah(booking.rental_subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Ongkos Kirim Kurir</span>
                <span className="font-mono">{formatRupiah(booking.delivery_fee)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-gray-900 pt-2 border-t border-gray-200">
                <span>Total Tagihan (Termasuk PPN)</span>
                <span className="font-mono text-[#8F101B]">
                  {formatRupiah(booking.total_amount)}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
              <button
                onClick={() => setInvoiceModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold"
              >
                Tutup
              </button>
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-lg bg-[#061D33] hover:bg-[#093552] text-[#F6F5EE] text-xs font-semibold flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Lembar Dokumen</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Cancel Confirmation */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#093552] rounded-2xl border border-[#68899C]/40 w-full max-w-md p-6 space-y-4">
            <h3 className="font-bold text-[#F6F5EE] text-base">Batalkan Booking Gear?</h3>
            <p className="text-xs text-[#CED9D8]">
              Unit gear yang sedang dikunci untuk jadwal Anda akan langsung dilepaskan kembali ke
              katalog publik.
            </p>
            <div>
              <label className="block text-xs font-semibold text-[#CED9D8] mb-1.5">
                Alasan Pembatalan
              </label>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-xs"
              >
                <option value="Perubahan jadwal syuting">Perubahan jadwal syuting</option>
                <option value="Ingin mengganti unit kamera lain">
                  Ingin mengganti unit kamera lain
                </option>
                <option value="Kendala anggaran produksi">Kendala anggaran produksi</option>
                <option value="Lainnya">Alasan lainnya</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setCancelModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-xs font-semibold text-[#F6F5EE]"
              >
                Kembali
              </button>
              <button
                onClick={handleCancelBooking}
                disabled={isCancelling}
                className="px-4 py-2 rounded-xl bg-[#D90B1A] hover:bg-[#8F101B] text-xs font-bold text-[#F6F5EE]"
              >
                {isCancelling ? 'Membatalkan...' : 'Ya, Batalkan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
