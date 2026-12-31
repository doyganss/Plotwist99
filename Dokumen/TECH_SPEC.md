Dokumen 4: `TECH_SPEC.md` (Technical Context)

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