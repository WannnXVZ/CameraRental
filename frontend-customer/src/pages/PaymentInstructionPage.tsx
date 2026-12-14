import React, { useState, useEffect } from 'react';
import {
  Copy,
  Check,
  Clock,
  Upload,
  FileText,
  ArrowRight,
  ShieldCheck,
  CheckCircle,
} from 'lucide-react';
import type { Booking } from '../types';
import { api } from '../lib/api';

interface PaymentInstructionPageProps {
  booking: Booking;
  onViewOrderDetail: (bookingId: string) => void;
  onBackToOrders: () => void;
}

export const PaymentInstructionPage: React.FC<PaymentInstructionPageProps> = ({
  booking: initialBooking,
  onViewOrderDetail,
  onBackToOrders,
}) => {
  const [booking, setBooking] = useState<Booking>(initialBooking);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedAmount, setCopiedAmount] = useState(false);

  // Countdown timer (e.g. 3 hours from creation)
  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number }>({
    hours: 2,
    minutes: 58,
    seconds: 40,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 0, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Upload proof form
  const [senderName, setSenderName] = useState(booking.customer_name);
  const [senderBank, setSenderBank] = useState('BCA');
  const [selectedProofFile, setSelectedProofFile] = useState<string | null>(null);
  const [isSubmittingProof, setIsSubmittingProof] = useState(false);
  const [proofSuccessMsg, setProofSuccessMsg] = useState(false);

  // Guarantee document upload state
  const [guaranteeType, setGuaranteeType] = useState('KTP Asli');
  const [guaranteeNumber, setGuaranteeNumber] = useState('3174052309920003');
  const [selectedDocFile, setSelectedDocFile] = useState<string | null>(null);
  const [docUploaded, setDocUploaded] = useState(false);

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const copyToClipboard = (text: string, type: 'code' | 'account' | 'amount') => {
    navigator.clipboard.writeText(text);
    if (type === 'code') {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } else if (type === 'account') {
      setCopiedAccount(true);
      setTimeout(() => setCopiedAccount(false), 2000);
    } else if (type === 'amount') {
      setCopiedAmount(true);
      setTimeout(() => setCopiedAmount(false), 2000);
    }
  };

  const handleProofSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingProof(true);

    try {
      const updated = await api.uploadPaymentProof(booking.id, {
        sender_name: senderName,
        sender_bank: senderBank,
        transfer_amount: booking.total_amount,
      });
      if (updated) {
        setBooking(updated);
        setProofSuccessMsg(true);
      }
    } finally {
      setIsSubmittingProof(false);
    }
  };

  const handleDocSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDocUploaded(true);
  };

  const isProofUploaded =
    booking.status === 'pending_verification' || booking.status === 'confirmed' || proofSuccessMsg;
  const methodSnapshot = booking.payment?.method_snapshot || {
    provider_name: 'BCA Virtual Account',
    account_number: '8270 1928 3341',
    account_holder: 'PT CAMERA RENTAL INDONESIA',
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Banner / Order Placed */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#093552] border border-[#68899C]/40 text-xs font-semibold text-[#10B981]">
          <CheckCircle className="w-4 h-4 text-[#10B981]" />
          <span>Booking Berhasil Dibuat</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F6F5EE] tracking-tight">
          Instruksi Pembayaran & Verifikasi
        </h1>
        <p className="text-sm text-[#CED9D8] max-w-xl mx-auto">
          Silakan selesaikan pembayaran ke rekening resmi kami sebelum batas waktu berakhir untuk
          mengunci stok unit kamera Anda.
        </p>
      </div>

      {/* Booking Code & Expiry Header */}
      <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[#CED9D8] mb-1">Nomor Kode Booking</div>
          <div className="flex items-center gap-3">
            <span className="font-mono-tabular text-xl sm:text-2xl font-extrabold text-[#F6F5EE] tracking-wider">
              {booking.booking_code}
            </span>
            <button
              onClick={() => copyToClipboard(booking.booking_code, 'code')}
              className="p-1.5 rounded-lg bg-[#093552] hover:bg-[#093552]/80 border border-[#68899C]/35 text-[#CED9D8] hover:text-[#F6F5EE] transition-colors"
              title="Salin Kode Booking"
            >
              {copiedCode ? (
                <Check className="w-4 h-4 text-[#10B981]" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#093552] border border-[#68899C]/40">
          <Clock className="w-5 h-5 text-[#CED9D8]" />
          <div>
            <div className="text-[11px] text-[#CED9D8]">Sisa Waktu Pembayaran</div>
            <div className="font-mono-tabular text-sm font-bold text-[#F6F5EE]">
              {String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}:
              {String(timeLeft.seconds).padStart(2, '0')}
            </div>
          </div>
        </div>
      </div>

      {/* Bank Account Details Card */}
      <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-6 space-y-6">
        <h2 className="text-base font-bold text-[#F6F5EE] pb-3 border-b border-[#68899C]/25 flex items-center justify-between">
          <span>Rincian Rekening Tujuan Transfer</span>
          <span className="text-xs font-normal text-[#CED9D8]">{methodSnapshot.provider_name}</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <div className="text-xs text-[#CED9D8] mb-1">Nomor Rekening / Virtual Account</div>
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#061D33] border border-[#68899C]/35">
                <span className="font-mono-tabular text-lg font-extrabold text-[#F6F5EE] tracking-wider">
                  {methodSnapshot.account_number}
                </span>
                <button
                  onClick={() => copyToClipboard(methodSnapshot.account_number, 'account')}
                  className="px-3 py-1.5 rounded-lg bg-[#093552] hover:bg-[#093552]/80 border border-[#68899C]/40 text-xs font-semibold text-[#F6F5EE] flex items-center gap-1.5 transition-colors"
                >
                  {copiedAccount ? (
                    <Check className="w-3.5 h-3.5 text-[#10B981]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedAccount ? 'Tersalin' : 'Salin'}</span>
                </button>
              </div>
            </div>

            <div>
              <div className="text-xs text-[#CED9D8] mb-1">Nama Pemilik Rekening</div>
              <div className="p-3.5 rounded-xl bg-[#061D33] border border-[#68899C]/35 font-semibold text-[#F6F5EE] text-sm">
                {methodSnapshot.account_holder}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <div className="text-xs text-[#CED9D8] mb-1">Total Pembayaran Pas</div>
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#061D33] border border-[#68899C]/35">
                <span className="font-mono-tabular text-xl font-extrabold text-[#F6F5EE]">
                  {formatRupiah(booking.total_amount)}
                </span>
                <button
                  onClick={() => copyToClipboard(String(booking.total_amount), 'amount')}
                  className="px-3 py-1.5 rounded-lg bg-[#093552] hover:bg-[#093552]/80 border border-[#68899C]/40 text-xs font-semibold text-[#F6F5EE] flex items-center gap-1.5 transition-colors"
                >
                  {copiedAmount ? (
                    <Check className="w-3.5 h-3.5 text-[#10B981]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedAmount ? 'Tersalin' : 'Salin Nominal'}</span>
                </button>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#061D33] border border-[#68899C]/35 text-xs text-[#CED9D8] flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
              <span>
                Transfer sesuai nominal hingga rupiah terakhir untuk mempercepat proses pencocokan
                sistem kami.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Forms Grid: Proof & Guarantee Doc */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Form 1: Bukti Pembayaran */}
        <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-6 space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#68899C]/25">
            <Upload className="w-5 h-5 text-[#CED9D8]" />
            <h3 className="text-base font-bold text-[#F6F5EE]">Unggah Bukti Pembayaran</h3>
          </div>

          {isProofUploaded ? (
            <div className="p-5 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 text-center space-y-2">
              <CheckCircle className="w-8 h-8 text-[#10B981] mx-auto" />
              <div className="font-bold text-[#F6F5EE] text-sm">Bukti Pembayaran Diterima</div>
              <p className="text-xs text-[#CED9D8]">
                Admin kami sedang memverifikasi mutasi bank Anda. Status booking akan otomatis
                berubah menjadi aktif.
              </p>
            </div>
          ) : (
            <form onSubmit={handleProofSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#CED9D8] mb-1.5">
                  Nama Pemilik Rekening Pengirim
                </label>
                <input
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-xs sm:text-sm focus:border-[#D90B1A] focus:outline-none"
                  placeholder="Nama pengirim di struk/m-banking"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#CED9D8] mb-1.5">
                  Bank Pengirim
                </label>
                <input
                  type="text"
                  required
                  value={senderBank}
                  onChange={(e) => setSenderBank(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-xs sm:text-sm focus:border-[#D90B1A] focus:outline-none"
                  placeholder="BCA, Mandiri, BRI, CIMB, dll."
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#CED9D8] mb-1.5">
                  Foto / Tangkapan Layar Struk Transfer
                </label>
                <div
                  onClick={() => setSelectedProofFile('struk-transfer-bca.jpg')}
                  className="border-2 border-dashed border-[#68899C]/40 hover:border-[#CED9D8] rounded-xl p-4 text-center cursor-pointer transition-colors bg-[#061D33]"
                >
                  {selectedProofFile ? (
                    <div className="flex items-center justify-center gap-2 text-xs font-medium text-[#10B981]">
                      <Check className="w-4 h-4" />
                      <span>{selectedProofFile} (Terpilih)</span>
                    </div>
                  ) : (
                    <div className="text-xs text-[#CED9D8] space-y-1">
                      <Upload className="w-5 h-5 mx-auto text-[#68899C]" />
                      <div>Klik untuk pilih berkas gambar struk (JPG/PNG max 5MB)</div>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmittingProof}
                className="w-full py-3 px-4 rounded-xl bg-[#D90B1A] hover:bg-[#8F101B] disabled:bg-[#68899C]/40 text-[#F6F5EE] font-bold text-xs sm:text-sm transition-colors"
              >
                {isSubmittingProof ? 'Mengunggah...' : 'Kirim Bukti Pembayaran'}
              </button>
            </form>
          )}
        </div>

        {/* Form 2: Dokumen Jaminan KTP */}
        <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-6 space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#68899C]/25">
            <FileText className="w-5 h-5 text-[#CED9D8]" />
            <h3 className="text-base font-bold text-[#F6F5EE]">Unggah Dokumen Jaminan Identitas</h3>
          </div>

          {docUploaded ? (
            <div className="p-5 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 text-center space-y-2">
              <CheckCircle className="w-8 h-8 text-[#10B981] mx-auto" />
              <div className="font-bold text-[#F6F5EE] text-sm">Dokumen Jaminan Terunggah</div>
              <p className="text-xs text-[#CED9D8]">
                Dokumen {guaranteeType} ({guaranteeNumber}) berhasil tersimpan aman dalam sistem
                verifikasi kami.
              </p>
            </div>
          ) : (
            <form onSubmit={handleDocSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#CED9D8] mb-1.5">
                  Jenis Dokumen Jaminan
                </label>
                <select
                  value={guaranteeType}
                  onChange={(e) => setGuaranteeType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-xs sm:text-sm focus:border-[#D90B1A] focus:outline-none"
                >
                  <option value="KTP Asli">KTP Elektronik (Wajib untuk WNI)</option>
                  <option value="SIM A / C">SIM A / C Masih Berlaku</option>
                  <option value="Paspor">Paspor Asli (WNA / Domisili Luar)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#CED9D8] mb-1.5">
                  Nomor Dokumen / NIK
                </label>
                <input
                  type="text"
                  required
                  value={guaranteeNumber}
                  onChange={(e) => setGuaranteeNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-xs sm:text-sm font-mono-tabular focus:border-[#D90B1A] focus:outline-none"
                  placeholder="Nomor identitas"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#CED9D8] mb-1.5">
                  Foto Dokumen Tampak Depan Jelas
                </label>
                <div
                  onClick={() => setSelectedDocFile('foto-ktp-asli.jpg')}
                  className="border-2 border-dashed border-[#68899C]/40 hover:border-[#CED9D8] rounded-xl p-4 text-center cursor-pointer transition-colors bg-[#061D33]"
                >
                  {selectedDocFile ? (
                    <div className="flex items-center justify-center gap-2 text-xs font-medium text-[#10B981]">
                      <Check className="w-4 h-4" />
                      <span>{selectedDocFile} (Terpilih)</span>
                    </div>
                  ) : (
                    <div className="text-xs text-[#CED9D8] space-y-1">
                      <FileText className="w-5 h-5 mx-auto text-[#68899C]" />
                      <div>Klik untuk pilih foto KTP/identitas (JPG/PNG max 5MB)</div>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-[#061D33] hover:bg-[#061D33]/80 border border-[#68899C]/50 text-[#F6F5EE] font-bold text-xs sm:text-sm transition-colors"
              >
                Simpan Dokumen Jaminan
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Bottom Nav Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-[#68899C]/30">
        <button
          onClick={onBackToOrders}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#093552] border border-[#68899C]/40 text-[#F6F5EE] text-xs sm:text-sm font-semibold hover:border-[#CED9D8] transition-colors"
        >
          Lihat Daftar Pesanan Saya
        </button>

        <button
          onClick={() => onViewOrderDetail(booking.id)}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#D90B1A] hover:bg-[#8F101B] text-[#F6F5EE] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-lg shadow-[#D90B1A]/20"
        >
          <span>Buka Status Detail Tracking</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
