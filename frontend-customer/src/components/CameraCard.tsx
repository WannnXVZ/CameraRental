import React from 'react';
import { Star, ShieldCheck, Eye } from 'lucide-react';
import type { Camera } from '../types';

interface CameraCardProps {
  camera: Camera;
  onSelect: (camera: Camera) => void;
  onQuickBook?: (camera: Camera) => void;
}

export const CameraCard: React.FC<CameraCardProps> = ({
  camera,
  onSelect,
  onQuickBook: _onQuickBook,
}) => {
  const imageUrl =
    camera.primary_image?.image_url ||
    camera.images?.[0]?.image_url ||
    'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80';

  const isAvailable = (camera.available_units_count ?? 1) > 0;

  return (
    <div className="group bg-[#181B20] border border-[#2A2F3A] hover:border-[#E85D04]/70 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/40">
      {/* Product Image (4:3 camera-native ratio) */}
      <div
        onClick={() => onSelect(camera)}
        className="relative aspect-[4/3] bg-[#121418] overflow-hidden cursor-pointer"
      >
        <img
          src={imageUrl}
          alt={camera.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="px-2.5 py-1 rounded bg-[#0F1115]/90 border border-[#2A2F3A] text-white text-[11px] font-bold uppercase tracking-wider">
            {camera.brand}
          </span>
          {camera.average_rating && (
            <span className="px-2 py-1 rounded bg-[#0F1115]/90 border border-[#2A2F3A] text-[#F59E0B] text-[11px] font-bold flex items-center gap-1">
              <Star className="w-3 h-3 fill-current" />
              <span>{camera.average_rating}</span>
            </span>
          )}
        </div>

        {/* Availability Badge */}
        <div className="absolute bottom-3 right-3">
          {isAvailable ? (
            <span className="px-2.5 py-1 rounded-full bg-[#10B981]/20 border border-[#10B981]/50 text-[#10B981] text-[11px] font-semibold backdrop-blur-sm">
              Tersedia ({camera.available_units_count ?? 1} unit)
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-full bg-[#EF4444]/20 border border-[#EF4444]/50 text-[#EF4444] text-[11px] font-semibold backdrop-blur-sm">
              Sedang Tersewa
            </span>
          )}
        </div>
      </div>

      {/* Card Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3
            onClick={() => onSelect(camera)}
            className="font-bold text-white text-base leading-snug line-clamp-1 group-hover:text-[#E85D04] transition-colors cursor-pointer"
          >
            {camera.name}
          </h3>

          <p className="text-xs text-[#9CA3AF] line-clamp-2 mt-1.5 leading-relaxed">
            {camera.description || 'Kamera berkualitas profesional siap sewa.'}
          </p>

          <div className="mt-3 flex items-center gap-2 text-[11px] text-[#6B7280]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
            <span>Optik Terkalibrasi & Sensor Steril</span>
          </div>
        </div>

        {/* Price & Action */}
        <div className="mt-5 pt-4 border-t border-[#23272F] flex items-center justify-between gap-3">
          <div>
            <div className="text-[10px] text-[#9CA3AF] uppercase tracking-wider font-semibold">
              Harga Sewa
            </div>
            <div className="text-base font-extrabold text-white font-mono-tabular">
              Rp {camera.daily_price.toLocaleString('id-ID')}
              <span className="text-xs text-[#9CA3AF] font-normal"> /hari</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onSelect(camera)}
              className="p-2.5 rounded-lg bg-[#22262E] hover:bg-[#2C323D] text-[#D1D5DB] hover:text-white transition-colors"
              title="Lihat Detail Spesifikasi"
              aria-label={`Lihat detail ${camera.name}`}
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={() => onSelect(camera)}
              className="px-3.5 py-2 rounded-lg bg-[#E85D04] hover:bg-[#D9531E] text-white text-xs font-bold transition-colors shadow-sm focus-visible:ring-2 focus-visible:ring-white"
            >
              Sewa
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
