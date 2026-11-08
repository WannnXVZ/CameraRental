import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { Camera, Category } from '../types';
import { CameraCard } from '../components/CameraCard';

interface HomePageProps {
  cameras: Camera[];
  categories: Category[];
  onSelectCamera: (camera: Camera) => void;
  onExploreCatalog: (categorySlug?: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  cameras,
  categories,
  onSelectCamera,
  onExploreCatalog,
}) => {
  const featuredCameras = cameras.slice(0, 4);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-16 lg:pt-16 lg:pb-24 border-b border-[#1F232B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#181B20] border border-[#2D333F] text-xs font-semibold text-[#D1D5DB]">
                <span className="w-2 h-2 rounded-full bg-[#E85D04] animate-pulse" />
                <span>Unit Siap Sewa Hari Ini di Jakarta</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.15]">
                Sewa Kamera & Lensa <span className="text-[#E85D04]">Standar Sinema</span> Tanpa
                Ribet
              </h1>

              <p className="text-base sm:text-lg text-[#9CA3AF] max-w-2xl leading-relaxed">
                Platform rental gear kamera profesional berlisensi di Jakarta. Sensor terkalibrasi
                steril, bodi prima bebas kendala, serta jaminan kelengkapan kit siap pakai untuk
                foto komersial dan produksi video Anda.
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  onClick={() => onExploreCatalog()}
                  className="px-6 py-3.5 rounded-xl bg-[#E85D04] hover:bg-[#D9531E] text-white font-bold text-sm flex items-center gap-2.5 transition-all shadow-lg shadow-[#E85D04]/25 focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>Lihat Katalog Gear</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onExploreCatalog('cinema')}
                  className="px-6 py-3.5 rounded-xl bg-[#181B20] hover:bg-[#22262E] border border-[#2A2F3A] hover:border-[#E85D04] text-white font-bold text-sm transition-colors"
                >
                  Kamera Sinema Full-Frame
                </button>
              </div>

              {/* Real Value Pillars */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#23272F]">
                <div>
                  <div className="font-extrabold text-lg text-white font-mono-tabular">100%</div>
                  <div className="text-xs text-[#9CA3AF] mt-0.5">Sensor Steril Bebas Debu</div>
                </div>
                <div>
                  <div className="font-extrabold text-lg text-white font-mono-tabular">
                    2 Cabang
                  </div>
                  <div className="text-xs text-[#9CA3AF] mt-0.5">
                    Pickup Counter Senayan & Jaksel
                  </div>
                </div>
                <div>
                  <div className="font-extrabold text-lg text-white font-mono-tabular">Instant</div>
                  <div className="text-xs text-[#9CA3AF] mt-0.5">Antar Kurir Ekspres Jakarta</div>
                </div>
              </div>
            </div>

            {/* Right Hero Camera Showcase (Sony A7 IV Featured) */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-2xl bg-[#14171D] border border-[#2A2F3A] p-4 sm:p-6 shadow-2xl overflow-hidden group">
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#0A0C0E] relative">
                  <img
                    src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80"
                    alt="Sony Alpha A7 IV Kamera Unggulan"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 px-3 py-1 rounded bg-black/80 backdrop-blur-md border border-white/10 text-white text-xs font-bold uppercase">
                    Gear Pilihan Minggu Ini
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-white text-base">Sony Alpha A7 IV Body</h3>
                    <div className="text-xs text-[#9CA3AF]">
                      33MP Full-Frame &bull; 4K 60p 10-Bit
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-[#9CA3AF]">Mulai dari</div>
                    <div className="text-base font-extrabold text-[#E85D04] font-mono-tabular">
                      Rp 350.000<span className="text-xs text-[#9CA3AF]">/hari</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    const a7 = cameras.find((c) => c.slug === 'sony-alpha-a7-iv') || cameras[0];
                    if (a7) onSelectCamera(a7);
                  }}
                  className="w-full mt-4 py-2.5 rounded-lg bg-[#22262E] hover:bg-[#E85D04] text-white text-xs font-bold transition-colors"
                >
                  Cek Ketersediaan & Booking
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Pills Quick Filter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Kategori Perlengkapan</h2>
            <p className="text-xs text-[#9CA3AF] mt-1">
              Pilih sesuai kebutuhan fotografi, komersial, atau film
            </p>
          </div>
          <button
            onClick={() => onExploreCatalog()}
            className="text-xs font-semibold text-[#E85D04] hover:underline flex items-center gap-1"
          >
            <span>Semua Kategori</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {categories
            .filter((c) => c.slug !== 'all')
            .map((cat) => (
              <button
                key={cat.id}
                onClick={() => onExploreCatalog(cat.slug)}
                className="p-5 rounded-xl bg-[#181B20] border border-[#2A2F3A] hover:border-[#E85D04] text-left transition-all hover:-translate-y-0.5 group"
              >
                <div className="font-bold text-white text-sm group-hover:text-[#E85D04] transition-colors">
                  {cat.name}
                </div>
                <div className="text-xs text-[#9CA3AF] mt-1">Lihat gear tersedia &rarr;</div>
              </button>
            ))}
        </div>
      </section>

      {/* Popular Gear Spotlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Gear Kamera Paling Populer
            </h2>
            <p className="text-xs text-[#9CA3AF] mt-1">
              Koleksi terfavorit untuk dokumentasi wedding, iklan, dan film pendek
            </p>
          </div>
          <button
            onClick={() => onExploreCatalog()}
            className="hidden sm:flex items-center gap-1 text-xs font-bold text-[#E85D04] hover:underline"
          >
            <span>Buka Seluruh Katalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredCameras.map((camera) => (
            <CameraCard key={camera.id} camera={camera} onSelect={onSelectCamera} />
          ))}
        </div>
      </section>

      {/* How it Works / 3 Langkah Sewa */}
      <section className="bg-[#14171D] border-y border-[#23272F] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12">
          <div className="max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Alur Sewa Praktis & Transparan
            </h2>
            <p className="text-xs sm:text-sm text-[#9CA3AF]">
              Dirancang untuk kemudahan para kreator di lapangan tanpa birokrasi berbelit
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            <div className="p-6 rounded-2xl bg-[#181B20] border border-[#2A2F3A] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#E85D04]/15 border border-[#E85D04]/40 text-[#E85D04] font-extrabold text-lg flex items-center justify-center font-mono-tabular">
                01
              </div>
              <h3 className="text-base font-bold text-white">Pilih Gear & Tanggal</h3>
              <p className="text-xs text-[#9CA3AF] leading-relaxed">
                Tentukan model kamera, lensa, dan durasi sewa di kalender ketersediaan real-time
                tanpa khawatir bentrok jadwal.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#181B20] border border-[#2A2F3A] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#E85D04]/15 border border-[#E85D04]/40 text-[#E85D04] font-extrabold text-lg flex items-center justify-center font-mono-tabular">
                02
              </div>
              <h3 className="text-base font-bold text-white">Verifikasi Cepat & Bayar</h3>
              <p className="text-xs text-[#9CA3AF] leading-relaxed">
                Unggah foto KTP jaminan dan bukti transfer bank. Admin memverifikasi pesanan Anda
                dalam hitungan menit.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#181B20] border border-[#2A2F3A] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#E85D04]/15 border border-[#E85D04]/40 text-[#E85D04] font-extrabold text-lg flex items-center justify-center font-mono-tabular">
                03
              </div>
              <h3 className="text-base font-bold text-white">Ambil atau Antar Kurir</h3>
              <p className="text-xs text-[#9CA3AF] leading-relaxed">
                Ambil unit langsung di counter Senayan atau pilih pengantaran kurir ekspres ke
                studio dan lokasi syuting Anda.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
