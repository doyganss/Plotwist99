## Dokumen 5: `ROADMAP.md` (Phased Execution Roadmap)

```markdown
# Phased Execution Roadmap — PLOTWIST 99

Eksekusi pengembangan dibagi menjadi 5 fase berurutan. Setiap fase diselesaikan dan diuji sebelum lanjut ke fase berikutnya.

## Fase 1: Setup Proyek, Layout UI, & Pemetaan Papan
* Inisialisasi proyek React + Vite + Tailwind CSS.
* Implementasi layout vertikal sesuai desain UI referensi (background `#4B3BFF`, judul `PLOTWIST 99`, container gambar papan, dan 3 dek kartu Truth/Joker/Dare di bagian bawah).
* Integrasi `BOARD_MAP.json` dan render bidak di posisi `START` (0) serta pengujian penempatan bidak di beberapa titik sampel (petak 1, 32, 58, 99, FINISH).

## Fase 2: Setup Pemain, Dadu, & Pergerakan Dasar
* Buat layar *Lobby/Setup* untuk memilih 2–4 pemain dan warna bidak.
* Buat komponen Dadu dan alur giliran bergantian.
* Terapkan aturan **wajib dadu 6 untuk keluar dari START**.
* Terapkan animasi lompatan bidak langkah demi langkah (*step-by-step*) mengikuti urutan angka petak.

## Fase 3: Logika Inti (Tangga, Tali, Check Point, & Tendangan)
* Implementasi 5 tangga (`4->14`, `37->47`, `55->66`, `64->77`, `81->87`) dan 6 tali (`21->7`, `42->9`, `73->70`, `79->56`, `84->63`, `95->48`) beserta animasi transisinya.
* Implementasi penyimpanan progres **Check Point** saat melewati/berhenti di petak `32` dan `58`.
* Implementasi aturan **Tendangan Pemain** (kembali ke START atau Check Point terakhir) + status terkunci (*wajib dadu 6 untuk jalan lagi*).

## Fase 4: Sistem Kartu Interaktif (Truth, Dare, Joker)
* Buat file `CARDS.json` berisi kumpulan pertanyaan Truth, tantangan Dare, dan efek/instruksi Joker (ramah usia 7+).
* Hubungkan warna petak pendaratan dengan 3 dek kartu di bawah layar.
* Buat animasi *card flip* dan Modal Tantangan yang mengunci giliran sampai pemain menekan tombol selesai.

## Fase 5: Kondisi Menang, Hukuman, & Polishing
* Implementasi deteksi **FINISH** (pemenang pertama) dan tampilan layar kemenangan beserta daftar pemain yang wajib menerima hukuman.
* Tambahkan modal Buku Panduan (ringkasan aturan) di dalam game.
* Tambahkan penyimpanan otomatis (`localStorage`), efek suara (opsional), dan pengujian seluruh *edge cases* (tendangan di Check Point, rantai tali ke petak kartu, dan tampilan mobile/desktop).
```[cite: 1]

---

Sebelum kita mengeksekusi Fase 1, ada satu detail penting yang bisa langsung Anda lengkapi: apakah Anda sudah memiliki daftar isi kalimat untuk **Kartu Truth, Dare, dan Joker**, atau ingin saya buatkan contoh isi kartunya terlebih dahulu (usia 7+) saat masuk ke tahap *coding*?