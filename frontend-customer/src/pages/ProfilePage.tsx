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
      label: 'Studio Kreatif Kebayoran',
      address: 'Jl. Gandaria Tengah III No. 12, RT 04 / RW 02, Kramat Pela',
      city: 'Jakarta Selatan',
      isDefault: true,
    },
    {
      id: 'addr-2',
      label: 'Kantor Produksi Senayan',
      address: 'Gedung Wisma Asia Lt. 4, Jl. Letjen S. Parman',
      city: 'Jakarta Barat',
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
      <div className="bg-[#14171D] rounded-2xl border border-[#23272F] p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <div className="w-20 h-20 rounded-2xl bg-[#1E232B] border border-[#2D333F] flex items-center justify-center text-[#E85D04] shrink-0">
          <UserIcon className="w-10 h-10" />
        </div>

        <div className="flex-1 text-center sm:text-left space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <h1 className="text-2xl font-extrabold text-white">{user?.name || 'Budi Pratama'}</h1>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#10B981]/15 border border-[#10B981]/30 text-xs font-bold text-[#10B981]">
              <ShieldCheck className="w-4 h-4 text-[#10B981]" />
              <span>KTP Terverifikasi (Verified Customer)</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-[#9CA3AF] pt-1">
            <div className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#E85D04]" />
              <span>{user?.email || 'budi.pratama@example.com'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#E85D04]" />
              <span>{user?.phone || '081289123456'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Counter */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#14171D] rounded-xl border border-[#23272F] p-4 text-center">
          <div className="font-mono-tabular text-2xl font-extrabold text-white">4</div>
          <div className="text-xs text-[#9CA3AF] mt-0.5">Total Rental Selesai</div>
        </div>
        <div className="bg-[#14171D] rounded-xl border border-[#23272F] p-4 text-center">
          <div className="font-mono-tabular text-2xl font-extrabold text-[#E85D04]">1</div>
          <div className="text-xs text-[#9CA3AF] mt-0.5">Booking Gear Aktif</div>
        </div>
        <div className="bg-[#14171D] rounded-xl border border-[#23272F] p-4 text-center">
          <div className="font-mono-tabular text-2xl font-extrabold text-[#10B981]">100%</div>
          <div className="text-xs text-[#9CA3AF] mt-0.5">Reputasi Serah Terima On-Time</div>
        </div>
      </div>

      {/* Saved Addresses Section */}
      <div className="bg-[#14171D] rounded-2xl border border-[#23272F] p-6 space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-[#23272F]">
          <div>
            <h2 className="text-base font-bold text-white">Buku Alamat Pengiriman Kurir</h2>
            <p className="text-xs text-[#9CA3AF]">
              Alamat yang tersimpan untuk pengantaran langsung gear kamera saat checkout.
            </p>
          </div>
          <button
            onClick={() => setIsAddingAddress(!isAddingAddress)}
            className="px-3.5 py-1.5 rounded-lg bg-[#E85D04] hover:bg-[#D9531E] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Alamat</span>
          </button>
        </div>

        {/* Form add address */}
        {isAddingAddress && (
          <form
            onSubmit={handleAddAddress}
            className="p-4 rounded-xl bg-[#181B20] border border-[#2A2F3A] space-y-3"
          >
            <h3 className="text-xs font-bold text-white">Tambah Alamat Baru</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#9CA3AF] mb-1">
                  Label Alamat
                </label>
                <input
                  type="text"
                  required
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#14171D] border border-[#282D37] text-white text-xs"
                  placeholder="Rumah, Kantor Studio, dll."
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#9CA3AF] mb-1">Kota</label>
                <input
                  type="text"
                  required
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#14171D] border border-[#282D37] text-white text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#9CA3AF] mb-1">
                Alamat Lengkap
              </label>
              <textarea
                rows={2}
                required
                value={newAddress}
                onChange={(e) => setNewAddress(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#14171D] border border-[#282D37] text-white text-xs resize-none"
                placeholder="Nama jalan, nomor, patokan"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsAddingAddress(false)}
                className="px-3 py-1.5 rounded-lg bg-[#242A36] text-xs text-white"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-[#E85D04] hover:bg-[#D9531E] text-xs font-bold text-white"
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
                  ? 'bg-[#181B20] border-[#E85D04]/60'
                  : 'bg-[#181B20]/60 border-[#2A2F3A]'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#E85D04]" />
                  <span className="font-bold text-white text-xs">{addr.label}</span>
                </div>
                {addr.isDefault && (
                  <span className="text-[10px] font-bold text-[#E85D04] bg-[#E85D04]/10 px-2 py-0.5 rounded">
                    Utama
                  </span>
                )}
              </div>

              <p className="text-xs text-[#9CA3AF] leading-relaxed">
                {addr.address}, {addr.city}
              </p>

              <div className="flex items-center justify-between pt-2 border-t border-[#23272F]">
                {!addr.isDefault ? (
                  <button
                    onClick={() => handleSetDefault(addr.id)}
                    className="text-[11px] text-[#9CA3AF] hover:text-white"
                  >
                    Jadikan Alamat Utama
                  </button>
                ) : (
                  <span />
                )}
                <button
                  onClick={() => handleDeleteAddress(addr.id)}
                  className="p-1 rounded text-[#9CA3AF] hover:text-[#EF4444]"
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
      <div className="bg-[#14171D] rounded-2xl border border-[#23272F] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-white text-sm">Lihat Pesanan Sedang Berjalan?</h3>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Periksa serial number unit fisik atau unduh faktur sewa Anda.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onViewOrders}
            className="px-4 py-2.5 rounded-xl bg-[#E85D04] hover:bg-[#D9531E] text-white text-xs font-bold transition-colors"
          >
            Buka Pesanan Saya
          </button>
          <button
            onClick={onExploreCatalog}
            className="px-4 py-2.5 rounded-xl bg-[#181B20] border border-[#2A2F3A] hover:border-[#3E4554] text-white text-xs font-semibold transition-colors"
          >
            Sewa Gear Lagi
          </button>
        </div>
      </div>
    </div>
  );
};
