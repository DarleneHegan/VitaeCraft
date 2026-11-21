# Product Requirements Document (PRD): ATS CV Generator

## 1. Ringkasan Produk & Tujuan
* **Tujuan Utama:** Menyediakan aplikasi web pembuat CV berbasis template ATS-friendly satu kolom milik pemilik aplikasi, sehingga pengguna cukup mengisi form terstruktur tanpa perlu merapikan layout manual (seperti di Canva) dan dapat langsung mengunduh hasilnya dalam format **PDF** dan **DOCX**.
* **Prinsip Arsitektur (*Stateless & Zero-Cost*):** Aplikasi berjalan 100% di sisi klien (*client-side* di browser pengguna) tanpa database, tanpa autentikasi/login, dan tanpa penyimpanan data pengguna di server. Aplikasi di-deploy secara gratis di **Vercel**.
* **Non-Goals (Batasan Ruang Lingkup):**
  * Tidak ada sistem akun pengguna, riwayat CV di cloud, atau panel admin backend.
  * Tidak ada pilihan multi-template atau kustomisasi warna/font bebas (layout dikunci mengikuti standar template pemilik agar hasil selalu rapi dan konsisten).

---

## 2. Stack Teknologi & Arsitektur
* **Framework:** Next.js (App Router) + TypeScript + Tailwind CSS.
* **PDF Generation (Client-Side):** `@react-pdf/renderer` — merender dokumen A4 secara presisi di browser dengan kontrol tipografi, margin, dan *page break* yang konsisten.
* **DOCX Generation (Client-Side):** `docx` + `file-saver` — membangun struktur dokumen Word asli (menggunakan *right-aligned tab stops* untuk tanggal agar rata kanan rapi di Microsoft Word dan Google Docs).
* **State Management:** React State (`useState` / `useReducer`) dengan sinkronisasi sementara ke `localStorage` browser pengguna (agar isian tidak hilang jika halaman tidak sengaja ter-refresh).
* **Deployment:** Vercel (Static/Client build, nol *serverless function* berat).

---

## 3. Spesifikasi Template & Struktur Bagian CV
Seluruh dokumen menggunakan layout **1 kolom ATS-friendly (kertas A4)**, font sans-serif bersih (Calibri/Arial/Inter), margin proporsional, dan judul setiap bagian ditulis **UPPERCASE BOLD** dengan garis bawah penuh (*full-width horizontal divider*).

### A. Bagian Wajib (Selalu Aktif)
1. **Headline & Kontak**
   * **Nama Lengkap (Wajib):** Dirender rata tengah, UPPERCASE, Bold.
   * **Baris Kontak (Opsional Parsial):** Terdiri dari 4 input (`No. HP`, `Email`, `LinkedIn`, `Portfolio`). Dirender rata tengah dalam satu baris di bawah nama. Hanya kolom yang diisi yang ditampilkan, dipisahkan otomatis dengan tanda ` | `.
2. **Work Experience**
   * Berupa daftar entri dinamis (*Tambah / Hapus Pengalaman*).
   * **Field per entri:** Nama Perusahaan (Bold), Jabatan/Role (Italic), Rentang Periode (rata kanan, misal: `Mei 2026 - Present`), dan daftar *bullet points* jobdesk yang dapat ditambah/dihapus.
3. **Education**
   * Berupa daftar entri dinamis (*Tambah / Hapus Pendidikan*).
   * **Field per entri:** Nama Institusi & Jurusan (Bold, kiri), Rentang Tahun (rata kanan, misal: `Aug 2023 - Present`), IPK / GPA (opsional), dan baris keterangan/prestasi tambahan (opsional).

### B. Bagian Opsional (Aktif/Nonaktif via Checkbox)
Pengguna dapat mencentang bagian mana saja yang ingin disertakan ke dalam CV:
1. **Summary:** 1 kolom *textarea* untuk ringkasan profil profesional.
2. **Projects:** Entri dinamis berisi Nama Proyek (Bold), Rentang Tanggal (rata kanan), dan daftar *bullet points* deskripsi/hasil proyek.
3. **Organization Experience:**
   * Entri dinamis berisi Nama Organisasi (Bold), Jabatan (Italic), Rentang Tanggal (rata kanan), dan *bullet points*.
   * **Opsi Gabung (*Merge Toggle*):** Terdapat checkbox khusus **"Gabungkan ke dalam Work Experience"**. Jika dicentang, judul bagian `ORGANIZATION EXPERIENCE` disembunyikan dan seluruh entrinya otomatis digabungkan di bawah bagian `WORK EXPERIENCE`.
4. **Competition Experience:** Entri dinamis ringkas berisi Pencapaian & Nama Kompetisi (kiri) dan Tahun (rata kanan).
5. **Certification:** Entri dinamis ringkas berisi Penerbit & Nama Sertifikat (kiri) dan Bulan/Tahun (rata kanan).
6. **Skills (Grouped Tech Stack):**
   * Entri grup dinamis (*Tambah / Hapus Kategori Skill*).
   * **Field per grup:** Nama Kategori (misal: `Data Analysis`, `Data Engineering`, `Soft Skills`) dan Daftar Skill (teks dipisah koma).
   * **Format Render:** `**Nama Kategori:** Skill 1, Skill 2, Skill 3`.

---

## 4. Alur Pengguna & Antarmuka (UI/UX)
* **Tata Letak Desktop (*Split-Screen*):**
  * **Panel Kiri (50% - Editor Form):** Form terstruktur per bagian dalam bentuk kartu (*accordion/card*) yang rapi. Bagian opsional memiliki *checkbox* di header kartu untuk mengaktifkan/menonaktifkan input dan output-nya.
  * **Panel Kanan (50% - Live Preview & Action Bar):** Menampilkan pratinjau visual kertas A4 yang diperbarui secara *real-time* saat user mengetik, disertai toolbar di bagian atas berisi tombol **Download PDF** dan **Download DOCX**.
* **Tata Letak Mobile:** Tab switcher antara mode **"Edit Form"** dan **"Preview CV"**, dengan tombol unduh tetap mudah diakses di bagian atas/bawah.
* **Validasi Unduhan:** Tombol unduh memeriksa apakah field wajib minimal (Nama Lengkap, minimal 1 Work Experience, minimal 1 Education) sudah terisi; jika belum, munculkan pesan peringatan singkat pada kolom yang kosong.

---

## 5. Keputusan Default yang Disertakan
1. **Pre-filled Sample Data:** Saat pertama kali dibuka, form otomatis terisi contoh data siap pakai agar pengguna langsung melihat bentuk CV jadinya di panel *Live Preview*. Disediakan tombol **"Kosongkan Semua Form"** di bagian atas editor agar pengguna bisa langsung menghapus contoh dan mengisi datanya sendiri dengan satu klik.
2. **Penamaan File Otomatis:** File yang diunduh otomatis diberi nama `CV - [Nama Lengkap User].pdf` dan `CV - [Nama Lengkap User].docx`.
3. **Urutan Bagian Tetap:** Urutan render bagian di dokumen mengikuti standar CV pemilik (`Headline` → `Summary` → `Education` → `Work Experience` [+ `Organization` jika digabung] → `Projects` → `Organization Experience` → `Competition Experience` → `Certification` → `Skills`).