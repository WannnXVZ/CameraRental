import React, { useState } from 'react';
import { Camera as CameraIcon, Plus, Wrench, CheckCircle, AlertCircle, Search } from 'lucide-react';
import type { Camera, CameraUnit } from '../types';

interface InventoryPageProps {
  cameras: Camera[];
  onUpdateUnitStatus: (
    cameraId: string,
    unitId: string,
    status: CameraUnit['status']
  ) => Promise<void>;
  onAddUnit: (cameraId: string, newUnit: Omit<CameraUnit, 'id' | 'camera_id'>) => Promise<void>;
}

export const InventoryPage: React.FC<InventoryPageProps> = ({
  cameras,
  onUpdateUnitStatus,
  onAddUnit,
}) => {
  const [selectedCameraId, setSelectedCameraId] = useState<string>(cameras[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [addUnitModalOpen, setAddUnitModalOpen] = useState(false);

  // New unit form state
  const [newUnitCode, setNewUnitCode] = useState('');
  const [newSerialNumber, setNewSerialNumber] = useState('');
  const [newShutterCount, setNewShutterCount] = useState(100);
  const [newConditionNotes, setNewConditionNotes] = useState('Unit baru masuk rak Senayan');

  const selectedCamera = cameras.find((c) => c.id === selectedCameraId) || cameras[0];

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const getStatusBadge = (status: CameraUnit['status']) => {
    switch (status) {
      case 'available':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#10B981] bg-[#10B981]/10 px-2.5 py-0.5 rounded-full border border-[#10B981]/30">
            <CheckCircle className="w-3 h-3" /> Tersedia di Rak
          </span>
        );
      case 'in_use':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#F6F5EE] bg-[#D90B1A]/20 px-2.5 py-0.5 rounded-full border border-[#D90B1A]/40">
            Sedang Disewa
          </span>
        );
      case 'booked':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded-full border border-blue-500/30">
            Terkunci Booking
          </span>
        );
      case 'maintenance':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-yellow-400 bg-yellow-500/10 px-2.5 py-0.5 rounded-full border border-yellow-500/30">
            <Wrench className="w-3 h-3" /> Pembersihan / QC
          </span>
        );
      case 'retired':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-gray-400 bg-gray-500/10 px-2.5 py-0.5 rounded-full border border-gray-500/30">
            Non-Aktif
          </span>
        );
      case 'lost':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-400 bg-red-500/10 px-2.5 py-0.5 rounded-full border border-red-500/30">
            <AlertCircle className="w-3 h-3" /> Hilang
          </span>
        );
      default:
        return null;
    }
  };

  const handleOpenAddUnit = (cam: Camera) => {
    setSelectedCameraId(cam.id);
    const prefix = cam.brand.substring(0, 3).toUpperCase();
    const model = cam.name.replace(/\s+/g, '').substring(0, 4).toUpperCase();
    const count = (cam.units?.length || 0) + 1;
    setNewUnitCode(`CAM-${prefix}-${model}-${String(count).padStart(2, '0')}`);
    setNewSerialNumber(`SN-${Math.floor(100000 + Math.random() * 900000)}`);
    setNewShutterCount(150);
    setAddUnitModalOpen(true);
  };

  const handleCreateUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAddUnit(selectedCamera.id, {
      unit_code: newUnitCode,
      serial_number: newSerialNumber,
      status: 'available',
      shutter_count: newShutterCount,
      condition_notes: newConditionNotes,
    });
    setAddUnitModalOpen(false);
  };

  const filteredCameras = cameras.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.brand.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#68899C]/35">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#F6F5EE] tracking-tight">
            Inventaris Gear & Serial Unit Fisik
          </h1>
          <p className="text-xs text-[#CED9D8] mt-0.5">
            Kelola model kamera, nomor seri fisik individual, shutter count, dan siklus perawatan
            teknisi.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#68899C]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kamera atau brand..."
            className="w-full pl-9 pr-4 py-2 bg-[#093552] border border-[#68899C]/40 rounded-xl text-xs text-[#F6F5EE] placeholder-[#CED9D8]/70 focus:border-[#D90B1A] focus:outline-none"
          />
        </div>
      </div>

      {/* Grid: Camera Models List (Left 5) & Physical Units Drawer (Right 7) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Camera Models */}
        <div className="lg:col-span-5 space-y-3">
          <div className="text-xs font-bold text-[#CED9D8] uppercase tracking-wider px-1">
            Model Kamera Terdaftar ({filteredCameras.length})
          </div>

          <div className="space-y-2">
            {filteredCameras.map((cam) => {
              const isSelected = cam.id === selectedCamera?.id;
              return (
                <div
                  key={cam.id}
                  onClick={() => setSelectedCameraId(cam.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-[#093552] border-[#D90B1A] ring-1 ring-[#D90B1A]'
                      : 'bg-[#093552]/70 border-[#68899C]/35 hover:border-[#CED9D8]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-[#F6F5EE] text-xs sm:text-sm">{cam.name}</h3>
                      <div className="text-[11px] text-[#CED9D8] mt-0.5">
                        Brand: <span className="text-[#F6F5EE]">{cam.brand}</span> &bull; Tarif:{' '}
                        <span className="font-mono-tabular font-bold text-[#F6F5EE]">
                          {formatRupiah(cam.daily_price)}/hari
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono-tabular font-bold px-2 py-0.5 rounded bg-[#061D33] border border-[#68899C]/35 text-[#F6F5EE] whitespace-nowrap">
                      {cam.units?.length || cam.total_units} Unit Fisik
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Units of Selected Camera */}
        <div className="lg:col-span-7 bg-[#093552] rounded-2xl border border-[#68899C]/35 p-6 space-y-5">
          {selectedCamera && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#68899C]/25">
                <div>
                  <h2 className="text-sm font-bold text-[#F6F5EE] flex items-center gap-2">
                    <CameraIcon className="w-4 h-4 text-[#68899C]" />
                    <span>Unit Fisik: {selectedCamera.name}</span>
                  </h2>
                  <div className="text-[11px] text-[#CED9D8] mt-0.5">
                    Nilai Penggantian Asuransi: {formatRupiah(selectedCamera.replacement_value)}
                  </div>
                </div>

                <button
                  onClick={() => handleOpenAddUnit(selectedCamera)}
                  className="px-3 py-1.5 rounded-xl bg-[#D90B1A] hover:bg-[#8F101B] text-[#F6F5EE] text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md shadow-[#D90B1A]/20"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Unit Baru</span>
                </button>
              </div>

              {/* Units List */}
              <div className="space-y-3">
                {(selectedCamera.units || []).map((u) => (
                  <div
                    key={u.id}
                    className="p-4 rounded-xl bg-[#061D33] border border-[#68899C]/35 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tabular font-extrabold text-[#F6F5EE] text-xs sm:text-sm">
                            {u.unit_code}
                          </span>
                          <span className="text-[10px] font-mono text-[#CED9D8]">
                            ({u.serial_number})
                          </span>
                        </div>
                        <div className="text-[11px] text-[#CED9D8] mt-0.5">
                          Shutter Count:{' '}
                          <strong className="text-[#F6F5EE] font-mono-tabular">
                            {u.shutter_count || 5000}
                          </strong>{' '}
                          &bull; {u.condition_notes}
                        </div>
                      </div>

                      <div>{getStatusBadge(u.status)}</div>
                    </div>

                    {/* Quick status changer action toolbar */}
                    <div className="pt-2 border-t border-[#68899C]/25 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-[10px] text-[#CED9D8]">Ubah Status Unit:</span>
                      <div className="flex items-center gap-1.5">
                        {u.status !== 'available' && (
                          <button
                            onClick={() => onUpdateUnitStatus(selectedCamera.id, u.id, 'available')}
                            className="px-2 py-1 rounded bg-[#10B981]/15 hover:bg-[#10B981]/25 text-[#10B981] text-[10px] font-bold transition-colors"
                          >
                            Set Siap Sewa
                          </button>
                        )}
                        {u.status !== 'maintenance' && (
                          <button
                            onClick={() =>
                              onUpdateUnitStatus(selectedCamera.id, u.id, 'maintenance')
                            }
                            className="px-2 py-1 rounded bg-yellow-500/15 hover:bg-yellow-500/25 text-yellow-400 text-[10px] font-bold transition-colors"
                          >
                            Set Perawatan/QC
                          </button>
                        )}
                        {u.status !== 'retired' && (
                          <button
                            onClick={() => onUpdateUnitStatus(selectedCamera.id, u.id, 'retired')}
                            className="px-2 py-1 rounded bg-[#093552] hover:bg-[#093552]/80 border border-[#68899C]/35 text-[#CED9D8] text-[10px] transition-colors"
                          >
                            Non-Aktifkan
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal: Add Unit */}
      {addUnitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#093552] rounded-2xl border border-[#68899C]/40 w-full max-w-md p-6 space-y-4">
            <h3 className="font-bold text-[#F6F5EE] text-sm">
              Registrasi Unit Fisik Baru: {selectedCamera.name}
            </h3>

            <form onSubmit={handleCreateUnit} className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#CED9D8] mb-1">
                  Nomor Unit Code
                </label>
                <input
                  type="text"
                  required
                  value={newUnitCode}
                  onChange={(e) => setNewUnitCode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-xs font-mono-tabular"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#CED9D8] mb-1">
                  Nomor Seri Pabrik (Serial Number)
                </label>
                <input
                  type="text"
                  required
                  value={newSerialNumber}
                  onChange={(e) => setNewSerialNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-xs font-mono-tabular"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#CED9D8] mb-1">
                  Shutter Count Awal
                </label>
                <input
                  type="number"
                  required
                  value={newShutterCount}
                  onChange={(e) => setNewShutterCount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-xs font-mono-tabular"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#CED9D8] mb-1">
                  Catatan Kondisi Awal
                </label>
                <textarea
                  rows={2}
                  value={newConditionNotes}
                  onChange={(e) => setNewConditionNotes(e.target.value)}
                  className="w-full p-2 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-xs resize-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-[#68899C]/30">
                <button
                  type="button"
                  onClick={() => setAddUnitModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-xs font-semibold text-[#CED9D8]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#D90B1A] hover:bg-[#8F101B] text-xs font-bold text-[#F6F5EE]"
                >
                  Simpan Unit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
