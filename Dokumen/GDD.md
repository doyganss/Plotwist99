# Game Design Document (GDD) — PLOTWIST 99

## 1. Informasi Umum
* **Judul Game:** PLOTWIST 99
* **Target Usia:** 7+ tahun
* **Genre:** Board Game / Party Game (Adaptasi Ular Tangga)
* **Mode Permainan:** Lokal Multiplayer (Pass-and-Play, 2–4 pemain dalam 1 perangkat)
* **Tujuan:** Menjadi pemain pertama yang mencapai kotak FINISH (setelah petak 99) dengan melewati seluruh rintangan dan menyelesaikan tantangan kartu.

## 2. Komponen Permainan
* **Papan Permainan:** Jalur berkelok 99 petak (dari START hingga FINISH) dengan 5 tangga, 6 tali, dan 2 Check Point.
* **Dadu:** 1 dadu 6 sisi (angka 1–6).
* **Bidak Pemain:** Penanda posisi unik untuk setiap pemain.
* **Dek Kartu:** Kartu Truth (Hijau), Kartu Dare (Kuning), dan Kartu Joker (Merah).

## 3. Jenis & Warna Petak
| Warna Petak | Kategori | Efek / Aksi Wajib |
| :--- | :--- | :--- |
| **Ungu (START)** | Titik Awal | Posisi awal semua pemain (indeks 0). Wajib dapat dadu 6 untuk keluar. |
| **Hijau** | Truth | Pemain mengambil 1 Kartu Truth dan wajib menjawab pertanyaannya. |
| **Kuning** | Dare | Pemain mengambil 1 Kartu Dare dan wajib melakukan tantangannya. |
| **Merah** | Joker | Pemain mengambil 1 Kartu Joker dan menjalankan instruksi khususnya. |
| **Oranye** | Check Point | Titik aman (petak 32 dan petak 58). Menyimpan progres aman pemain. |
| **Putih** | Netral / Jalur | Petak aman tanpa kartu tantangan (sebagian besar menjadi titik awal/akhir tangga dan tali). |
| **Ungu (FINISH)** | Garis Akhir | Titik kemenangan (indeks 100). |

## 4. Alur Permainan (Core Loop)
1. Setiap pemain memilih nama dan warna/ikon bidak.
2. Semua bidak memulai di kotak **START**.
3. Pemain melempar dadu secara bergantian sesuai urutan giliran.
4. **Aturan Keluar START:** Pemain wajib mendapatkan angka **6** untuk keluar dari START (masuk ke petak 1 atau maju sesuai aturan keluar; *lihat Edge Cases*).
5. Bidak berpindah maju sesuai angka dadu.
6. Sistem mengecek interaksi secara berurutan:
   a. Cek **Check Point** yang dilewati/diinjak -> perbarui `lastCheckpoint`.
   b. Cek **Tangga** (naik) atau **Tali** (turun).
   c. Cek **Tendangan Pemain** di petak pemberhentian akhir.
   d. Cek **Warna Petak** di pemberhentian akhir -> buka modal Kartu (Truth/Dare/Joker).
7. Giliran berpindah ke pemain berikutnya hingga ada yang mencapai **FINISH**.

## 5. Aturan Khusus
* **Tali (Turun):** Berhenti di petak pangkal tali memaksa bidak turun ke petak ujung bawah tali.
* **Tangga (Naik):** Berhenti di petak dasar tangga membawa bidak naik ke petak puncak tangga.
* **Check Point:** Terdapat di petak **32** dan **58**. Jika pemain melewati atau berhenti di petak ini, progres Check Point tersimpan.
* **Tendangan Pemain (Kick):** Jika Pemain A berhenti di petak yang sedang ditempati Pemain B, maka Pemain B ditendang mundur dengan kondisi:
  * Belum melewati Check Point -> kembali ke **START** (status terkunci, wajib dadu 6 untuk keluar).
  * Sudah melewati Check Point -> kembali ke **Check Point terakhir** yang dilewati (status terkunci, wajib dadu 6 untuk keluar).
  * Sedang berada tepat di Check Point -> tetap di **Check Point tersebut**, namun berstatus terkunci (wajib dadu 6 untuk melanjutkan perjalanan).
* **Akhir Permainan & Hukuman:** Pemain pertama yang mencapai FINISH adalah pemenang. Seluruh pemain lain yang belum mencapai FINISH wajib menjalankan hukuman akhir sesuai kesepakatan/instruksi sistem.

## 6. Edge Cases & Keputusan Sistem (Default)
*(Silakan ubah jika ada aturan spesifik lain yang diinginkan)*
* **Keluar dari START / Check Point Terkunci:** Saat mendapat dadu 6, bidak langsung aktif keluar (dari START ke petak 1, atau dari Check Point maju 6 langkah) dan giliran selesai.
* **Bonus Giliran Dadu 6:** Nonaktif secara default (1 kali lempar per giliran agar permainan tetap seimbang).
* **Aturan Masuk FINISH:** Pemain harus mendapatkan angka dadu yang pas atau melebihi petak 99 untuk langsung masuk FINISH (opsi alternatif: *bounce back* / memantul mundur jika kelebihan langkah, dapat diatur di pengaturan).
* **Efek Berantai Tali/Tangga:** Jika pemain turun tali dan mendarat di petak berwarna (misal tali 95 -> 48 Hijau), maka kartu warna petak tujuan tetap aktif.
```[cite: 1]