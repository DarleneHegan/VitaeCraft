export type Language = "id" | "en";

export interface Translations {
  langCode: Language;
  header: {
    subtitle: string;
    autoSaved: string;
    switchToLight: string;
    switchToDark: string;
    lightMode: string;
    darkMode: string;
    languageLabel: string;
    loadSample: string;
    resetForm: string;
    downloadCv: string;
    generatingPdf: string;
    generatingDocx: string;
    downloadMenuLabel: string;
    downloadPdfTitle: string;
    downloadPdfDesc: string;
    downloadDocxTitle: string;
    downloadDocxDesc: string;
  };
  status: {
    validationFailedTitle: string;
    validationMissingPrefix: string;
    missingBeforeDownload: string;
    generatingDoc: (format: string) => string;
    downloadSuccess: (format: string) => string;
    downloadError: (format: string, detail: string) => string;
    downloadErrorFallback: string;
    sampleLoaded: string;
    formCleared: string;
    jumpToEmpty: string;
    closeStatus: string;
    close: string;
  };
  mobileTabs: {
    ariaLabel: string;
    editForm: string;
    previewA4: string;
  };
  footer: {
    clientSide: string;
    exportFormats: string;
    createdBy: string;
  };
  resetModal: {
    title: string;
    description: string;
    cancel: string;
    confirm: string;
  };
  preview: {
    loadingDraft: string;
    localProcessing: string;
    toolbarTitle: string;
    badgeOneCol: string;
    zoomGroupLabel: string;
    fitScreen: string;
    fullSize: string;
    canvasAriaLabel: string;
    emptyBadge: string;
    emptyTitle: string;
    emptyDesc: string;
    emptyStartBtn: string;
    emptySampleBtn: string;
    missingNamePlaceholder: string;
    pageOf: (current: number, total: number) => string;
    prevPage: string;
    nextPage: string;
    paginationAriaLabel: string;
  };
  cvTemplate: {
    summary: string;
    education: string;
    workExperience: string;
    projects: string;
    organizationExperience: string;
    competitionExperience: string;
    certification: string;
    skills: string;
    gpaLabel: string;
    relevantCourseworkLabel: string;
    present: string;
    candidateFallback: string;
    monthsShort: string[];
  };
  validation: {
    fullNameRequired: string;
    fullNameMissing: string;
    phoneRequired: string;
    phoneMissing: string;
    emailRequired: string;
    emailMissing: string;
    summaryRequired: string;
    summaryMissing: string;
    eduInstRequired: string;
    eduMinOne: string;
    eduMissing: string;
    workCompanyRequired: string;
    workRoleRequired: string;
    workMinOne: string;
    workMissing: string;
  };
  editor: {
    navAriaLabel: string;
    navTitle: string;
    navBadge: string;
    navIncomplete: string;
    navComplete: string;
    navItems: {
      headline: string;
      summary: string;
      education: string;
      work: string;
      projects: string;
      organization: string;
      competition: string;
      certification: string;
      skills: string;
    };
    badges: {
      required: string;
      requiredComplete: string;
      requiredIncomplete: string;
      optional: string;
    };
    warningPrefix: string;
    period: {
      startLabel: string;
      endLabel: string;
      currentLabel: string;
    };
    headline: {
      title: string;
      desc: string;
      fullNameLabel: string;
      fullNamePlaceholder: string;
      phoneLabel: string;
      phonePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      linkedinLabel: string;
      linkedinPlaceholder: string;
      portfolioLabel: string;
      portfolioPlaceholder: string;
    };
    summary: {
      title: string;
      desc: string;
      label: string;
      wordCount: (count: number) => string;
      placeholder: string;
    };
    formatting: {
      boldTitle: string;
      boldAria: string;
      boldHint: string;
    };
    education: {
      title: string;
      desc: string;
      itemTitle: (n: number) => string;
      deleteAria: (n: number) => string;
      instLabel: string;
      instPlaceholder: string;
      gpaLabel: string;
      gpaPlaceholder: string;
      courseworkLabel: string;
      courseworkPlaceholder: string;
      addBtn: string;
    };
    work: {
      title: string;
      desc: string;
      itemTitle: (n: number) => string;
      deleteAria: (n: number) => string;
      companyLabel: string;
      companyPlaceholder: string;
      roleLabel: string;
      rolePlaceholder: string;
      bulletsLabel: string;
      bulletAria: (bIndex: number, itemIndex: number) => string;
      bulletPlaceholder: (bIndex: number) => string;
      deleteBulletAria: (bIndex: number) => string;
      deleteBulletTitle: string;
      addBulletBtn: string;
      addBtn: string;
    };
    projects: {
      title: string;
      desc: string;
      itemTitle: (n: number) => string;
      deleteAria: (n: number) => string;
      nameLabel: string;
      namePlaceholder: string;
      bulletsLabel: string;
      bulletAria: (bIndex: number, itemIndex: number) => string;
      bulletPlaceholder: (bIndex: number) => string;
      deleteBulletAria: (bIndex: number) => string;
      deleteBulletTitle: string;
      addBulletBtn: string;
      addBtn: string;
      disabledMsg: string;
    };
    organization: {
      title: string;
      desc: string;
      mergeTitle: string;
      mergeDesc: string;
      itemTitle: (n: number) => string;
      deleteAria: (n: number) => string;
      nameLabel: string;
      namePlaceholder: string;
      roleLabel: string;
      rolePlaceholder: string;
      bulletsLabel: string;
      bulletAria: (bIndex: number, itemIndex: number) => string;
      bulletPlaceholder: (bIndex: number) => string;
      deleteBulletAria: (bIndex: number) => string;
      deleteBulletTitle: string;
      addBulletBtn: string;
      addBtn: string;
      disabledMsg: string;
    };
    competition: {
      title: string;
      desc: string;
      nameLabel: (n: number) => string;
      namePlaceholder: string;
      yearLabel: string;
      yearPlaceholder: string;
      deleteAria: (n: number) => string;
      deleteTitle: string;
      addBtn: string;
      disabledMsg: string;
    };
    certification: {
      title: string;
      desc: string;
      issuerLabel: (n: number) => string;
      issuerPlaceholder: string;
      nameLabel: (n: number) => string;
      namePlaceholder: string;
      dateLabel: string;
      datePlaceholder: string;
      deleteAria: (n: number) => string;
      deleteTitle: string;
      addBtn: string;
      disabledMsg: string;
    };
    skills: {
      title: string;
      descPrefix: string;
      descBold: string;
      descSuffix: string;
      categoryLabel: (n: number) => string;
      categoryPlaceholder: string;
      listLabel: string;
      listPlaceholder: string;
      deleteAria: (n: number) => string;
      deleteTitle: string;
      addBtn: string;
      disabledMsg: string;
    };
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  id: {
    langCode: "id",
    header: {
      subtitle: "Template 1 Kolom Standar ATS • Tersimpan Otomatis",
      autoSaved: "Tersimpan Otomatis",
      switchToLight: "Ubah tampilan editor ke mode terang",
      switchToDark: "Ubah tampilan editor ke mode gelap",
      lightMode: "Mode Terang",
      darkMode: "Mode Gelap",
      languageLabel: "Pilih bahasa aplikasi",
      loadSample: "Muat Contoh CV",
      resetForm: "Kosongkan Form",
      downloadCv: "Download CV",
      generatingPdf: "Menyusun PDF...",
      generatingDocx: "Menyusun DOCX...",
      downloadMenuLabel: "Pilih format unduhan CV",
      downloadPdfTitle: "Download PDF (.pdf)",
      downloadPdfDesc: "Dokumen A4 siap kirim & cetak",
      downloadDocxTitle: "Download Word (.docx)",
      downloadDocxDesc: "Bisa diedit di Microsoft Word",
    },
    status: {
      validationFailedTitle: "Validasi Unduhan Gagal:",
      validationMissingPrefix: "Mohon lengkapi",
      missingBeforeDownload:
        "Lengkapi kolom wajib berikut sebelum mengunduh",
      generatingDoc: (format) =>
        `Sedang menyusun dokumen ${format} A4 di browser...`,
      downloadSuccess: (format) =>
        `Berhasil mengunduh CV dalam format ${format}.`,
      downloadError: (format, detail) =>
        `Gagal membuat file ${format}: ${detail}`,
      downloadErrorFallback: "Terjadi kendala saat membuat file.",
      sampleLoaded:
        "Contoh data CV (Raka Pratama) berhasil dimuat ke dalam form.",
      formCleared: "Semua kolom form telah dikosongkan.",
      jumpToEmpty: "Lompat ke Kolom Kosong",
      closeStatus: "Tutup pesan status",
      close: "Tutup",
    },
    mobileTabs: {
      ariaLabel:
        "Pengalih tampilan Editor Form dan Pratinjau CV pada layar seluler",
      editForm: "Edit Form CV",
      previewA4: "Preview CV A4",
    },
    footer: {
      clientSide:
        "ATS CV Generator • Berjalan 100% di sisi klien (browser) tanpa penyimpanan server.",
      exportFormats: "Format keluaran: A4 PDF & Microsoft Word (.docx)",
      createdBy: "Dibuat oleh Darlene Hegan Prawira",
    },
    resetModal: {
      title: "Kosongkan Semua Kolom Form?",
      description:
        "Tindakan ini akan menghapus seluruh isian CV yang tersimpan di browser Anda saat ini. Anda tetap dapat memuat contoh data kembali kapan saja.",
      cancel: "Batal (Esc)",
      confirm: "Ya, Kosongkan Form",
    },
    preview: {
      loadingDraft: "Memuat draf CV dari penyimpanan lokal browser...",
      localProcessing:
        "Data Anda diproses 100% di browser tanpa dikirim ke server.",
      toolbarTitle: "Pratinjau Kertas A4 (Monokrom ATS)",
      badgeOneCol: "1 Kolom Standar",
      zoomGroupLabel: "Pengaturan skala tampilan kertas A4",
      fitScreen: "Pas Layar",
      fullSize: "Ukuran Penuh",
      canvasAriaLabel: "Kanvas pratinjau dokumen CV A4",
      emptyBadge: "Siap Diisi",
      emptyTitle: "Kanvas Pratinjau CV Masih Kosong",
      emptyDesc:
        "Anda belum mengisi kolom apa pun di panel editor. Mulai ketik nama lengkap dan pengalaman Anda di panel kiri, atau muat contoh CV untuk melihat tata letak A4 secara langsung.",
      emptyStartBtn: "Mulai Isi Nama Lengkap",
      emptySampleBtn: "+ Muat Contoh CV",
      missingNamePlaceholder: "[NAMA LENGKAP BELUM DIISI]",
      pageOf: (current, total) => `Halaman ${current} dari ${total}`,
      prevPage: "Sebelumnya",
      nextPage: "Berikutnya",
      paginationAriaLabel: "Navigasi halaman pratinjau CV",
    },
    cvTemplate: {
      summary: "RINGKASAN PROFIL",
      education: "PENDIDIKAN",
      workExperience: "PENGALAMAN KERJA",
      projects: "PROYEK",
      organizationExperience: "PENGALAMAN ORGANISASI",
      competitionExperience: "PENGALAMAN KOMPETISI",
      certification: "SERTIFIKASI",
      skills: "KEAHLIAN",
      gpaLabel: "IPK",
      relevantCourseworkLabel: "Mata kuliah relevan:",
      present: "Saat Ini",
      candidateFallback: "Kandidat",
      monthsShort: [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "Mei",
        "Jun",
        "Jul",
        "Agu",
        "Sep",
        "Okt",
        "Nov",
        "Des",
      ],
    },
    validation: {
      fullNameRequired: "Nama lengkap wajib diisi sebelum mengunduh CV.",
      fullNameMissing: "Nama Lengkap pada bagian Headline & Kontak",
      phoneRequired: "Nomor HP / WhatsApp wajib diisi sebelum mengunduh CV.",
      phoneMissing: "No. HP / WhatsApp pada bagian Headline & Kontak",
      emailRequired: "Alamat email wajib diisi sebelum mengunduh CV.",
      emailMissing: "Alamat Email pada bagian Headline & Kontak",
      summaryRequired:
        "Ringkasan profil (Summary) wajib diisi sebelum mengunduh CV.",
      summaryMissing: "Summary (Ringkasan Profil)",
      eduInstRequired: "Nama institusi dan jurusan wajib diisi.",
      eduMinOne:
        "Minimal 1 riwayat pendidikan (Nama Institusi & Jurusan) wajib diisi.",
      eduMissing: "Minimal 1 Education (Nama Institusi & Jurusan)",
      workCompanyRequired: "Nama perusahaan wajib diisi.",
      workRoleRequired: "Jabatan atau role wajib diisi.",
      workMinOne:
        "Minimal 1 pengalaman kerja (Nama Perusahaan & Jabatan) wajib diisi.",
      workMissing: "Minimal 1 Work Experience (Nama Perusahaan & Jabatan)",
    },
    editor: {
      navAriaLabel: "Navigasi cepat bagian form CV",
      navTitle: "Urutan Standar Bagian CV",
      navBadge: "4 Wajib • 5 Opsional",
      navIncomplete: "Belum lengkap",
      navComplete: "Sudah terisi",
      navItems: {
        headline: "1. Headline",
        summary: "2. Summary",
        education: "3. Pendidikan",
        work: "4. Pengalaman Kerja",
        projects: "5. Proyek",
        organization: "6. Organisasi",
        competition: "7. Kompetisi",
        certification: "8. Sertifikasi",
        skills: "9. Keahlian",
      },
      badges: {
        required: "Wajib",
        requiredComplete: "Wajib: Lengkap",
        requiredIncomplete: "Wajib: Belum Lengkap",
        optional: "Opsional",
      },
      warningPrefix: "Peringatan:",
      period: {
        startLabel: "Bulan & Tahun Mulai",
        endLabel: "Bulan & Tahun Selesai",
        currentLabel: "Masih berlangsung (Saat Ini)",
      },
      headline: {
        title: "Headline & Kontak",
        desc: "Nama dirender rata tengah huruf kapital tebal. Hanya kontak yang diisi yang akan ditampilkan dengan pemisah garis vertikal.",
        fullNameLabel: "Nama Lengkap",
        fullNamePlaceholder: "Contoh: Raka Pratama",
        phoneLabel: "No. HP / WhatsApp",
        phonePlaceholder: "Contoh: +62 812-3456-7890",
        emailLabel: "Alamat Email",
        emailPlaceholder: "Contoh: nama@email.com",
        linkedinLabel: "URL LinkedIn (Opsional)",
        linkedinPlaceholder: "Contoh: linkedin.com/in/username",
        portfolioLabel: "Portfolio / GitHub / Website (Opsional)",
        portfolioPlaceholder: "Contoh: github.com/username",
      },
      summary: {
        title: "Ringkasan Profil",
        desc: "Ringkasan profil profesional wajib diisi dalam satu paragraf padat.",
        label: "Ringkasan Profil Profesional",
        wordCount: (count) => `${count} kata (disarankan 30-70 kata)`,
        placeholder:
          "Tuliskan latar belakang pendidikan atau bidang keahlian utama, fokus peran yang dilamar, serta perangkat atau metode yang Anda kuasai...",
      },
      formatting: {
        boldTitle: "Tebalkan teks (Ctrl+B) atau pakai **teks**",
        boldAria: "Tebalkan teks terpilih",
        boldHint: "Tips: Blok teks lalu tekan Ctrl+B atau pakai **teks**",
      },
      education: {
        title: "Pendidikan",
        desc: "Riwayat pendidikan formal. Minimal 1 institusi dan jurusan wajib diisi.",
        itemTitle: (n) => `Pendidikan #${n}`,
        deleteAria: (n) => `Hapus Pendidikan #${n}`,
        instLabel: "Nama Institusi & Jurusan",
        instPlaceholder: "Contoh: Universitas Nusantara - S1 Teknik Informatika",
        gpaLabel: "IPK / GPA (Opsional)",
        gpaPlaceholder: "Contoh: 3.85 / 4.00",
        courseworkLabel: "Mata Kuliah Relevan (Opsional)",
        courseworkPlaceholder:
          "Contoh: Struktur Data, Sistem Basis Data, Rekayasa Perangkat Lunak",
        addBtn: "Tambah Pendidikan",
      },
      work: {
        title: "Pengalaman Kerja",
        desc: "Pengalaman kerja, magang, atau paruh waktu. Minimal 1 pengalaman kerja wajib diisi.",
        itemTitle: (n) => `Pengalaman Kerja #${n}`,
        deleteAria: (n) => `Hapus Pengalaman Kerja #${n}`,
        companyLabel: "Nama Perusahaan / Instansi",
        companyPlaceholder: "Contoh: PT Nusantara Teknologi Digital",
        roleLabel: "Jabatan / Role (Dirender Miring)",
        rolePlaceholder: "Contoh: Operational & Data Analytics Intern",
        bulletsLabel: "Daftar Poin Jobdesk & Pencapaian",
        bulletAria: (bIndex, itemIndex) =>
          `Poin Jobdesk #${bIndex} untuk Pengalaman #${itemIndex}`,
        bulletPlaceholder: (bIndex) =>
          `Poin jobdesk atau dampak terukur #${bIndex}...`,
        deleteBulletAria: (bIndex) => `Hapus poin jobdesk #${bIndex}`,
        deleteBulletTitle: "Hapus poin ini",
        addBulletBtn: "Tambah Poin Jobdesk",
        addBtn: "Tambah Pengalaman Kerja",
      },
      projects: {
        title: "Proyek",
        desc: "Daftar proyek portofolio, akademik, atau inisiatif mandiri.",
        itemTitle: (n) => `Proyek #${n}`,
        deleteAria: (n) => `Hapus Proyek #${n}`,
        nameLabel: "Nama Proyek",
        namePlaceholder:
          "Contoh: Sistem Klasifikasi Keluhan Pelanggan Berbasis NLP",
        bulletsLabel: "Deskripsi & Hasil Proyek",
        bulletAria: (bIndex, itemIndex) =>
          `Poin Proyek #${bIndex} untuk Proyek #${itemIndex}`,
        bulletPlaceholder: (bIndex) =>
          `Deskripsi teknis atau hasil proyek #${bIndex}...`,
        deleteBulletAria: (bIndex) => `Hapus poin proyek #${bIndex}`,
        deleteBulletTitle: "Hapus poin ini",
        addBulletBtn: "Tambah Poin Proyek",
        addBtn: "Tambah Proyek",
        disabledMsg:
          "Bagian Proyek dinonaktifkan. Centang kotak di atas untuk menambahkan daftar proyek ke CV Anda.",
      },
      organization: {
        title: "Pengalaman Organisasi",
        desc: "Pengalaman organisasi kemahasiswaan, komunitas, atau kepanitiaan.",
        mergeTitle: "Gabungkan ke dalam Pengalaman Kerja",
        mergeDesc:
          "Jika dicentang, judul bagian PENGALAMAN ORGANISASI disembunyikan dan seluruh entrinya otomatis digabung di bawah bagian PENGALAMAN KERJA.",
        itemTitle: (n) => `Organisasi #${n}`,
        deleteAria: (n) => `Hapus Organisasi #${n}`,
        nameLabel: "Nama Organisasi / Komunitas",
        namePlaceholder:
          "Contoh: Himpunan Mahasiswa Teknik Informatika (HMTI)",
        roleLabel: "Jabatan / Posisi (Dirender Miring)",
        rolePlaceholder:
          "Contoh: Core Team - Data & Machine Learning Track",
        bulletsLabel: "Poin Kontribusi & Kegiatan",
        bulletAria: (bIndex, itemIndex) =>
          `Poin Organisasi #${bIndex} untuk Organisasi #${itemIndex}`,
        bulletPlaceholder: (bIndex) =>
          `Poin kontribusi organisasi #${bIndex}...`,
        deleteBulletAria: (bIndex) => `Hapus poin organisasi #${bIndex}`,
        deleteBulletTitle: "Hapus poin ini",
        addBulletBtn: "Tambah Poin Organisasi",
        addBtn: "Tambah Pengalaman Organisasi",
        disabledMsg:
          "Bagian Pengalaman Organisasi dinonaktifkan. Centang kotak di atas untuk menyertakan riwayat organisasi.",
      },
      competition: {
        title: "Pengalaman Kompetisi",
        desc: "Format baris ringkas: Pencapaian & Nama Kompetisi di kiri, Tahun di kanan.",
        nameLabel: (n) => `Pencapaian & Nama Kompetisi #${n}`,
        namePlaceholder:
          "Contoh: Finalis 10 Besar Nasional - Kompetisi Analitik Data Nasional",
        yearLabel: "Tahun (Rata Kanan)",
        yearPlaceholder: "Contoh: 2025",
        deleteAria: (n) => `Hapus Kompetisi #${n}`,
        deleteTitle: "Hapus baris ini",
        addBtn: "Tambah Kompetisi",
        disabledMsg:
          "Bagian Pengalaman Kompetisi dinonaktifkan. Centang kotak di atas untuk menampilkan daftar prestasi lomba.",
      },
      certification: {
        title: "Sertifikasi",
        desc: "Format baris ringkas: Penerbit & Nama Sertifikat di kiri, Bulan/Tahun di kanan.",
        issuerLabel: (n) => `Penerbit #${n}`,
        issuerPlaceholder: "Contoh: Cloud Academy",
        nameLabel: (n) => `Nama Sertifikat #${n}`,
        namePlaceholder: "Contoh: Associate Cloud Engineer",
        dateLabel: "Bulan / Tahun",
        datePlaceholder: "Contoh: Nov 2025",
        deleteAria: (n) => `Hapus Sertifikat #${n}`,
        deleteTitle: "Hapus baris ini",
        addBtn: "Tambah Sertifikasi",
        disabledMsg:
          "Bagian Sertifikasi dinonaktifkan. Centang kotak di atas untuk menambahkan daftar sertifikasi resmi.",
      },
      skills: {
        title: "Keahlian",
        descPrefix: "Dirender dalam format: ",
        descBold: "Nama Kategori:",
        descSuffix: " Keahlian 1, Keahlian 2, Keahlian 3",
        categoryLabel: (n) => `Nama Kategori #${n}`,
        categoryPlaceholder: "Contoh: Data Analysis",
        listLabel: "Daftar Keahlian (Pisahkan dengan koma)",
        listPlaceholder: "Contoh: SQL, Microsoft Excel, Power BI, Python",
        deleteAria: (n) => `Hapus Kategori Keahlian #${n}`,
        deleteTitle: "Hapus baris ini",
        addBtn: "Tambah Kategori Keahlian",
        disabledMsg:
          "Bagian Keahlian dinonaktifkan. Centang kotak di atas untuk menampilkan pengelompokan keahlian teknis maupun non-teknis.",
      },
    },
  },
  en: {
    langCode: "en",
    header: {
      subtitle: "ATS Standard 1-Column Template • Auto-saved",
      autoSaved: "Auto-saved",
      switchToLight: "Switch editor appearance to light mode",
      switchToDark: "Switch editor appearance to dark mode",
      lightMode: "Light Mode",
      darkMode: "Dark Mode",
      languageLabel: "Select application language",
      loadSample: "Load Sample CV",
      resetForm: "Clear Form",
      downloadCv: "Download CV",
      generatingPdf: "Generating PDF...",
      generatingDocx: "Generating DOCX...",
      downloadMenuLabel: "Choose CV download format",
      downloadPdfTitle: "Download PDF (.pdf)",
      downloadPdfDesc: "A4 document ready to send & print",
      downloadDocxTitle: "Download Word (.docx)",
      downloadDocxDesc: "Editable in Microsoft Word",
    },
    status: {
      validationFailedTitle: "Download Validation Failed:",
      validationMissingPrefix: "Please complete",
      missingBeforeDownload:
        "Complete the following required fields before downloading",
      generatingDoc: (format) =>
        `Generating A4 ${format} document in your browser...`,
      downloadSuccess: (format) =>
        `Successfully downloaded CV in ${format} format.`,
      downloadError: (format, detail) =>
        `Failed to create ${format} file: ${detail}`,
      downloadErrorFallback: "An error occurred while generating the file.",
      sampleLoaded:
        "Sample CV data (Raka Pratama) has been loaded into the form.",
      formCleared: "All form fields have been cleared.",
      jumpToEmpty: "Jump to Empty Field",
      closeStatus: "Close status message",
      close: "Close",
    },
    mobileTabs: {
      ariaLabel: "Switch between CV Form Editor and A4 Preview on mobile",
      editForm: "Edit CV Form",
      previewA4: "Preview A4 CV",
    },
    footer: {
      clientSide:
        "ATS CV Generator • Runs 100% client-side in your browser with no server storage.",
      exportFormats: "Export formats: A4 PDF & Microsoft Word (.docx)",
      createdBy: "Created by Darlene Hegan Prawira",
    },
    resetModal: {
      title: "Clear All Form Fields?",
      description:
        "This action will remove all CV entries currently saved in your browser. You can still load sample data again at any time.",
      cancel: "Cancel (Esc)",
      confirm: "Yes, Clear Form",
    },
    preview: {
      loadingDraft: "Loading CV draft from browser local storage...",
      localProcessing:
        "Your data is processed 100% in the browser without being sent to any server.",
      toolbarTitle: "A4 Paper Preview (ATS Monochrome)",
      badgeOneCol: "1-Column Standard",
      zoomGroupLabel: "A4 paper preview zoom controls",
      fitScreen: "Fit Screen",
      fullSize: "Full Size",
      canvasAriaLabel: "A4 CV document preview canvas",
      emptyBadge: "Ready to Fill",
      emptyTitle: "CV Preview Canvas is Empty",
      emptyDesc:
        "You haven't filled in any fields in the editor yet. Start typing your full name and experience on the left panel, or load a sample CV to see the A4 layout live.",
      emptyStartBtn: "Start Filling Full Name",
      emptySampleBtn: "+ Load Sample CV",
      missingNamePlaceholder: "[FULL NAME NOT FILLED]",
      pageOf: (current, total) => `Page ${current} of ${total}`,
      prevPage: "Previous",
      nextPage: "Next",
      paginationAriaLabel: "CV preview page navigation",
    },
    cvTemplate: {
      summary: "SUMMARY",
      education: "EDUCATION",
      workExperience: "WORK EXPERIENCE",
      projects: "PROJECTS",
      organizationExperience: "ORGANIZATION EXPERIENCE",
      competitionExperience: "COMPETITION EXPERIENCE",
      certification: "CERTIFICATION",
      skills: "SKILLS",
      gpaLabel: "GPA",
      relevantCourseworkLabel: "Relevant coursework:",
      present: "Present",
      candidateFallback: "Candidate",
      monthsShort: [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ],
    },
    validation: {
      fullNameRequired: "Full name is required before downloading the CV.",
      fullNameMissing: "Full Name in Headline & Contact",
      phoneRequired: "Phone / WhatsApp number is required before downloading the CV.",
      phoneMissing: "Phone / WhatsApp in Headline & Contact",
      emailRequired: "Email address is required before downloading the CV.",
      emailMissing: "Email Address in Headline & Contact",
      summaryRequired:
        "Professional summary is required before downloading the CV.",
      summaryMissing: "Summary",
      eduInstRequired: "Institution name and major are required.",
      eduMinOne:
        "At least 1 education entry (Institution & Major) is required.",
      eduMissing: "At least 1 Education entry (Institution & Major)",
      workCompanyRequired: "Company name is required.",
      workRoleRequired: "Job title or role is required.",
      workMinOne:
        "At least 1 work experience entry (Company & Role) is required.",
      workMissing: "At least 1 Work Experience entry (Company & Role)",
    },
    editor: {
      navAriaLabel: "Quick navigation for CV form sections",
      navTitle: "Standard CV Section Order",
      navBadge: "4 Required • 5 Optional",
      navIncomplete: "Incomplete",
      navComplete: "Completed",
      navItems: {
        headline: "1. Headline",
        summary: "2. Summary",
        education: "3. Education",
        work: "4. Work Exp",
        projects: "5. Projects",
        organization: "6. Organization",
        competition: "7. Competition",
        certification: "8. Certification",
        skills: "9. Skills",
      },
      badges: {
        required: "Required",
        requiredComplete: "Required: Complete",
        requiredIncomplete: "Required: Incomplete",
        optional: "Optional",
      },
      warningPrefix: "Warning:",
      period: {
        startLabel: "Start Month & Year",
        endLabel: "End Month & Year",
        currentLabel: "Currently ongoing (Present)",
      },
      headline: {
        title: "Headline & Contact",
        desc: "Your name is rendered centered in bold uppercase. Only filled contact fields are shown separated by vertical bars.",
        fullNameLabel: "Full Name",
        fullNamePlaceholder: "Example: Raka Pratama",
        phoneLabel: "Phone / WhatsApp",
        phonePlaceholder: "Example: +62 812-3456-7890",
        emailLabel: "Email Address",
        emailPlaceholder: "Example: name@email.com",
        linkedinLabel: "LinkedIn URL (Optional)",
        linkedinPlaceholder: "Example: linkedin.com/in/username",
        portfolioLabel: "Portfolio / GitHub / Website (Optional)",
        portfolioPlaceholder: "Example: github.com/username",
      },
      summary: {
        title: "Summary",
        desc: "A concise one-paragraph professional profile summary is required.",
        label: "Professional Profile Summary",
        wordCount: (count) => `${count} words (recommended 30-70 words)`,
        placeholder:
          "Describe your educational background or core expertise, target role focus, and key tools or methodologies you master...",
      },
      formatting: {
        boldTitle: "Bold text (Ctrl+B) or use **text**",
        boldAria: "Bold selected text",
        boldHint: "Tip: Select text and press Ctrl+B or wrap with **text**",
      },
      education: {
        title: "Education",
        desc: "Formal education history. At least 1 institution and major is required.",
        itemTitle: (n) => `Education #${n}`,
        deleteAria: (n) => `Delete Education #${n}`,
        instLabel: "Institution & Major",
        instPlaceholder: "Example: Nusantara University - B.S. in Computer Science",
        gpaLabel: "GPA (Optional)",
        gpaPlaceholder: "Example: 3.85 / 4.00",
        courseworkLabel: "Relevant Coursework (Optional)",
        courseworkPlaceholder:
          "Example: Data Structures, Database Systems, Software Engineering",
        addBtn: "Add Education",
      },
      work: {
        title: "Work Experience",
        desc: "Full-time, internship, or part-time experience. At least 1 entry is required.",
        itemTitle: (n) => `Work Experience #${n}`,
        deleteAria: (n) => `Delete Work Experience #${n}`,
        companyLabel: "Company / Organization Name",
        companyPlaceholder: "Example: PT Nusantara Teknologi Digital",
        roleLabel: "Job Title / Role (Rendered Italic)",
        rolePlaceholder: "Example: Operational & Data Analytics Intern",
        bulletsLabel: "Responsibilities & Achievements",
        bulletAria: (bIndex, itemIndex) =>
          `Responsibility Bullet #${bIndex} for Experience #${itemIndex}`,
        bulletPlaceholder: (bIndex) =>
          `Responsibility or measurable impact #${bIndex}...`,
        deleteBulletAria: (bIndex) => `Delete responsibility bullet #${bIndex}`,
        deleteBulletTitle: "Delete this bullet",
        addBulletBtn: "Add Bullet Point",
        addBtn: "Add Work Experience",
      },
      projects: {
        title: "Projects",
        desc: "Portfolio, academic, or independent initiative projects.",
        itemTitle: (n) => `Project #${n}`,
        deleteAria: (n) => `Delete Project #${n}`,
        nameLabel: "Project Name",
        namePlaceholder:
          "Example: NLP-Based Customer Complaint Classification System",
        bulletsLabel: "Project Description & Outcomes",
        bulletAria: (bIndex, itemIndex) =>
          `Project Bullet #${bIndex} for Project #${itemIndex}`,
        bulletPlaceholder: (bIndex) =>
          `Technical description or project outcome #${bIndex}...`,
        deleteBulletAria: (bIndex) => `Delete project bullet #${bIndex}`,
        deleteBulletTitle: "Delete this bullet",
        addBulletBtn: "Add Project Bullet",
        addBtn: "Add Project",
        disabledMsg:
          "Projects section is disabled. Check the box above to include your project list in the CV.",
      },
      organization: {
        title: "Organization Experience",
        desc: "Student organizations, communities, or committee experience.",
        mergeTitle: "Merge into Work Experience",
        mergeDesc:
          "When checked, the ORGANIZATION EXPERIENCE heading is hidden and all entries are automatically merged under WORK EXPERIENCE.",
        itemTitle: (n) => `Organization #${n}`,
        deleteAria: (n) => `Delete Organization #${n}`,
        nameLabel: "Organization / Community Name",
        namePlaceholder:
          "Example: Informatics Student Association (HMTI)",
        roleLabel: "Role / Position (Rendered Italic)",
        rolePlaceholder: "Example: Core Team - Data & Machine Learning Track",
        bulletsLabel: "Contributions & Activities",
        bulletAria: (bIndex, itemIndex) =>
          `Organization Bullet #${bIndex} for Organization #${itemIndex}`,
        bulletPlaceholder: (bIndex) =>
          `Organization contribution bullet #${bIndex}...`,
        deleteBulletAria: (bIndex) => `Delete organization bullet #${bIndex}`,
        deleteBulletTitle: "Delete this bullet",
        addBulletBtn: "Add Organization Bullet",
        addBtn: "Add Organization Experience",
        disabledMsg:
          "Organization Experience section is disabled. Check the box above to include organization history.",
      },
      competition: {
        title: "Competition Experience",
        desc: "Compact row format: Achievement & Competition Name on the left, Year on the right.",
        nameLabel: (n) => `Achievement & Competition Name #${n}`,
        namePlaceholder:
          "Example: Top 10 National Finalist - National Data Analytics Competition",
        yearLabel: "Year (Right-aligned)",
        yearPlaceholder: "Example: 2025",
        deleteAria: (n) => `Delete Competition #${n}`,
        deleteTitle: "Delete this row",
        addBtn: "Add Competition",
        disabledMsg:
          "Competition Experience section is disabled. Check the box above to display competition achievements.",
      },
      certification: {
        title: "Certification",
        desc: "Compact row format: Issuer & Certificate Name on the left, Month/Year on the right.",
        issuerLabel: (n) => `Issuer #${n}`,
        issuerPlaceholder: "Example: Cloud Academy",
        nameLabel: (n) => `Certificate Name #${n}`,
        namePlaceholder: "Example: Associate Cloud Engineer",
        dateLabel: "Month / Year",
        datePlaceholder: "Example: Nov 2025",
        deleteAria: (n) => `Delete Certificate #${n}`,
        deleteTitle: "Delete this row",
        addBtn: "Add Certification",
        disabledMsg:
          "Certification section is disabled. Check the box above to add official certifications.",
      },
      skills: {
        title: "Skills",
        descPrefix: "Rendered in format: ",
        descBold: "Category Name:",
        descSuffix: " Skill 1, Skill 2, Skill 3",
        categoryLabel: (n) => `Category Name #${n}`,
        categoryPlaceholder: "Example: Data Analysis",
        listLabel: "Skill List (Comma-separated)",
        listPlaceholder: "Example: SQL, Microsoft Excel, Power BI, Python",
        deleteAria: (n) => `Delete Skill Category #${n}`,
        deleteTitle: "Delete this row",
        addBtn: "Add Skill Category",
        disabledMsg:
          "Skills section is disabled. Check the box above to display grouped technical and soft skills.",
      },
    },
  },
};
