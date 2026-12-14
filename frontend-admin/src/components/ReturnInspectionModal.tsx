import React, { useState } from 'react';
import { X, Check, AlertCircle, Wrench } from 'lucide-react';
import type { Booking } from '../types';

interface ReturnInspectionModalProps {
  booking: Booking;
  isOpen: boolean;
  onClose: () => void;
  onCompleteReturn: (
    condition: 'good' | 'minor_damage' | 'major_damage' | 'lost',
    notes: string,
    penaltyAmount: number
  ) => Promise<void>;
}

export const ReturnInspectionModal: React.FC<ReturnInspectionModalProps> = ({
  booking,
  isOpen,
  onClose,
  onCompleteReturn,
}) => {
  const [condition, setCondition] = useState<'good' | 'minor_damage' | 'major_damage' | 'lost'>(
    'good'
  );
  const [sensorClean, setSensorClean] = useState(true);
  const [batteriesComplete, setBatteriesComplete] = useState(true);
  const [notes, setNotes] = useState(
    'Pengecekan fisik selesai. Bodi mulus, sensor steril, kelengkapan 100% lengkap.'
  );
  const [hoursLate, setHoursLate] = useState(0);
  const [customPenalty, setCustomPenalty] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const item = booking.items[0];
  const dailyPrice = item?.daily_price_snapshot || 350000;
  const hourlyRate = Math.round(dailyPrice * 0.1); // 10% per hour late
  const latePenalty = hoursLate * hourlyRate;
  const damagePenalty =
    condition === 'minor_damage'
      ? 150000
      : condition === 'major_damage'
        ? 750000
        : condition === 'lost'
          ? item
            ? 36000000
            : 10000000
          : 0;
  const totalPenalty = latePenalty + damagePenalty + customPenalty;

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onCompleteReturn(condition, notes, totalPenalty);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#093552] rounded-2xl border border-[#68899C]/40 w-full max-w-xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#68899C]/35 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-[#F6F5EE] flex items-center gap-2">
              <Wrench className="w-4 h-4 text-[#D90B1A]" />
              <span>Inspeksi Pengembalian Fisik & Denda</span>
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {/* Unit Summary */}
          <div className="p-3.5 rounded-xl bg-[#061D33] border border-[#68899C]/35 flex items-center justify-between text-xs">
            <div>
              <div className="font-bold text-[#F6F5EE]">{item?.camera_name_snapshot}</div>
              <div className="text-[11px] font-mono-tabular text-[#10B981] mt-0.5">
                Serial Unit: {item?.item_units?.[0]?.unit_code_snapshot || 'CAM-SNY-A7M4-02'}
              </div>
            </div>
            <div className="text-right text-[#CED9D8]">
              <div>Jadwal Kembali:</div>
              <div className="font-mono-tabular text-[#F6F5EE] font-semibold">
                {booking.end_date} 21:00 WIB
              </div>
            </div>
          </div>

          {/* Condition Select */}
          <div>
            <label className="block text-xs font-semibold text-[#CED9D8] mb-1.5">
              Klasifikasi Kondisi Fisik Unit Saat Kembali
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'good', label: 'Mulus / Normal (Baik)', desc: 'Sensor steril, bodi prima' },
                {
                  id: 'minor_damage',
                  label: 'Lecet Ringan (Minor)',
                  desc: 'Baret bodi luar / denda bersih',
                },
                {
                  id: 'major_damage',
                  label: 'Rusak Berat (Major)',
                  desc: 'Sensor baret, optik retak',
                },
                { id: 'lost', label: 'Hilang Total (Lost)', desc: 'Unit tidak kembali / hilang' },
              ].map((c) => (
                <div
                  key={c.id}
                  onClick={() => setCondition(c.id as any)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all text-left ${
                    condition === c.id
                      ? 'bg-[#061D33] border-[#D90B1A] ring-1 ring-[#D90B1A]'
                      : 'bg-[#061D33]/60 border-[#68899C]/35 hover:border-[#68899C]'
                  }`}
                >
                  <div className="text-xs font-bold text-[#F6F5EE]">{c.label}</div>
                  <div className="text-[10px] text-[#CED9D8] mt-0.5">{c.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Checklist */}
          <div className="p-3.5 rounded-xl bg-[#061D33] border border-[#68899C]/35 space-y-2 text-xs">
            <div className="font-semibold text-[#F6F5EE] mb-1">Checklist Kelengkapan & Mutu:</div>
            <label className="flex items-center gap-2.5 text-[#CED9D8] cursor-pointer">
              <input
                type="checkbox"
                checked={sensorClean}
                onChange={(e) => setSensorClean(e.target.checked)}
                className="rounded border-[#68899C] text-[#D90B1A] focus:ring-[#D90B1A] bg-[#093552]"
              />
              <span>Sensor optik bebas debu pekat / jamur (steril)</span>
            </label>
            <label className="flex items-center gap-2.5 text-[#CED9D8] cursor-pointer">
              <input
                type="checkbox"
                checked={batteriesComplete}
                onChange={(e) => setBatteriesComplete(e.target.checked)}
                className="rounded border-[#68899C] text-[#D90B1A] focus:ring-[#D90B1A] bg-[#093552]"
              />
              <span>Jumlah baterai & charger sesuai checklist serah terima</span>
            </label>
          </div>

          {/* Overdue hours & penalty */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-[#CED9D8] mb-1 font-semibold">
                Keterlambatan (Jam):
              </label>
              <input
                type="number"
                min={0}
                value={hoursLate}
                onChange={(e) => setHoursLate(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] font-mono-tabular focus:border-[#D90B1A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[#CED9D8] mb-1 font-semibold">
                Denda Tambahan (Rp):
              </label>
              <input
                type="number"
                min={0}
                step={50000}
                value={customPenalty}
                onChange={(e) => setCustomPenalty(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] font-mono-tabular focus:border-[#D90B1A] focus:outline-none"
              />
            </div>
          </div>

          {/* Total Penalty Preview */}
          {totalPenalty > 0 && (
            <div className="p-3.5 rounded-xl bg-[#DC2626]/10 border border-[#DC2626]/30 flex items-center justify-between text-xs">
              <div className="text-[#EF4444] font-semibold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" />
                <span>Denda Diterbitkan:</span>
              </div>
              <div className="font-mono-tabular text-base font-extrabold text-[#EF4444]">
                {formatRupiah(totalPenalty)}
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-[#CED9D8] mb-1">
              Catatan Hasil Inspeksi Fisik:
            </label>
            <textarea
              rows={2}
              required
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-xs focus:border-[#D90B1A] focus:outline-none resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex justify-end gap-2 border-t border-[#68899C]/35">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#061D33] border border-[#68899C]/35 text-xs font-semibold text-[#CED9D8]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-[#D90B1A] hover:bg-[#8F101B] text-xs font-bold text-[#F6F5EE] flex items-center gap-1.5 transition-colors shadow-md shadow-[#D90B1A]/20"
            >
              <Check className="w-4 h-4" />
              <span>
                {isSubmitting ? 'Menyimpan...' : 'Selesaikan Pengembalian & Tutup Booking'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
