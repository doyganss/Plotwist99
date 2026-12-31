# UI/UX Specification & Asset Manifest — PLOTWIST 99

## 1. Identitas Visual & Palet Warna (Mengacu pada UI Referensi)
* **Background Utama:** Ungu Indigo (`#4B3BFF`)
* **Background Papan:** Lapisan ombak biru (`#1C5DB2`, `#3A8CE0`, `#6CB8F5`)
* **Warna Petak & Dek Kartu:**
  * **Truth (Hijau):** `#00B87C`
  * **Joker (Merah):** `#F04438`
  * **Dare (Kuning):** `#FFC436`
  * **Check Point (Oranye):** `#F28C38`
  * **Start / Finish (Ungu):** `#7A63FF`
  * **Petak Netral:** `#FFFFFF`
* **Tipografi:** Sans-serif tebal & bulat (*Geometric Bold*, seperti Poppins / Fredoka / Montserrat) dengan teks judul putih kapital: **PLOTWIST 99**.

## 2. Struktur Layar (Screens & Modals)
1. **Setup / Lobby Screen:**
   * Input jumlah pemain (2–4 pemain), nama pemain, dan pilihan warna/avatar bidak.
   * Tombol "Mulai Permainan" & tombol "Panduan Bermain".
2. **In-Game Screen (Layout Vertikal Sesuai Referensi):**
   * **Header:** Judul `PLOTWIST 99`, tombol Buku Panduan (ikon `?`), tombol Audio, dan tombol Reset.
   * **Player HUD Bar (Kompak):** Menampilkan giliran pemain aktif, posisi petak saat ini, indikator status (misal: badge *"Wajib Dadu 6"* saat di START/Check Point), dan tombol **Kocok Dadu**.
   * **Main Board Container:** Menampilkan gambar papan penuh dengan *overlay* bidak pemain yang bergerak di atasnya.
   * **Bottom Card Deck Area:** 3 kartu vertikal sejajar persis seperti referensi (**Truth** kiri, **Joker** tengah, **Dare** kanan). Kartu yang sesuai warna petak pendaratan akan menyala/berdenyut untuk diklik (atau otomatis terbuka).
3. **Card Challenge Modal:**
   * Muncul dengan animasi *flip* saat pemain berhenti di petak Hijau, Kuning, atau Merah.
   * Menampilkan isi pertanyaan/tantangan/instruksi kartu dan tombol **"Selesai / Lanjut Giliran"**.
4. **Event Toast / Banner:**
   * Notifikasi singkat saat: *Naik Tangga*, *Turun Tali*, *Tiba di Check Point*, atau *Menendang Pemain Lain*.
5. **Victory & Penalty Screen:**
   * Menampilkan pemenang yang mencapai FINISH.
   * Daftar pemain yang belum finish beserta tombol/daftar hukuman akhir sesuai aturan.

## 3. Daftar Aset yang Dibutuhkan
* **Gambar Papan:** `public/assets/board-plotwist99.png` (potongan area papan dari gambar referensi tanpa header dan kartu bawah).
* **Bidak Pemain:** SVG/PNG 4 bidak berbeda warna dengan *drop-shadow* agar kontras di atas petak warna-warni.
* **Dadu:** Komponen dadu animasi (CSS/SVG 6 sisi).
* **Audio / SFX (Opsional):** `dice-roll.mp3`, `step.mp3`, `ladder-up.mp3`, `rope-down.mp3`, `kick.mp3`, `card-flip.mp3`, `win.mp3`.

## 4. Ekspektasi Animasi
* **Langkah Bidak:** Melompat satu per satu per petak (`~250ms` per langkah), bukan langsung berpindah (*teleport*).
* **Tangga & Tali:** Transisi meluncur halus (`~600ms`) dari petak awal ke petak tujuan.
* **Tendangan:** Efek getar ringan (*shake*) pada bidak korban sebelum mundur ke START atau Check Point terakhir.
* **Bidak Bertumpuk:** Jika beberapa bidak berada di START atau Check Point yang sama, posisinya otomatis diberi *offset* kecil agar tidak saling menutupi.
```[cite: 1]

---

## Dokumen 4: `TECH_SPEC.md` (Technical Context)

```markdown
# Technical Specification — PLOTWIST 99 Web App

## 1. Tech Stack Rekomendasi
* **Frontend Framework:** React (Vite) atau HTML/CSS/JS Vanilla (Rekomendasi utama: **React + Vite + Tailwind CSS** agar pengelolaan *state* giliran, modal kartu, dan animasi jauh lebih rapi dan minim bug).
* **Animasi:** Framer Motion atau CSS Transitions untuk pergerakan koordinat bidak dan *card flip*.
* **Ikon:** Lucide React.
* **Target Perangkat:** Mobile-First Responsive (mengikuti orientasi vertikal pada desain UI referensi, namun tetap rapi dan terpusat di layar Desktop).

## 2. Struktur Folder Proyek
```text
plotwist-99/
├── public/
│   └── assets/
│       └── board-plotwist99.png
├── src/
│   ├── data/
│   │   ├── BOARD_MAP.json      # Data 99 petak, tangga, tali, checkpoint
│   │   └── CARDS.json          # Bank kartu Truth, Dare, dan Joker
│   ├── engine/
│   │   └── gameLogic.js        # Pure functions: aturan dadu, gerak, tendang, cek menang
│   ├── components/
│   │   ├── Board.jsx           # Render gambar papan + overlay bidak berbasis %
│   │   ├── PlayerToken.jsx     # Komponen bidak dengan animasi perpindahan
│   │   ├── DiceController.jsx  # Kontrol lempar dadu & indikator giliran
│   │   ├── CardDeckBar.jsx     # 3 kartu bawah (Truth, Joker, Dare)
│   │   ├── CardModal.jsx       # Popup isi tantangan kartu
│   │   └── SetupModal.jsx      # Layar pendaftaran pemain
│   ├── App.jsx
│   └── main.jsx