import React from 'react';
import { Camera, ShieldCheck, Clock, MapPin, Phone, Mail } from 'lucide-react';

interface FooterProps {
  onNavigate?: (page: string, param?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#061D33] border-t border-[#68899C]/35 text-[#CED9D8] text-sm pt-14 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-4 text-left">
            <button
              onClick={() => onNavigate?.('home')}
              className="flex items-center gap-3 text-left focus:outline-none"
            >
              <div className="w-9 h-9 rounded-lg bg-[#093552] border border-[#68899C]/40 flex items-center justify-center text-[#F6F5EE]">
                <Camera className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-[#F6F5EE] text-base tracking-tight">
                CAMERA RENTAL
              </span>
            </button>
            <p className="text-xs leading-relaxed text-[#CED9D8]">
              Platform penyewaan kamera, lensa, dan perlengkapan sinema profesional berlisensi di
              Jakarta. Unit terawat, sensor terkalibrasi, dan siap pakai untuk produksi Anda.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#093552] border border-[#68899C]/35 text-[11px] font-semibold text-[#10B981]">
              <ShieldCheck className="w-4 h-4" />
              <span>Jaminan Sensor Bersih 100%</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3 text-left">
            <h4 className="font-bold text-[#F6F5EE] text-xs uppercase tracking-wider">Katalog Sewa</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => onNavigate?.('catalog', 'mirrorless')}
                  className="hover:text-[#F6F5EE] transition-colors text-left"
                >
                  Kamera Mirrorless Full-Frame
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate?.('catalog', 'dslr')}
                  className="hover:text-[#F6F5EE] transition-colors text-left"
                >
                  Kamera DSLR Profesional
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate?.('catalog', 'cinema')}
                  className="hover:text-[#F6F5EE] transition-colors text-left"
                >
                  Kamera Sinema Profesional
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate?.('catalog', 'lensa')}
                  className="hover:text-[#F6F5EE] transition-colors text-left"
                >
                  Lensa Kamera & Telefoto
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate?.('how-it-works')}
                  className="hover:text-[#F6F5EE] transition-colors text-left"
                >
                  Panduan & Alur Sewa
                </button>
              </li>
            </ul>
          </div>

          {/* Store & Jam Operasional */}
          <div className="space-y-3 text-left">
            <h4 className="font-bold text-[#F6F5EE] text-xs uppercase tracking-wider">
              Lokasi Counter
            </h4>
            <div className="space-y-2 text-xs">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#68899C] shrink-0 mt-0.5" />
                <span>Jl. Contoh Alamat No. 123, Kota Anda 00000 (Data Dummy)</span>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-[#68899C] shrink-0 mt-0.5" />
                <span>Buka Setiap Hari: 08:00 - 21:00 WIB</span>
              </div>
            </div>
          </div>

          {/* Customer Service Contacts */}
          <div className="space-y-3 text-left">
            <h4 className="font-bold text-[#F6F5EE] text-xs uppercase tracking-wider">
              Layanan Bantuan
            </h4>
            <div className="space-y-2 text-xs">
              <a
                href="https://wa.me/6280000000000"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-[#10B981] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#68899C]" />
                <span>0800-0000-0000 (Contoh WhatsApp)</span>
              </a>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#68899C]" />
                <span>cs@example.com</span>
              </div>
              <p className="text-[11px] text-[#CED9D8]/80 pt-1">
                Layanan konsultasi pemilihan lensa & gear tersedia via WhatsApp selama jam
                operasional counter.
              </p>
            </div>
          </div>
        </div>

        {/* Copyright Bottom */}
        <div className="border-t border-[#68899C]/25 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#CED9D8]/80 gap-4">
          <div>
            &copy; {new Date().getFullYear()} PT Camera Rental Indonesia. Seluruh hak cipta
            dilindungi undang-undang.
          </div>
          <div className="flex items-center gap-6">
            <button
              onClick={() => onNavigate?.('terms')}
              className="hover:text-[#F6F5EE] transition-colors"
            >
              Ketentuan Layanan
            </button>
            <button
              onClick={() => onNavigate?.('terms')}
              className="hover:text-[#F6F5EE] transition-colors"
            >
              Pedoman Kerusakan & Denda
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
