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
      <div className="bg-[#14171D] rounded-2xl border border-[#23272F] w-full max-w-xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#23272F] flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Wrench className="w-4 h-4 text-[#E85D04]" />
              <span>Inspeksi Pengembalian Fisik & Denda</span>
            </h2>
            <div className="text-[11px] text-[#9CA3AF]">
              Booking:{' '}
              <span className="font-mono-tabular text-white font-bold">{booking.booking_code}</span>{' '}
              &bull; {booking.customer_name}
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-[#9CA3AF] hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {/* Unit Summary */}
          <div className="p-3.5 rounded-xl bg-[#181B20] border border-[#282D37] flex items-center justify-between text-xs">
            <div>
              <div className="font-bold text-white">{item?.camera_name_snapshot}</div>
              <div className="text-[11px] font-mono-tabular text-[#10B981] mt-0.5">
                Serial Unit: {item?.item_units?.[0]?.unit_code_snapshot || 'CAM-SNY-A7M4-02'}
              </div>
            </div>
            <div className="text-right text-[#9CA3AF]">
              <div>Jadwal Kembali:</div>
              <div className="font-mono-tabular text-white font-semibold">
                {booking.end_date} 21:00 WIB
              </div>
            </div>
          </div>

          {/* Condition Select */}
          <div>
            <label className="block text-xs font-semibold text-[#D1D5DB] mb-1.5">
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
                      ? 'bg-[#181B20] border-[#E85D04] ring-1 ring-[#E85D04]'
                      : 'bg-[#181B20]/60 border-[#2A2F3A] hover:border-[#3E4554]'
                  }`}
                >
                  <div className="text-xs font-bold text-white">{c.label}</div>
                  <div className="text-[10px] text-[#9CA3AF] mt-0.5">{c.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Checklist */}
          <div className="p-3.5 rounded-xl bg-[#181B20] border border-[#282D37] space-y-2 text-xs">
            <div className="font-semibold text-white mb-1">Checklist Kelengkapan & Mutu:</div>
            <label className="flex items-center gap-2.5 text-[#D1D5DB] cursor-pointer">
              <input
                type="checkbox"
                checked={sensorClean}
                onChange={(e) => setSensorClean(e.target.checked)}
                className="rounded border-[#3E4554] text-[#E85D04] focus:ring-[#E85D04] bg-[#242A36]"
              />
              <span>Sensor optik bebas debu pekat / jamur (steril)</span>
            </label>
            <label className="flex items-center gap-2.5 text-[#D1D5DB] cursor-pointer">
              <input
                type="checkbox"
                checked={batteriesComplete}
                onChange={(e) => setBatteriesComplete(e.target.checked)}
                className="rounded border-[#3E4554] text-[#E85D04] focus:ring-[#E85D04] bg-[#242A36]"
              />
              <span>Jumlah baterai & charger sesuai checklist serah terima</span>
            </label>
          </div>

          {/* Overdue hours & penalty */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-semibold">
                Keterlambatan (Jam):
              </label>
              <input
                type="number"
                min={0}
                value={hoursLate}
                onChange={(e) => setHoursLate(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-[#181B20] border border-[#2A2F3A] text-white font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-[#9CA3AF] mb-1 font-semibold">
                Denda Tambahan (Rp):
              </label>
              <input
                type="number"
                min={0}
                step={50000}
                value={customPenalty}
                onChange={(e) => setCustomPenalty(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-[#181B20] border border-[#2A2F3A] text-white font-mono-tabular"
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
            <label className="block text-xs font-semibold text-[#D1D5DB] mb-1">
              Catatan Hasil Inspeksi Fisik:
            </label>
            <textarea
              rows={2}
              required
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-[#181B20] border border-[#2A2F3A] text-white text-xs focus:border-[#E85D04] focus:outline-none resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex justify-end gap-2 border-t border-[#23272F]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#181B20] text-xs font-semibold text-[#9CA3AF]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-[#E85D04] hover:bg-[#D9531E] text-xs font-bold text-white flex items-center gap-1.5 transition-colors shadow-md shadow-[#E85D04]/20"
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
