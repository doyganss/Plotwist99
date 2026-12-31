import React from 'react';
import { X, BookOpen, Dices, ArrowUpRight, Flag, Swords, Trophy } from 'lucide-react';

const TILE_LEGEND = [
  {
    color: '#7A63FF',
    name: 'START & FINISH',
    desc: 'Titik awal permainan (0) dan garis akhir kemenangan (100).',
  },
  {
    color: '#00B87C',
    name: 'Truth (Hijau)',
    desc: 'Ambil 1 Kartu Truth seputar belajar & sekolah, lalu jawab dengan jujur.',
  },
  {
    color: '#FFC436',
    name: 'Dare (Kuning)',
    desc: 'Ambil 1 Kartu Dare berupa kuis pilihan ganda: jawaban benar maju beberapa petak, salah mundur 3 petak.',
  },
  {
    color: '#F04438',
    name: 'Joker (Merah)',
    desc: 'Ambil 1 Kartu Joker berisi efek keuntungan atau kerugian (maju/mundur, tukar posisi, perisai, radar, kartu simpanan, dll).',
  },
  {
    color: '#F28C38',
    name: 'Check Point (Oranye)',
    desc: 'Terdapat di Petak 32 & 58. Menyimpan titik aman saat dilewati atau diinjak.',
  },
  {
    color: '#FFFFFF',
    border: true,
    name: 'Netral (Putih)',
    desc: 'Petak aman tanpa kartu tantangan (umumnya awal/akhir tangga & tali).',
  },
];

/**
 * Modal Buku Panduan Lengkap PLOTWIST 99 (dibuka dari ikon ? di Header maupun Lobby).
 */
export default function GuideModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
      className="fixed inset-0 z-[70] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white text-slate-900 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden border-2 border-white/80 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Buku Panduan */}
        <div className="bg-[#4B3BFF] px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#FFC436]" />
            <h2 id="guide-modal-title" className="text-base sm:text-lg font-extrabold">
              Buku Panduan — PLOTWIST 99
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Buku Panduan"
            className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Isi Aturan Main */}
        <div className="p-4 sm:p-5 space-y-4 max-h-[68dvh] overflow-y-auto text-xs sm:text-[13px] text-slate-700">
          {/* 1. Aturan Dadu 6 */}
          <div className="p-3 rounded-2xl bg-indigo-50/80 border border-indigo-100 space-y-1">
            <div className="flex items-center gap-1.5 font-extrabold text-[#4B3BFF]">
              <Dices className="w-4 h-4" />
              <span>Aturan Wajib Dadu 6</span>
            </div>
            <p className="leading-relaxed">
              Semua bidak mulai di <strong>START</strong> dan wajib mendapat <strong>dadu 6</strong> untuk keluar ke Petak 1. Jika bidak terkunci di Check Point akibat ditendang, pemain juga wajib mendapat <strong>dadu 6</strong> untuk kembali melangkah maju.
            </p>
          </div>

          {/* 2. Jenis & Warna Petak */}
          <div className="space-y-2">
            <h3 className="font-extrabold text-slate-900 uppercase tracking-wide text-xs">
              Arti Warna Petak & Kartu
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {TILE_LEGEND.map((item) => (
                <div
                  key={item.name}
                  className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80"
                >
                  <span
                    style={{ backgroundColor: item.color }}
                    className={`w-4 h-4 rounded-md shrink-0 mt-0.5 shadow-sm ${
                      item.border ? 'border border-slate-300' : ''
                    }`}
                  />
                  <div className="leading-snug">
                    <div className="font-extrabold text-slate-900 text-xs">
                      {item.name}
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5">
                      {item.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Tangga, Tali, Check Point, & Tendangan */}
          <div className="space-y-2">
            <h3 className="font-extrabold text-slate-900 uppercase tracking-wide text-xs">
              Aturan Rintangan & Interaksi
            </h3>

            <div className="space-y-2">
              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/70">
                <ArrowUpRight className="w-4 h-4 text-[#00B87C] shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Tangga (5) & Tali (6):</strong> Berhenti di dasar tangga membawa bidak meluncur naik; berhenti di pangkal tali membuat bidak meluncur turun (warna petak tujuan tetap mengaktifkan kartu!).
                </p>
              </div>

              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-orange-50/80 border border-orange-200/70">
                <Flag className="w-4 h-4 text-[#F28C38] shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Check Point (Petak 32 & 58):</strong> Melewati atau berhenti di petak ini menyimpan titik aman progresmu dari risiko kembali ke START.
                </p>
              </div>

              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-rose-50/80 border border-rose-200/70">
                <Swords className="w-4 h-4 text-[#F04438] shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Tendangan Pemain (Kick):</strong> Berhenti di petak yang sedang ditempati pemain lain (selain START) akan menendang lawan tersebut kembali ke <strong>START</strong> (bila belum punya Check Point) atau ke <strong>Check Point terakhir</strong> dalam status terkunci (wajib dadu 6).
                </p>
              </div>

              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/80">
                <Trophy className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Menang & Hukuman Akhir:</strong> Pemain pertama yang mencapai kotak <strong>FINISH</strong> menjadi pemenang, dan seluruh pemain lain yang belum finish wajib menjalankan <strong>Hukuman Akhir</strong>!
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/70 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-[#4B3BFF] hover:bg-[#3f30e0] text-white text-xs font-extrabold transition active:scale-95 cursor-pointer"
          >
            Siap Bermain!
          </button>
        </div>
      </div>
    </div>
  );
}
