import React, { useState } from 'react';
import { User as UserIcon, ShieldCheck, MapPin, Plus, Trash2, Phone, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface ProfilePageProps {
  onExploreCatalog: () => void;
  onViewOrders: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ onExploreCatalog, onViewOrders }) => {
  const { user } = useAuth();

  const [savedAddresses, setSavedAddresses] = useState([
    {
      id: 'addr-1',
      label: 'Studio Contoh 1 (Dummy)',
      address: 'Jl. Contoh Alamat No. 12, RT 01 / RW 01',
      city: 'Kota Anda',
      isDefault: true,
    },
    {
      id: 'addr-2',
      label: 'Kantor Contoh 2 (Dummy)',
      address: 'Jl. Contoh Alamat No. 45, Gedung Contoh Lt. 2',
      city: 'Kota Anda',
      isDefault: false,
    },
  ]);

  const [newLabel, setNewLabel] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newCity, setNewCity] = useState('Jakarta Selatan');
  const [isAddingAddress, setIsAddingAddress] = useState(false);

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel || !newAddress) return;

    setSavedAddresses([
      ...savedAddresses,
      {
        id: 'addr-' + Date.now(),
        label: newLabel,
        address: newAddress,
        city: newCity,
        isDefault: false,
      },
    ]);
    setNewLabel('');
    setNewAddress('');
    setIsAddingAddress(false);
  };

  const handleDeleteAddress = (id: string) => {
    setSavedAddresses(savedAddresses.filter((a) => a.id !== id));
  };

  const handleSetDefault = (id: string) => {
    setSavedAddresses(
      savedAddresses.map((a) => ({
        ...a,
        isDefault: a.id === id,
      }))
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Profile Header Card */}
      <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <div className="w-20 h-20 rounded-2xl bg-[#061D33] border border-[#68899C]/40 flex items-center justify-center text-[#CED9D8] shrink-0">
          <UserIcon className="w-10 h-10" />
        </div>

        <div className="flex-1 text-center sm:text-left space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <h1 className="text-2xl font-extrabold text-[#F6F5EE]">{user?.name || 'Budi Pratama'}</h1>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#10B981]/15 border border-[#10B981]/30 text-xs font-bold text-[#10B981]">
              <ShieldCheck className="w-4 h-4 text-[#10B981]" />
              <span>KTP Terverifikasi (Verified Customer)</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-[#CED9D8] pt-1">
            <div className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#68899C]" />
              <span>{user?.email || 'budi.pratama@example.com'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#68899C]" />
              <span>{user?.phone || '081289123456'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Counter */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#093552] rounded-xl border border-[#68899C]/35 p-4 text-center">
          <div className="font-mono-tabular text-2xl font-extrabold text-[#F6F5EE]">4</div>
          <div className="text-xs text-[#CED9D8] mt-0.5">Total Rental Selesai</div>
        </div>
        <div className="bg-[#093552] rounded-xl border border-[#68899C]/35 p-4 text-center">
          <div className="font-mono-tabular text-2xl font-extrabold text-[#F6F5EE]">1</div>
          <div className="text-xs text-[#CED9D8] mt-0.5">Booking Gear Aktif</div>
        </div>
        <div className="bg-[#093552] rounded-xl border border-[#68899C]/35 p-4 text-center">
          <div className="font-mono-tabular text-2xl font-extrabold text-[#10B981]">100%</div>
          <div className="text-xs text-[#CED9D8] mt-0.5">Reputasi Serah Terima On-Time</div>
        </div>
      </div>

      {/* Saved Addresses Section */}
      <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-6 space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-[#68899C]/25">
          <div>
            <h2 className="text-base font-bold text-[#F6F5EE]">Buku Alamat Pengiriman Kurir</h2>
            <p className="text-xs text-[#CED9D8]">
              Alamat yang tersimpan untuk pengantaran langsung gear kamera saat checkout.
            </p>
          </div>
          <button
            onClick={() => setIsAddingAddress(!isAddingAddress)}
            className="px-3.5 py-1.5 rounded-lg bg-[#D90B1A] hover:bg-[#8F101B] text-[#F6F5EE] text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Alamat</span>
          </button>
        </div>

        {/* Form add address */}
        {isAddingAddress && (
          <form
            onSubmit={handleAddAddress}
            className="p-4 rounded-xl bg-[#061D33] border border-[#68899C]/35 space-y-3"
          >
            <h3 className="text-xs font-bold text-[#F6F5EE]">Tambah Alamat Baru</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#CED9D8] mb-1">
                  Label Alamat
                </label>
                <input
                  type="text"
                  required
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#093552] border border-[#68899C]/40 text-[#F6F5EE] text-xs"
                  placeholder="Rumah, Kantor Studio, dll."
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#CED9D8] mb-1">Kota</label>
                <input
                  type="text"
                  required
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#093552] border border-[#68899C]/40 text-[#F6F5EE] text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#CED9D8] mb-1">
                Alamat Lengkap
              </label>
              <textarea
                rows={2}
                required
                value={newAddress}
                onChange={(e) => setNewAddress(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#093552] border border-[#68899C]/40 text-[#F6F5EE] text-xs resize-none"
                placeholder="Nama jalan, nomor, patokan"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsAddingAddress(false)}
                className="px-3 py-1.5 rounded-lg bg-[#093552] border border-[#68899C]/40 text-xs text-[#CED9D8]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-[#D90B1A] hover:bg-[#8F101B] text-xs font-bold text-[#F6F5EE]"
              >
                Simpan
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {savedAddresses.map((addr) => (
            <div
              key={addr.id}
              className={`p-4 rounded-xl border text-left space-y-2 relative ${
                addr.isDefault
                  ? 'bg-[#061D33] border-[#CED9D8]/60'
                  : 'bg-[#061D33]/60 border-[#68899C]/35'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#68899C]" />
                  <span className="font-bold text-[#F6F5EE] text-xs">{addr.label}</span>
                </div>
                {addr.isDefault && (
                  <span className="text-[10px] font-bold text-[#F6F5EE] bg-[#093552] border border-[#68899C]/40 px-2 py-0.5 rounded">
                    Utama
                  </span>
                )}
              </div>

              <p className="text-xs text-[#CED9D8] leading-relaxed">
                {addr.address}, {addr.city}
              </p>

              <div className="flex items-center justify-between pt-2 border-t border-[#68899C]/25">
                {!addr.isDefault ? (
                  <button
                    onClick={() => handleSetDefault(addr.id)}
                    className="text-[11px] text-[#CED9D8] hover:text-[#F6F5EE]"
                  >
                    Jadikan Alamat Utama
                  </button>
                ) : (
                  <span />
                )}
                <button
                  onClick={() => handleDeleteAddress(addr.id)}
                  className="p-1 rounded text-[#CED9D8] hover:text-[#EF4444]"
                  title="Hapus Alamat"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Nav Card */}
      <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-[#F6F5EE] text-sm">Lihat Pesanan Sedang Berjalan?</h3>
          <p className="text-xs text-[#CED9D8] mt-0.5">
            Periksa serial number unit fisik atau unduh faktur sewa Anda.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onViewOrders}
            className="px-4 py-2.5 rounded-xl bg-[#D90B1A] hover:bg-[#8F101B] text-[#F6F5EE] text-xs font-bold transition-colors"
          >
            Buka Pesanan Saya
          </button>
          <button
            onClick={onExploreCatalog}
            className="px-4 py-2.5 rounded-xl bg-[#061D33] border border-[#68899C]/40 hover:border-[#CED9D8] text-[#F6F5EE] text-xs font-semibold transition-colors"
          >
            Sewa Gear Lagi
          </button>
        </div>
      </div>
    </div>
  );
};
