# Design System & Visual Style: ATS CV Generator (Google & GDG Theme)

## 1. Filosofi Visual (Clean Google Aesthetic, Bebas "AI Slop")

* **Pendekatan Desain:** Mengadopsi estetika bersih khas situs resmi Google dan **Google for Developers** (*Material Design 3*): dominasi warna putih dan abu-abu sangat terang, *whitespace* lega, hierarki tipografi yang tegas, serta pemisahan komponen menggunakan garis tepi tipis (*hairline border* `1px`) daripada bayangan (*drop shadow*) yang berat.
* **Anti-Generik / Bebas AI Slop:** Menghindari gradasi neon mencolok, efek *glassmorphism* berlebihan, animasi memantul yang mengganggu, maupun tata letak gelap/ungu generik.
* **Pemisahan Kontras UI vs. Kertas CV:** Warna-warni GDG hanya diterapkan pada **antarmuka aplikasi (editor, tombol, badge, garis aksen kartu)**, sedangkan **kanvas Preview CV A4 di sisi kanan tetap 100% monokrom (hitam di atas putih)** agar tetap memenuhi standar ATS.

---

## 2. Palet Warna (Google Developers Groups Theme)

| Peran Warna | Nama Token | Kode Hex | Penggunaan di Aplikasi |
| :--- | :--- | :--- | :--- |
| **Primary Brand** | Google Blue | `#4285F4` | Tombol utama (*Download PDF*), *focus border* pada input form, dan indikator tab aktif. |
| **Success / Accent 2** | Google Green | `#34A853` | Aksen bagian *Work Experience*, status *auto-saved* di browser, dan indikator entri valid. |
| **Warning / Accent 3** | Google Yellow | `#FBBC04` | Aksen bagian *Projects & Organization*, *badge* "Opsional", dan *highlight* tips pengisian. |
| **Error / Accent 4** | Google Red | `#EA4335` | Peringatan validasi field wajib yang kosong, tombol hapus entri/bullet, dan aksen bagian *Skills*. |
| **App Background** | Google Gray 50 | `#F8F9FA` | Latar belakang utama halaman editor (*canvas* di luar kartu form dan di belakang kertas A4). |
| **Card & Navbar Surface** | Pure White | `#FFFFFF` | Latar belakang *Top Navbar*, kartu form bagian CV, dan halaman kertas CV A4. |
| **Hairline Border** | Google Gray 300 | `#DADCE0` | Garis pembatas kartu (`1px`), garis bawah *navbar*, dan *border* input dalam kondisi normal. |
| **Primary Text** | Google Gray 900 | `#202124` | Judul aplikasi, judul kartu bagian CV, dan teks utama yang diketik pengguna. |
| **Secondary Text** | Google Gray 600 | `#5F6368` | Label instruksi, *placeholder*, dan keterangan sub-bagian. |

---

## 3. Tipografi & Komponen Khas Google

* **Font UI Aplikasi:** Menggunakan **`Plus Jakarta Sans`** (untuk judul & tombol, memiliki karakter geometris modern yang sangat mendekati *Google Sans*) dipadukan dengan **`Inter`** atau **`Roboto`** untuk teks form dan label.
* **Font Kertas CV (Preview, PDF, DOCX):** Tetap terkunci menggunakan font standar ATS (**Arial / Helvetica / Calibri**) agar hasil unduhan terbaca sempurna oleh sistem rekrutmen.
* **Gaya Komponen:**
  * **Navbar Logo Accent:** Menampilkan 4 titik/pil warna khas GDG (`#4285F4`, `#EA4335`, `#FBBC04`, `#34A853`) di samping judul aplikasi.
  * **Pill Buttons (`rounded-full`):** Tombol aksi utama memakai bentuk kapsul khas Google—misalnya `Download PDF` berwarna solid `#4285F4` teks putih, dan `Download DOCX` bergaya *outlined pill* (`border: 1px solid #DADCE0`, teks `#1A73E8`, latar `#FFFFFF` dengan *hover* `#F1F3F4`).
  * **Section Cards (`rounded-xl`):** Setiap bagian CV dibungkus kartu putih dengan `border: 1px solid #DADCE0` dan aksen garis warna GDG tipis (`4px`) di sisi kiri kartu untuk membedakan kelompok bagian secara visual tanpa terlihat ramai.
  * **Material Outlined Inputs (`rounded-lg`):** Kolom input bersih dengan *border* `#DADCE0` yang berubah menjadi `2px solid #4285F4` saat diklik (*focus*).
  * **Google-Style Checkboxes & Chips:** *Checkbox* untuk mengaktifkan bagian opsional dan tombol `+ Tambah Pengalaman` / `+ Tambah Poin` berbentuk *chip* kapsul ringan (`bg-[#E8F0FE] text-[#1967D2]`).

---

## 4. Sketsa Tata Letak Antarmuka (Wireframe)

```text
+---------------------------------------------------------------------------------------------------+
| [● ● ● ●] ATS CV Generator   (Google & GDG Theme)              [Kosongkan]  (Download DOCX) [PDF] |
+-------------------------------------------------+-------------------------------------------------+
| PANEL KIRI: EDITOR FORM (#F8F9FA)               | PANEL KANAN: LIVE PREVIEW A4 (#F8F9FA)          |
|                                                 |                                                 |
| +---------------------------------------------+ |   +-----------------------------------------+   |
| |▌ 1. HEADLINE & KONTAK              [Wajib]  | |   |         DARLENE HEGAN PRAWIRA           |   |
| |  [ Nama Lengkap                           ] | |   |   +62 813... | email | linkedin | web   |   |
| |  [ No. HP       ] [ Email                 ] | |   |                                         |   |
| |  [ LinkedIn     ] [ Portfolio             ] | |   | SUMMARY                                 |   |
| +---------------------------------------------+ |   | --------------------------------------- |   |
|                                                 |   | Computer Science student at Binus...    |   |
| +---------------------------------------------+ |   |                                         |   |
| |▌ [✓] 2. SUMMARY                 [Opsional]  | |   | EDUCATION                               |   |
| |  [ Ringkasan profesional...               ] | |   | --------------------------------------- |   |
| +---------------------------------------------+ |   | Binus University        Aug 2023 - Now  |   |
|                                                 |   |                                         |   |
| +---------------------------------------------+ |   | WORK EXPERIENCE                         |   |
| |▌ 3. WORK EXPERIENCE                [Wajib]  | |   | --------------------------------------- |   |
| |  [ Nama PT      ] [ Periode               ] | |   | PT Bank CIMB Niaga Tbk   Mei 2026 - Now |   |
| |  [ Jabatan / Role                         ] | |   | • Applied operational management...     |   |
| |  • [ Poin jobdesk 1...                ] [x] | |   |                                         |   |
| |  (+ Tambah Poin)   (+ Tambah Pengalaman)    | |   | SKILLS                                  |   |
| +---------------------------------------------+ |   | --------------------------------------- |   |
|                                                 |   | Data Analysis: SQL, Excel, Power BI...  |   |
| +---------------------------------------------+ |   +-----------------------------------------+   |
| |▌ [✓] 4. ORGANIZATION            [Opsional]  | |                                                 |
| |  [ ] Gabungkan ke dalam Work Experience     | |                                                 |
| +---------------------------------------------+ |                                                 |
+-------------------------------------------------+-------------------------------------------------+
```