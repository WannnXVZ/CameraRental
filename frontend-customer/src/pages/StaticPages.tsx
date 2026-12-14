import React from 'react';
import {
  Calendar,
  CreditCard,
  Building,
  CheckCircle,
  ShieldCheck,
  Clock,
  ArrowRight,
  FileText,
} from 'lucide-react';

interface StaticPagesProps {
  onExploreCatalog: () => void;
}

export const HowItWorksPage: React.FC<StaticPagesProps> = ({ onExploreCatalog }) => {
  const steps = [
    {
      num: '01',
      title: 'Pilih Gear & Tentukan Jadwal',
      desc: 'Cari kamera mirrorless, lensa prime/zoom, atau rigging sinema di katalog. Masukkan tanggal mulai dan selesai; sistem kami menghitung durasi hari sewa inklusif secara otomatis.',
      icon: Calendar,
    },
    {
      num: '02',
      title: 'Checkout & Kunci Alokasi Unit',
      desc: 'Pilih serah terima di Counter Toko (gratis) atau pengiriman kurir. Lakukan pembayaran via Virtual Account atau QRIS dan unggah dokumen KTP untuk verifikasi cepat.',
      icon: CreditCard,
    },
    {
      num: '03',
      title: 'Pemeriksaan Bersama & Serah Terima',
      desc: 'Saat serah terima, tim kami mendemonstrasikan kebersihan sensor, shutter count, dan kelengkapan baterai. Catatan kondisi dicatat digital untuk transparansi penuh.',
      icon: Building,
    },
    {
      num: '04',
      title: 'Pengembalian & Jaminan Selesai',
      desc: 'Kembalikan unit tepat waktu sesuai jadwal booking. Tim QC memeriksa kondisi fisik dalam 10 menit, dan status sewa Anda langsung ditutup selesai.',
      icon: CheckCircle,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#093552] border border-[#68899C]/40 text-xs font-semibold text-[#CED9D8]">
          <ShieldCheck className="w-4 h-4 text-[#CED9D8]" />
          <span>Panduan Lengkap Penyewaan</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#F6F5EE] tracking-tight">
          Cara Sewa Kamera & Lensa Tanpa Ribet
        </h1>
        <p className="text-sm sm:text-base text-[#CED9D8] leading-relaxed">
          Dirancang untuk fotografer, videografer, dan rumah produksi yang mengutamakan ketepatan
          waktu, kebersihan optik sensor, dan transparansi kondisi unit.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {steps.map((st) => (
          <div
            key={st.num}
            className="p-6 rounded-2xl bg-[#093552] border border-[#68899C]/35 space-y-4 relative overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-[#061D33] border border-[#68899C]/40 flex items-center justify-center text-[#F6F5EE]">
                <st.icon className="w-5 h-5" />
              </div>
              <span className="font-mono-tabular text-2xl font-black text-[#68899C]/50">{st.num}</span>
            </div>
            <h2 className="text-lg font-bold text-[#F6F5EE]">{st.title}</h2>
            <p className="text-xs sm:text-sm text-[#CED9D8] leading-relaxed">{st.desc}</p>
          </div>
        ))}
      </div>

      <div className="bg-[#093552] rounded-2xl border border-[#68899C]/35 p-8 text-center space-y-4">
        <h2 className="text-xl font-bold text-[#F6F5EE]">Siap Untuk Produksi Kreatif Anda?</h2>
        <p className="text-xs sm:text-sm text-[#CED9D8] max-w-md mx-auto">
          Cek ketersediaan unit bodi kamera Sony, Canon, Fujifilm, dan lensa sinema hari ini.
        </p>
        <button
          onClick={onExploreCatalog}
          className="px-6 py-3 rounded-xl bg-[#D90B1A] hover:bg-[#8F101B] text-[#F6F5EE] font-bold text-sm inline-flex items-center gap-2 transition-colors shadow-lg shadow-[#D90B1A]/20"
        >
          <span>Jelajahi Katalog Gear</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export const TermsPage: React.FC<StaticPagesProps> = ({ onExploreCatalog }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10 text-left">
      <div className="space-y-3 pb-6 border-b border-[#68899C]/30">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#CED9D8]">
          <FileText className="w-4 h-4 text-[#68899C]" />
          <span>Kebijakan Resmi Layanan</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F6F5EE] tracking-tight">
          Syarat & Ketentuan Penyewaan Gear
        </h1>
        <p className="text-xs text-[#CED9D8]">
          Berlaku untuk seluruh transaksi sewa gear di platform Camera Rental Indonesia per November
          2026.
        </p>
      </div>

      <div className="space-y-8 text-xs sm:text-sm leading-relaxed text-[#CED9D8]">
        {/* Section 1 */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-[#F6F5EE] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#D90B1A]" />
            1. Syarat Identitas & Jaminan (Guarantee Deposit)
          </h2>
          <p className="text-[#CED9D8]">
            Penyewa wajib merupakan Warga Negara Indonesia berusia minimal 18 tahun dengan e-KTP
            asli yang masih berlaku, atau WNA pemegang paspor resmi.
          </p>
          <ul className="list-disc list-inside space-y-1 text-[#CED9D8] pl-2">
            <li>
              KTP fisik asli wajib ditunjukkan dan dititipkan sebagai jaminan selama masa sewa
              berjalan.
            </li>
            <li>Nama pada KTP harus sesuai dengan nama rekening bank pengirim pembayaran.</li>
            <li>
              Untuk produksi skala korporat / PT, dapat menyertakan Surat Perintah Kerja (PO) resmi
              bertanda tangan pimpinan.
            </li>
          </ul>
        </section>

        {/* Section 2 */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-[#F6F5EE] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#D90B1A]" />
            2. Periode Sewa & Ketentuan Keterlambatan (Overdue)
          </h2>
          <p className="text-[#CED9D8]">
            Satu hari sewa dihitung 24 jam kalender mulai pukul 09:00 WIB hari pertama hingga pukul
            09:00 WIB hari pengembalian, dengan toleransi keterlambatan maksimal 60 menit.
          </p>
          <div className="p-4 rounded-xl bg-[#093552] border border-[#68899C]/35 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-[#F6F5EE]">
              <Clock className="w-4 h-4 text-[#68899C]" />
              <span>Denda Keterlambatan:</span>
            </div>
            <p className="text-xs text-[#CED9D8]">
              Keterlambatan melebihi 60 menit tanpa konfirmasi tertulis dikenakan denda proporsional
              sebesar 10% dari tarif harian per jam, atau 100% tarif harian jika melebihi 6 jam
              keterlambatan.
            </p>
          </div>
        </section>

        {/* Section 3 */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-[#F6F5EE] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#D90B1A]" />
            3. Kondisi Unit & Tanggung Jawab Kerusakan
          </h2>
          <p className="text-[#CED9D8]">
            Sebelum diserahterimakan, unit diuji bersama oleh tim teknis dan penyewa:
          </p>
          <ul className="list-disc list-inside space-y-1 text-[#CED9D8] pl-2">
            <li>
              Sensor optik telah dibersihkan steril dengan swab optik bebas jamur dan noda debu.
            </li>
            <li>
              Segel garansi pada baut dan bodi tidak boleh dirusak atau dibuka secara mandiri.
            </li>
            <li>
              Kerusakan akibat kelalaian operasional (terjatuh, terkena air/pasir laut, lensa
              tergores) wajib diganti biaya servis resmi atau nilai penggantian (Replacement Value)
              yang tertera pada invoice.
            </li>
          </ul>
        </section>

        {/* Section 4 */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-[#F6F5EE] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#D90B1A]" />
            4. Kebijakan Pembatalan
          </h2>
          <p className="text-[#CED9D8]">
            Pembatalan booking dapat dilakukan secara mandiri sebelum pembayaran diverifikasi.
            Pembatalan setelah pembayaran diverifikasi dikenakan biaya administrasi pelepasan stok
            sebesar 15% dari total sewa.
          </p>
        </section>
      </div>

      <div className="pt-6 border-t border-[#68899C]/30 flex justify-between items-center">
        <span className="text-xs text-[#CED9D8]/80">
          Camera Rental Indonesia • Operational Division
        </span>
        <button
          onClick={onExploreCatalog}
          className="px-5 py-2.5 rounded-xl bg-[#D90B1A] hover:bg-[#8F101B] text-[#F6F5EE] text-xs font-bold transition-colors"
        >
          Lihat Gear Tersedia
        </button>
      </div>
    </div>
  );
};
