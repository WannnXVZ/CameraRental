import React, { useState } from 'react';
import { X, Check, AlertCircle, ZoomIn, CreditCard } from 'lucide-react';
import type { Booking } from '../types';

interface PaymentVerificationModalProps {
  booking: Booking;
  isOpen: boolean;
  onClose: () => void;
  onVerify: (approve: boolean, reason?: string) => Promise<void>;
}

export const PaymentVerificationModal: React.FC<PaymentVerificationModalProps> = ({
  booking,
  isOpen,
  onClose,
  onVerify,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('Nominal transfer tidak sesuai tagihan');
  const [isZoomed, setIsZoomed] = useState(false);

  if (!isOpen) return null;

  const proof = booking.payment_proof;
  const isAmountMatching = proof ? proof.transfer_amount === booking.total_amount : false;

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const handleApprove = async () => {
    setIsSubmitting(true);
    try {
      await onVerify(true);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onVerify(false, rejectionReason);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#093552] rounded-2xl border border-[#68899C]/40 w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#68899C]/35 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-[#F6F5EE] flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#D90B1A]" />
              <span>Verifikasi Bukti Transfer & Pembayaran</span>
            </h2>
            <div className="text-[11px] text-[#CED9D8]">
              Booking:{' '}
              <span className="font-mono-tabular text-[#F6F5EE] font-bold">
                {booking.booking_code}
              </span>{' '}
              &bull; {booking.customer_name}
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-[#CED9D8] hover:text-[#F6F5EE]">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Proof Lightbox */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#CED9D8]">
              <span>Tangkapan Layar Bukti Transfer:</span>
              <button
                type="button"
                onClick={() => setIsZoomed(!isZoomed)}
                className="text-[#F6F5EE] hover:underline flex items-center gap-1"
              >
                <ZoomIn className="w-3.5 h-3.5" />
                <span>{isZoomed ? 'Perkecil Tampilan' : 'Perbesar Gambar'}</span>
              </button>
            </div>

            <div
              className={`rounded-xl border border-[#68899C]/35 overflow-hidden bg-[#061D33] flex items-center justify-center transition-all ${
                isZoomed ? 'h-96' : 'h-52'
              }`}
            >
              <img
                src={
                  proof?.proof_file_url ||
                  'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80'
                }
                alt="Struk transfer pembayaran"
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          {/* Amount Matching & Verification Summary */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[#061D33] border border-[#68899C]/35 space-y-1">
              <div className="text-[#CED9D8]">Nominal Tagihan Invoice:</div>
              <div className="font-mono-tabular text-base font-extrabold text-[#F6F5EE]">
                {formatRupiah(booking.total_amount)}
              </div>
            </div>

            <div
              className={`p-3.5 rounded-xl border space-y-1 ${
                isAmountMatching
                  ? 'bg-[#10B981]/10 border-[#10B981]/30 text-[#10B981]'
                  : 'bg-[#DC2626]/10 border-[#DC2626]/30 text-[#EF4444]'
              }`}
            >
              <div className="text-xs">Nominal Ditransfer:</div>
              <div className="font-mono-tabular text-base font-extrabold">
                {proof ? formatRupiah(proof.transfer_amount) : 'Rp 0'}
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#061D33] border border-[#68899C]/35 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-[#CED9D8]">Nama Pengirim:</span>
              <span className="font-semibold text-[#F6F5EE]">
                {proof?.sender_name || booking.customer_name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#CED9D8]">Bank Pengirim:</span>
              <span className="font-semibold text-[#F6F5EE]">{proof?.sender_bank || 'BCA'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#CED9D8]">Tanggal Transfer:</span>
              <span className="font-semibold text-[#F6F5EE]">
                {proof?.transfer_date || new Date().toISOString().slice(0, 10)}
              </span>
            </div>
          </div>

          {/* Rejection Form Mode */}
          {rejectMode && (
            <form
              onSubmit={handleReject}
              className="p-4 rounded-xl bg-[#DC2626]/10 border border-[#DC2626]/30 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-[#EF4444]">
                <AlertCircle className="w-4 h-4" />
                <span>Form Penolakan Bukti Pembayaran</span>
              </div>
              <div>
                <label className="block text-[11px] text-[#CED9D8] mb-1">Pilih Alasan Wajib:</label>
                <select
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-xs"
                >
                  <option value="Nominal transfer tidak sesuai tagihan">
                    Nominal transfer tidak sesuai tagihan
                  </option>
                  <option value="Struk mutasi buram / tidak terbaca">
                    Struk mutasi buram / tidak terbaca
                  </option>
                  <option value="Mutasi dana belum masuk rekening bank rental">
                    Mutasi dana belum masuk rekening bank rental
                  </option>
                  <option value="Bukti terindikasi duplikasi / rekayasa digital">
                    Bukti terindikasi duplikasi / rekayasa digital
                  </option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setRejectMode(false)}
                  className="px-3 py-1.5 rounded-lg bg-[#061D33] border border-[#68899C]/35 text-xs font-semibold text-[#F6F5EE]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-1.5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-xs font-bold text-white"
                >
                  {isSubmitting ? 'Memproses...' : 'Konfirmasi Tolak Pembayaran'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Modal Footer Actions */}
        {!rejectMode && (
          <div className="px-6 py-4 border-t border-[#68899C]/35 flex items-center justify-between gap-3 bg-[#061D33]">
            <button
              type="button"
              onClick={() => setRejectMode(true)}
              className="px-4 py-2 rounded-xl bg-[#093552] hover:bg-[#093552]/80 border border-[#DC2626]/30 text-xs font-semibold text-[#EF4444] transition-colors"
            >
              Tolak Bukti
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-[#093552] border border-[#68899C]/35 text-xs font-semibold text-[#CED9D8] transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleApprove}
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-xs font-bold text-white flex items-center gap-1.5 transition-colors shadow-md shadow-[#10B981]/20"
              >
                <Check className="w-4 h-4" />
                <span>{isSubmitting ? 'Menyetujui...' : 'Setujui & Konfirmasi Booking'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
