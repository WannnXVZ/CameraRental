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
      <section className="relative overflow-hidden pt-8 pb-16 lg:pt-16 lg:pb-24 border-b border-[#68899C]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#093552] border border-[#68899C]/40 text-xs font-semibold text-[#CED9D8]">
                <span className="w-2 h-2 rounded-full bg-[#D90B1A] animate-pulse" />
                <span>Unit Siap Sewa Hari Ini di Jakarta</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-[#F6F5EE] tracking-tight leading-[1.15]">
                Sewa Kamera & Lensa <span className="text-[#CED9D8]">Standar Sinema</span> Tanpa
                Ribet
              </h1>

              <p className="text-base sm:text-lg text-[#CED9D8] max-w-2xl leading-relaxed">
                Platform rental gear kamera profesional berlisensi di Jakarta. Sensor terkalibrasi
                steril, bodi prima bebas kendala, serta jaminan kelengkapan kit siap pakai untuk
                foto komersial dan produksi video Anda.
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  onClick={() => onExploreCatalog()}
                  className="px-6 py-3.5 rounded-xl bg-[#D90B1A] hover:bg-[#8F101B] text-[#F6F5EE] font-bold text-sm flex items-center gap-2.5 transition-all shadow-lg shadow-[#D90B1A]/25 focus-visible:ring-2 focus-visible:ring-[#F6F5EE]"
                >
                  <span>Lihat Katalog Gear</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onExploreCatalog('cinema')}
                  className="px-6 py-3.5 rounded-xl bg-[#093552] hover:bg-[#093552]/80 border border-[#68899C]/50 hover:border-[#CED9D8] text-[#F6F5EE] font-bold text-sm transition-colors"
                >
                  Kamera Sinema Full-Frame
                </button>
              </div>

              {/* Real Value Pillars */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#68899C]/30">
                <div>
                  <div className="font-extrabold text-lg text-[#F6F5EE] font-mono-tabular">100%</div>
                  <div className="text-xs text-[#CED9D8] mt-0.5">Sensor Steril Bebas Debu</div>
                </div>
                <div>
                  <div className="font-extrabold text-lg text-[#F6F5EE] font-mono-tabular">
                    2 Cabang
                  </div>
                  <div className="text-xs text-[#CED9D8] mt-0.5">
                    Pickup Counter Toko Utama (Data Dummy)
                  </div>
                </div>
                <div>
                  <div className="font-extrabold text-lg text-[#F6F5EE] font-mono-tabular">Instant</div>
                  <div className="text-xs text-[#CED9D8] mt-0.5">Antar Kurir Ekspres Jakarta</div>
                </div>
              </div>
            </div>

            {/* Right Hero Camera Showcase (Sony A7 IV Featured) */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-2xl bg-[#093552] border border-[#68899C]/40 p-4 sm:p-6 shadow-2xl overflow-hidden group">
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#061D33] relative">
                  <img
                    src="https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/Sony_A7_IV_%28ILCE-7M4%29_-_by_Henry_S%C3%B6derlund_%2851739988735%29.jpg/960px-Sony_A7_IV_%28ILCE-7M4%29_-_by_Henry_S%C3%B6derlund_%2851739988735%29.jpg"
                    alt="Sony Alpha A7 IV Kamera Unggulan"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 px-3 py-1 rounded bg-[#061D33]/85 backdrop-blur-md border border-[#68899C]/40 text-[#F6F5EE] text-xs font-bold uppercase">
                    Gear Pilihan Minggu Ini
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-[#F6F5EE] text-base">Sony Alpha A7 IV Body</h3>
                    <div className="text-xs text-[#CED9D8]">
                      33MP Full-Frame &bull; 4K 60p 10-Bit
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-[#CED9D8]">Mulai dari</div>
                    <div className="text-base font-extrabold text-[#F6F5EE] font-mono-tabular">
                      Rp 350.000<span className="text-xs text-[#CED9D8]">/hari</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    const a7 = cameras.find((c) => c.slug === 'sony-alpha-a7-iv') || cameras[0];
                    if (a7) onSelectCamera(a7);
                  }}
                  className="w-full mt-4 py-2.5 rounded-lg bg-[#D90B1A] hover:bg-[#8F101B] text-[#F6F5EE] text-xs font-bold transition-colors"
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
            <h2 className="text-2xl font-bold text-[#F6F5EE] tracking-tight">Kategori Perlengkapan</h2>
            <p className="text-xs text-[#CED9D8] mt-1">
              Pilih sesuai kebutuhan fotografi, komersial, atau film
            </p>
          </div>
          <button
            onClick={() => onExploreCatalog()}
            className="text-xs font-semibold text-[#CED9D8] hover:text-[#F6F5EE] hover:underline flex items-center gap-1"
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
                className="p-5 rounded-xl bg-[#093552] border border-[#68899C]/35 hover:border-[#CED9D8] text-left transition-all hover:-translate-y-0.5 group"
              >
                <div className="font-bold text-[#F6F5EE] text-sm group-hover:text-[#CED9D8] transition-colors">
                  {cat.name}
                </div>
                <div className="text-xs text-[#CED9D8]/85 mt-1">Lihat gear tersedia &rarr;</div>
              </button>
            ))}
        </div>
      </section>

      {/* Popular Gear Spotlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-[#F6F5EE] tracking-tight">
              Gear Kamera Paling Populer
            </h2>
            <p className="text-xs text-[#CED9D8] mt-1">
              Koleksi terfavorit untuk dokumentasi wedding, iklan, dan film pendek
            </p>
          </div>
          <button
            onClick={() => onExploreCatalog()}
            className="hidden sm:flex items-center gap-1 text-xs font-bold text-[#CED9D8] hover:text-[#F6F5EE] hover:underline"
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
      <section className="bg-[#093552]/55 border-y border-[#68899C]/30 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12">
          <div className="max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#F6F5EE]">
              Alur Sewa Praktis & Transparan
            </h2>
            <p className="text-xs sm:text-sm text-[#CED9D8]">
              Dirancang untuk kemudahan para kreator di lapangan tanpa birokrasi berbelit
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            <div className="p-6 rounded-2xl bg-[#093552] border border-[#68899C]/35 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#061D33] border border-[#68899C]/50 text-[#F6F5EE] font-extrabold text-lg flex items-center justify-center font-mono-tabular">
                01
              </div>
              <h3 className="text-base font-bold text-[#F6F5EE]">Pilih Gear & Tanggal</h3>
              <p className="text-xs text-[#CED9D8] leading-relaxed">
                Tentukan model kamera, lensa, dan durasi sewa di kalender ketersediaan real-time
                tanpa khawatir bentrok jadwal.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#093552] border border-[#68899C]/35 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#061D33] border border-[#68899C]/50 text-[#F6F5EE] font-extrabold text-lg flex items-center justify-center font-mono-tabular">
                02
              </div>
              <h3 className="text-base font-bold text-[#F6F5EE]">Verifikasi Cepat & Bayar</h3>
              <p className="text-xs text-[#CED9D8] leading-relaxed">
                Unggah foto KTP jaminan dan bukti transfer bank. Admin memverifikasi pesanan Anda
                dalam hitungan menit.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#093552] border border-[#68899C]/35 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#061D33] border border-[#68899C]/50 text-[#F6F5EE] font-extrabold text-lg flex items-center justify-center font-mono-tabular">
                03
              </div>
              <h3 className="text-base font-bold text-[#F6F5EE]">Ambil atau Antar Kurir</h3>
              <p className="text-xs text-[#CED9D8] leading-relaxed">
                Ambil unit langsung di counter toko atau pilih pengantaran kurir ekspres ke
                studio dan lokasi syuting Anda.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
