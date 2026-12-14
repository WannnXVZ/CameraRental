import React, { useState } from 'react';
import { X, Check, AlertCircle, FileText } from 'lucide-react';
import type { Booking } from '../types';

interface DocumentVerificationModalProps {
  booking: Booking;
  isOpen: boolean;
  onClose: () => void;
  onVerify: (approve: boolean, reason?: string) => Promise<void>;
}

export const DocumentVerificationModal: React.FC<DocumentVerificationModalProps> = ({
  booking,
  isOpen,
  onClose,
  onVerify,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectionReason, setRejectionReason] = useState(
    'Foto KTP buram dan nomor NIK tidak terbaca'
  );

  if (!isOpen) return null;

  const doc = booking.guarantee_doc;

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
      <div className="bg-[#093552] rounded-2xl border border-[#68899C]/40 w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#68899C]/35 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-[#F6F5EE] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#D90B1A]" />
              <span>Verifikasi Dokumen Jaminan Identitas</span>
            </h2>
            <div className="text-[11px] text-[#CED9D8]">
              Pelanggan: <span className="text-[#F6F5EE] font-bold">{booking.customer_name}</span>{' '}
              &bull; {booking.booking_code}
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-[#CED9D8] hover:text-[#F6F5EE]">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Doc Preview */}
          <div className="space-y-2">
            <div className="text-xs text-[#CED9D8]">Foto Dokumen Asli:</div>
            <div className="h-52 rounded-xl border border-[#68899C]/35 overflow-hidden bg-[#061D33] flex items-center justify-center">
              <img
                src={
                  doc?.document_file_url ||
                  'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80'
                }
                alt="Foto KTP jaminan"
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#061D33] border border-[#68899C]/35 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-[#CED9D8]">Jenis Dokumen:</span>
              <span className="font-semibold text-[#F6F5EE]">{doc?.document_type || 'KTP Asli'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#CED9D8]">Nomor NIK / Dokumen:</span>
              <span className="font-mono-tabular font-bold text-[#F6F5EE]">
                {doc?.document_number || '3174052309920003'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#CED9D8]">Nama Sesuai KTP:</span>
              <span className="font-semibold text-[#F6F5EE]">{booking.customer_name}</span>
            </div>
          </div>

          {rejectMode && (
            <form
              onSubmit={handleReject}
              className="p-4 rounded-xl bg-[#DC2626]/10 border border-[#DC2626]/30 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-[#EF4444]">
                <AlertCircle className="w-4 h-4" />
                <span>Alasan Penolakan Dokumen</span>
              </div>
              <div>
                <select
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-xs"
                >
                  <option value="Foto KTP buram dan nomor NIK tidak terbaca">
                    Foto KTP buram dan nomor NIK tidak terbaca
                  </option>
                  <option value="Nama pada KTP berbeda dengan data akun peminjam">
                    Nama pada KTP berbeda dengan data akun peminjam
                  </option>
                  <option value="Masa berlaku dokumen identitas telah kedaluwarsa">
                    Masa berlaku dokumen identitas telah kedaluwarsa
                  </option>
                  <option value="Bukan dokumen e-KTP / Paspor asli">
                    Bukan dokumen e-KTP / Paspor asli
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
                  {isSubmitting ? 'Memproses...' : 'Tolak Dokumen'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        {!rejectMode && (
          <div className="px-6 py-4 border-t border-[#68899C]/35 flex items-center justify-between gap-3 bg-[#061D33]">
            <button
              type="button"
              onClick={() => setRejectMode(true)}
              className="px-4 py-2 rounded-xl bg-[#093552] hover:bg-[#093552]/80 border border-[#DC2626]/30 text-xs font-semibold text-[#EF4444] transition-colors"
            >
              Tolak Dokumen
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-[#093552] border border-[#68899C]/35 text-xs font-semibold text-[#CED9D8]"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={handleApprove}
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-xs font-bold text-white flex items-center gap-1.5 transition-colors shadow-md shadow-[#10B981]/20"
              >
                <Check className="w-4 h-4" />
                <span>{isSubmitting ? 'Menyetujui...' : 'Verifikasi Sah (Verified)'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
