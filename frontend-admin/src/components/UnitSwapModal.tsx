import React, { useState } from 'react';
import { X, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';
import type { Booking, Camera } from '../types';

interface UnitSwapModalProps {
  booking: Booking;
  cameras: Camera[];
  isOpen: boolean;
  onClose: () => void;
  onSwapUnit: (bookingId: string, itemId: string, newUnitCode: string) => Promise<void>;
}

export const UnitSwapModal: React.FC<UnitSwapModalProps> = ({
  booking,
  cameras,
  isOpen,
  onClose,
  onSwapUnit,
}) => {
  const [selectedUnitCode, setSelectedUnitCode] = useState('');
  const [isSwapping, setIsSwapping] = useState(false);

  if (!isOpen) return null;

  const item = booking.items[0];
  const targetCamera = cameras.find(
    (c) => c.id === item?.camera_id || c.name === item?.camera_name_snapshot
  );
  const currentUnitCode = item?.item_units?.[0]?.unit_code_snapshot || 'CAM-SNY-A7M4-01';

  // Available candidate units of the same camera model
  const availableCandidates = (targetCamera?.units || []).filter(
    (u) => u.unit_code !== currentUnitCode && (u.status === 'available' || u.status === 'booked')
  );

  const handleSwap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUnitCode) return;

    setIsSwapping(true);
    try {
      await onSwapUnit(booking.id, item.id, selectedUnitCode);
      onClose();
    } finally {
      setIsSwapping(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#093552] rounded-2xl border border-[#68899C]/40 w-full max-w-md overflow-hidden shadow-2xl flex flex-col">
        <div className="px-6 py-4 border-b border-[#68899C]/35 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#F6F5EE] flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-[#D90B1A]" />
            <span>Tukar Alokasi Unit Fisik Kamera</span>
          </h2>
          <button onClick={onClose} className="p-1 rounded-lg text-[#CED9D8] hover:text-[#F6F5EE]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSwap} className="p-6 space-y-4">
          <div className="p-3.5 rounded-xl bg-[#061D33] border border-[#68899C]/35 space-y-1 text-xs">
            <div className="text-[#CED9D8]">Model Kamera:</div>
            <div className="font-bold text-[#F6F5EE] text-sm">{item?.camera_name_snapshot}</div>
            <div className="text-[11px] text-[#CED9D8] pt-1">
              Unit Aktif Saat Ini:{' '}
              <span className="font-mono-tabular font-bold text-[#F6F5EE]">{currentUnitCode}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#CED9D8] mb-1.5">
              Pilih Unit Pengganti (Stok Model Sama yang Tersedia):
            </label>
            {availableCandidates.length === 0 ? (
              <div className="p-3 rounded-xl bg-[#DC2626]/10 border border-[#DC2626]/30 text-xs text-[#EF4444] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>
                  Tidak ada unit fisik lain yang sedang berstatus available di rak untuk model ini.
                </span>
              </div>
            ) : (
              <div className="space-y-2">
                {availableCandidates.map((u) => (
                  <div
                    key={u.id}
                    onClick={() => setSelectedUnitCode(u.unit_code)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                      selectedUnitCode === u.unit_code
                        ? 'bg-[#061D33] border-[#D90B1A] ring-1 ring-[#D90B1A]'
                        : 'bg-[#061D33]/60 border-[#68899C]/35 hover:border-[#68899C]'
                    }`}
                  >
                    <div>
                      <div className="font-mono-tabular font-bold text-[#F6F5EE] text-xs">
                        {u.unit_code}
                      </div>
                      <div className="text-[10px] text-[#CED9D8]">
                        {u.serial_number} &bull; Shutter: {u.shutter_count || 5000} &bull;{' '}
                        {u.condition_notes || 'Normal'}
                      </div>
                    </div>
                    {selectedUnitCode === u.unit_code && (
                      <CheckCircle className="w-4 h-4 text-[#D90B1A]" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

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
              disabled={isSwapping || !selectedUnitCode}
              className="px-5 py-2.5 rounded-xl bg-[#D90B1A] hover:bg-[#8F101B] disabled:bg-[#68899C]/40 text-xs font-bold text-[#F6F5EE] transition-colors"
            >
              {isSwapping ? 'Menukar Unit...' : 'Konfirmasi Tukar Unit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
