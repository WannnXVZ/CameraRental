import React, { useState } from 'react';
import { CheckCircle, Building, ShieldCheck, Wrench, ArrowRight } from 'lucide-react';
import type { Booking } from '../types';

interface HandoverReturnsPageProps {
  bookings: Booking[];
  onCompleteHandover: (bookingId: string, notes: string) => Promise<void>;
  onOpenInspectionModal: (booking: Booking) => void;
}

export const HandoverReturnsPage: React.FC<HandoverReturnsPageProps> = ({
  bookings,
  onCompleteHandover,
  onOpenInspectionModal,
}) => {
  const [activeTab, setActiveTab] = useState<'handover' | 'return'>('handover');
  const [handoverNotes, setHandoverNotes] = useState(
    'Sensor steril, bodi mulus, 2 baterai 100%, KTP fisik dititipkan di brankas counter.'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedHandoverBooking, setSelectedHandoverBooking] = useState<Booking | null>(null);

  // Filter confirmed bookings ready for handover
  const readyForHandover = bookings.filter((b) => b.status === 'confirmed');

  // Filter ongoing rentals due for return
  const readyForReturn = bookings.filter((b) => b.status === 'ongoing');

  const handleHandoverSubmit = async (bookingId: string) => {
    setIsSubmitting(true);
    try {
      await onCompleteHandover(bookingId, handoverNotes);
      setSelectedHandoverBooking(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="pb-4 border-b border-[#68899C]/35">
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#F6F5EE] tracking-tight">
          Meja Operasional Serah-Terima & Pengembalian Unit
        </h1>
        <p className="text-xs text-[#CED9D8] mt-0.5">
          Proses serah terima fisik bodi kamera, checklist uji sensor di hadapan pelanggan, dan
          check-in pengembalian.
        </p>
      </div>

      {/* Tabs Switcher */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setActiveTab('handover')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'handover'
              ? 'bg-[#D90B1A] text-[#F6F5EE] shadow-md shadow-[#D90B1A]/20'
              : 'bg-[#093552] text-[#CED9D8] hover:text-[#F6F5EE] border border-[#68899C]/35'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>Serah Terima Unit Keluar ({readyForHandover.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('return')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'return'
              ? 'bg-[#D90B1A] text-[#F6F5EE] shadow-md shadow-[#D90B1A]/20'
              : 'bg-[#093552] text-[#CED9D8] hover:text-[#F6F5EE] border border-[#68899C]/35'
          }`}
        >
          <Wrench className="w-4 h-4" />
          <span>Pemeriksaan Unit Kembali ({readyForReturn.length})</span>
        </button>
      </div>

      {/* Section 1: Handover Outbound */}
      {activeTab === 'handover' && (
        <div className="space-y-4">
          {readyForHandover.length === 0 ? (
            <div className="p-12 text-center bg-[#093552] rounded-2xl border border-[#68899C]/35 space-y-2">
              <CheckCircle className="w-10 h-10 text-[#10B981] mx-auto" />
              <div className="text-sm font-bold text-[#F6F5EE]">
                Tidak Ada Booking yang Menunggu Serah-Terima
              </div>
              <p className="text-xs text-[#CED9D8]">
                Semua unit terverifikasi telah diserahkan kepada penyewa.
              </p>
            </div>
          ) : (
            readyForHandover.map((b) => (
              <div
                key={b.id}
                className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#68899C]/35">
                  <div className="flex items-center gap-3">
                    <span className="font-mono-tabular font-bold text-[#F6F5EE] text-base">
                      {b.booking_code}
                    </span>
                    <span className="text-xs text-[#CED9D8]">
                      Penyewa: <strong className="text-[#F6F5EE]">{b.customer_name}</strong> (
                      {b.customer_phone})
                    </span>
                  </div>

                  <span className="text-xs font-bold px-2.5 py-1 rounded bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
                    Pembayaran Lunas & Terverifikasi
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-[#061D33] border border-[#68899C]/35 space-y-1">
                    <div className="text-[#CED9D8] font-semibold">Unit Kamera & Serial Fisik:</div>
                    <div className="font-bold text-[#F6F5EE]">{b.items[0]?.camera_name_snapshot}</div>
                    <div className="font-mono-tabular text-[#10B981]">
                      Alokasi Unit:{' '}
                      {b.items[0]?.item_units?.[0]?.unit_code_snapshot || 'CAM-SNY-A7M4-02'}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#061D33] border border-[#68899C]/35 space-y-1">
                    <div className="text-[#CED9D8] font-semibold">Metode & Jadwal:</div>
                    <div className="text-[#F6F5EE]">
                      {b.fulfillment_method === 'pickup'
                        ? 'Ambil di Toko Senayan'
                        : 'Kurir Antar ke Lokasi'}
                    </div>
                    <div className="text-[#CED9D8]">
                      Periode: {b.start_date} s/d {b.end_date}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => setSelectedHandoverBooking(b)}
                    className="px-5 py-2.5 rounded-xl bg-[#D90B1A] hover:bg-[#8F101B] text-[#F6F5EE] text-xs font-bold flex items-center gap-2 transition-colors shadow-md shadow-[#D90B1A]/20"
                  >
                    <span>Lakukan Checklist & Serah Terima</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Section 2: Returns Inbound */}
      {activeTab === 'return' && (
        <div className="space-y-4">
          {readyForReturn.length === 0 ? (
            <div className="p-12 text-center bg-[#093552] rounded-2xl border border-[#68899C]/35 space-y-2">
              <CheckCircle className="w-10 h-10 text-[#10B981] mx-auto" />
              <div className="text-sm font-bold text-[#F6F5EE]">
                Tidak Ada Unit yang Sedang Berstatus Sewa Berjalan
              </div>
              <p className="text-xs text-[#CED9D8]">
                Seluruh unit inventaris berada di rak penyimpanan.
              </p>
            </div>
          ) : (
            readyForReturn.map((b) => (
              <div
                key={b.id}
                className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <span className="font-mono-tabular font-bold text-[#F6F5EE] text-base">
                      {b.booking_code}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#D90B1A]/15 text-[#F6F5EE] border border-[#D90B1A]/35">
                      Sewa Berjalan (In Use)
                    </span>
                  </div>
                  <div className="text-xs text-[#CED9D8]">
                    Pelanggan: <strong className="text-[#F6F5EE]">{b.customer_name}</strong> &bull; Unit
                    Fisik:{' '}
                    <span className="font-mono-tabular text-[#10B981] font-bold">
                      {b.items[0]?.item_units?.[0]?.unit_code_snapshot || 'CAM-SNY-A7M4-02'}
                    </span>
                  </div>
                  <div className="text-xs text-[#CED9D8]">
                    Batas Waktu Kembali:{' '}
                    <span className="text-[#F6F5EE] font-mono-tabular">{b.end_date} 21:00 WIB</span>
                  </div>
                </div>

                <button
                  onClick={() => onOpenInspectionModal(b)}
                  className="px-5 py-2.5 rounded-xl bg-[#D90B1A] hover:bg-[#8F101B] text-[#F6F5EE] text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md shadow-[#D90B1A]/20"
                >
                  <Wrench className="w-4 h-4" />
                  <span>Inspeksi Fisik & Selesaikan Pengembalian</span>
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Modal: Process Handover */}
      {selectedHandoverBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#093552] rounded-2xl border border-[#68899C]/40 w-full max-w-lg p-6 space-y-4">
            <h3 className="font-bold text-[#F6F5EE] text-base">
              Serah Terima Fisik: {selectedHandoverBooking.booking_code}
            </h3>

            <div className="p-3.5 rounded-xl bg-[#061D33] border border-[#68899C]/35 space-y-2 text-xs">
              <div className="font-semibold text-[#F6F5EE]">Checklist Wajib di Depan Pelanggan:</div>
              <div className="flex items-center gap-2 text-[#CED9D8]">
                <ShieldCheck className="w-4 h-4 text-[#10B981]" />
                <span>KTP Asli fisik ditunjukkan dan dititipkan di brankas toko</span>
              </div>
              <div className="flex items-center gap-2 text-[#CED9D8]">
                <ShieldCheck className="w-4 h-4 text-[#10B981]" />
                <span>Sensor optik dites bersih steril bebas noda debu</span>
              </div>
              <div className="flex items-center gap-2 text-[#CED9D8]">
                <ShieldCheck className="w-4 h-4 text-[#10B981]" />
                <span>Baterai 100% full, charger & tas kamera terverifikasi lengkap</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#CED9D8] mb-1">
                Catatan Kondisi Serah-Terima:
              </label>
              <textarea
                rows={2}
                value={handoverNotes}
                onChange={(e) => setHandoverNotes(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-xs resize-none focus:border-[#D90B1A] focus:outline-none"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2 border-t border-[#68899C]/35">
              <button
                type="button"
                onClick={() => setSelectedHandoverBooking(null)}
                className="px-4 py-2 rounded-xl bg-[#061D33] border border-[#68899C]/35 text-xs font-semibold text-[#CED9D8]"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleHandoverSubmit(selectedHandoverBooking.id)}
                className="px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-xs font-bold text-white transition-colors"
              >
                {isSubmitting ? 'Memproses...' : 'Konfirmasi Serah-Terima (Unit Diserahkan)'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
