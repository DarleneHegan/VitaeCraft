/**
 * ============================================================================
 * js/defaultCv.js — Struktur Data Awal, Contoh CV, Validasi & Helper
 * ============================================================================
 * File ini menyimpan:
 * 1. `createEmptyCVData()` -> cetakan objek CV kosong.
 * 2. `SAMPLE_CV_DATA` & `SAMPLE_CV_DATA_EN` -> data contoh untuk tombol "Muat Contoh CV".
 * 3. `validateCVData()` -> mengecek kolom wajib sebelum user mengunduh PDF/DOCX.
 * 4. Helper kecil: format tanggal (`formatPeriodRange`), cek kosong, nama file.
 */

import { TRANSLATIONS } from "./i18n.js";

/**
 * Mengubah string input `<input type="month">` (format "YYYY-MM") menjadi
 * rentang tanggal ramah ATS, misalnya "Agu 2023 - Saat Ini".
 */
export function formatPeriodRange(startDate, endDate, isCurrent, lang = "id") {
  const { monthsShort, present } = TRANSLATIONS[lang].cvTemplate;

  const formatSingle = (val) => {
    const trimmed = (val || "").trim();
    if (!trimmed) return "";
    const match = /^(\d{4})-(\d{2})$/.exec(trimmed);
    if (!match) return trimmed;
    const year = match[1];
    const monthIdx = Number(match[2]) - 1;
    const monthLabel = monthsShort[monthIdx];
    return monthLabel ? `${monthLabel} ${year}` : trimmed;
  };

  const startFormatted = formatSingle(startDate);
  const endFormatted = isCurrent ? present : formatSingle(endDate);

  if (startFormatted && endFormatted) {
    if (startFormatted.toLowerCase() === endFormatted.toLowerCase()) {
      return startFormatted;
    }
    return `${startFormatted} - ${endFormatted}`;
  }
  if (startFormatted) return startFormatted;
  if (endFormatted) return endFormatted;
  return "";
}

/**
 * Membuat objek CV kosong baru (fresh object agar tidak saling menimpa referensi).
 */
export function createEmptyCVData() {
  return {
    headline: {
      fullName: "",
      phone: "",
      email: "",
      linkedin: "",
      portfolio: "",
    },
    summary: "",
    education: [
      {
        id: "edu-1",
        institutionAndMajor: "",
        startDate: "",
        endDate: "",
        isCurrent: false,
        gpa: "",
        relevantCoursework: "",
      },
    ],
    workExperience: [
      {
        id: "work-1",
        company: "",
        role: "",
        startDate: "",
        endDate: "",
        isCurrent: false,
        bullets: [""],
      },
    ],
    projects: [
      {
        id: "proj-1",
        name: "",
        startDate: "",
        endDate: "",
        isCurrent: false,
        bullets: [""],
      },
    ],
    organizationExperience: [
      {
        id: "org-1",
        organization: "",
        role: "",
        startDate: "",
        endDate: "",
        isCurrent: false,
        bullets: [""],
      },
    ],
    competitionExperience: [
      {
        id: "comp-1",
        achievementAndName: "",
        year: "",
      },
    ],
    certifications: [
      {
        id: "cert-1",
        issuer: "",
        name: "",
        date: "",
      },
    ],
    skills: [
      {
        id: "skill-1",
        category: "",
        skills: "",
      },
    ],
    config: {
      projectsEnabled: false,
      organizationEnabled: false,
      mergeOrganizationIntoWork: false,
      competitionEnabled: false,
      certificationEnabled: false,
      skillsEnabled: true,
    },
  };
}

export const SAMPLE_CV_DATA = {
  headline: {
    fullName: "your name",
    phone: "+62 812-3456-7890",
    email: "your name@email.com",
    linkedin: "linkedin.com/in/your name",
    portfolio: "github.com/your name",
  },
  summary:
    "Mahasiswa Teknik Informatika tingkat akhir di Universitas Nusantara dengan fokus pada analisis data, rekayasa perangkat lunak, dan otomasi proses bisnis. Terbiasa mengolah dataset transaksi berskala besar menggunakan SQL, Python, dan Power BI untuk menghasilkan laporan keputusan bisnis.",
  education: [
    {
      id: "edu-sample-1",
      institutionAndMajor: "Universitas XXXXX - S1 Teknik Informatika",
      startDate: "2023-08",
      endDate: "",
      isCurrent: true,
      gpa: "3.85 / 4.00",
      relevantCoursework:
        "Struktur Data, Sistem Basis Data, Rekayasa Perangkat Lunak, Pembelajaran Mesin",
    },
  ],
  workExperience: [
    {
      id: "work-sample-1",
      company: "PT XXXXX",
      role: "Operational & Data Analytics Intern",
      startDate: "2026-05",
      endDate: "",
      isCurrent: true,
      bullets: [
        "Menerapkan manajemen operasional harian dan menyusun laporan rekonsiliasi data transaksi secara otomatis menggunakan query SQL dan makro Excel.",
        "Merancang dasbor pemantauan SLA layanan pelanggan di Power BI yang memangkas waktu kompilasi laporan mingguan tim dari 4 jam menjadi 30 menit.",
      ],
    },
  ],
  projects: [
    {
      id: "proj-sample-1",
      name: "Project XXXXX",
      startDate: "2026-01",
      endDate: "2026-04",
      isCurrent: false,
      bullets: [
        "Membangun pipeline klasifikasi teks bahasa Indonesia menggunakan Python dan scikit-learn untuk mengelompokkan 12.000 tiket bantuan ke dalam 6 kategori prioritas.",
        "Menyediakan antarmuka web internal berbasis Next.js bagi tim operasional untuk meninjau hasil prediksi tiket masuk.",
      ],
    },
  ],
  organizationExperience: [
    {
      id: "org-sample-1",
      organization: "Himpunan Mahasiswa Teknik Informatika (HMTI)",
      role: "Core Team - Data & Machine Learning Track",
      startDate: "2024-09",
      endDate: "2025-08",
      isCurrent: false,
      bullets: [
        "Menyusun modul lokakarya teknis pengolahan data dan evaluasi model bagi anggota komunitas mahasiswa.",
        "Memfasilitasi sesi klinik kode mingguan dan meninjau proyek akhir peserta study jam.",
      ],
    },
  ],
  competitionExperience: [
    {
      id: "comp-sample-1",
      achievementAndName:
        "Finalis 10 Besar Nasional - Kompetisi Analitik Data Nasional",
      year: "2025",
    },
  ],
  certifications: [
    {
      id: "cert-sample-1",
      issuer: "Cloud Academy",
      name: "Associate Cloud Engineer Certification",
      date: "Nov 2025",
    },
  ],
  skills: [
    {
      id: "skill-sample-1",
      category: "Data Analysis",
      skills:
        "SQL (PostgreSQL, BigQuery), Microsoft Excel, Power BI, Looker Studio, Python (Pandas, NumPy)",
    },
    {
      id: "skill-sample-2",
      category: "Software Engineering",
      skills: "TypeScript, Next.js, React, Git, REST API, Docker",
    },
    {
      id: "skill-sample-3",
      category: "Soft Skills",
      skills:
        "Komunikasi Teknis, Pemecahan Masalah Terstruktur, Kolaborasi Lintas Tim",
    },
  ],
  config: {
    projectsEnabled: true,
    organizationEnabled: true,
    mergeOrganizationIntoWork: false,
    competitionEnabled: true,
    certificationEnabled: true,
    skillsEnabled: true,
  },
};

export const SAMPLE_CV_DATA_EN = {
  headline: {
    fullName: "YOUR NAME",
    phone: "+62 XXX-XXX-XXX",
    email: "your.name@gmail.com",
    linkedin: "linkedin.com/in/yourname",
    portfolio: "github.com/yourname"
  },
  summary:
    "Final-year Computer Science student at Nusantara University focused on data analytics, software engineering, and business operations automation. Experienced in processing large-scale transaction datasets using SQL, Python, and Power BI to deliver actionable business reports.",
  education: [
    {
      id: "edu-sample-1",
      institutionAndMajor: "XXXXX Universitas - Computer Science",
      startDate: "2023-08",
      endDate: "",
      isCurrent: true,
      gpa: "3.85 / 4.00",
      relevantCoursework:
        "Data Structures, Database Systems, Software Engineering, Machine Learning",
    },
  ],
  workExperience: [
    {
      id: "work-sample-1",
      company: "PT XXXXXX",
      role: "Admin",
      startDate: "2026-05",
      endDate: "",
      isCurrent: true,
      bullets: [
        "Managed daily operations and automated transaction data reconciliation reports using SQL queries and Excel macros.",
        "Designed a customer service SLA monitoring dashboard in Power BI that reduced weekly team report compilation time from 4 hours to 30 minutes.",
      ],
    },
  ],
  projects: [
    {
      id: "proj-sample-1",
      name: "NLP-Based Customer Complaint Classification System",
      startDate: "2026-01",
      endDate: "2026-04",
      isCurrent: false,
      bullets: [
        "Built an Indonesian text classification pipeline using Python and scikit-learn to categorize 12,000 support tickets into 6 priority levels.",
        "Developed an internal Next.js web interface for the operations team to review incoming ticket predictions.",
      ],
    },
  ],
  organizationExperience: [
    {
      id: "org-sample-1",
      organization: "Informatics Student Association (HMTI)",
      role: "Core Team - Data & Machine Learning Track",
      startDate: "2024-09",
      endDate: "2025-08",
      isCurrent: false,
      bullets: [
        "Authored technical workshop modules on data processing and model evaluation for student community members.",
        "Facilitated weekly code clinic sessions and reviewed capstone projects for study jam participants.",
      ],
    },
  ],
  competitionExperience: [
    {
      id: "comp-sample-1",
      achievementAndName:
        "Top 10 National Finalist - National Data Analytics Competition",
      year: "2025",
    },
  ],
  certifications: [
    {
      id: "cert-sample-1",
      issuer: "Cloud Academy",
      name: "Associate Cloud Engineer Certification",
      date: "Nov 2025",
    },
  ],
  skills: [
    {
      id: "skill-sample-1",
      category: "Data Analysis",
      skills:
        "SQL (PostgreSQL, BigQuery), Microsoft Excel, Power BI, Looker Studio, Python (Pandas, NumPy)",
    },
    {
      id: "skill-sample-2",
      category: "Software Engineering",
      skills: "TypeScript, Next.js, React, Git, REST API, Docker",
    },
    {
      id: "skill-sample-3",
      category: "Soft Skills",
      skills:
        "Technical Communication, Structured Problem Solving, Cross-Functional Collaboration",
    },
  ],
  config: {
    projectsEnabled: true,
    organizationEnabled: true,
    mergeOrganizationIntoWork: false,
    competitionEnabled: true,
    certificationEnabled: true,
    skillsEnabled: true,
  },
};

/**
 * Mengembalikan salinan mendalam (deep clone) dari contoh CV agar saat user
 * mengedit form, konstanta SAMPLE_CV_DATA asli tidak ikut berubah.
 */
export function getSampleCVData(lang) {
  const source = lang === "en" ? SAMPLE_CV_DATA_EN : SAMPLE_CV_DATA;
  return JSON.parse(JSON.stringify(source));
}

/**
 * Validasi 4 bagian wajib CV sebelum download:
 * 1. Headline (Nama, No. HP, Email)
 * 2. Summary
 * 3. Minimal 1 Pendidikan
 * 4. Minimal 1 Pengalaman Kerja (Perusahaan & Jabatan)
 */
export function validateCVData(data, lang = "id") {
  const v = TRANSLATIONS[lang].validation;
  const errors = {};
  const missingMessages = [];

  if (!data.headline.fullName.trim()) {
    errors.fullName = v.fullNameRequired;
    missingMessages.push(v.fullNameMissing);
  }

  if (!data.headline.phone.trim()) {
    errors.phone = v.phoneRequired;
    missingMessages.push(v.phoneMissing);
  }

  if (!data.headline.email.trim()) {
    errors.email = v.emailRequired;
    missingMessages.push(v.emailMissing);
  }

  if (!data.summary.trim()) {
    errors.summary = v.summaryRequired;
    missingMessages.push(v.summaryMissing);
  }

  const educationItems = {};
  let validEduCount = 0;

  data.education.forEach((item) => {
    const hasInst = Boolean(item.institutionAndMajor.trim());
    if (hasInst) {
      validEduCount += 1;
    } else {
      educationItems[item.id] = {
        institutionAndMajor: v.eduInstRequired,
      };
    }
  });

  if (validEduCount === 0) {
    errors.education = v.eduMinOne;
    errors.educationItems = educationItems;
    missingMessages.push(v.eduMissing);
  }

  const workItems = {};
  let validWorkCount = 0;

  data.workExperience.forEach((item) => {
    const hasCompany = Boolean(item.company.trim());
    const hasRole = Boolean(item.role.trim());
    if (hasCompany && hasRole) {
      validWorkCount += 1;
    } else {
      workItems[item.id] = {
        company: !hasCompany ? v.workCompanyRequired : undefined,
        role: !hasRole ? v.workRoleRequired : undefined,
      };
    }
  });

  if (validWorkCount === 0) {
    errors.workExperience = v.workMinOne;
    errors.workItems = workItems;
    missingMessages.push(v.workMissing);
  }

  const skillsItems = {};
  let validSkillsCount = 0;

  data.skills.forEach((item) => {
    const hasCategory = Boolean(item.category.trim());
    const hasSkills = Boolean(item.skills.trim());
    if (hasCategory && hasSkills) {
      validSkillsCount += 1;
    } else {
      skillsItems[item.id] = {
        category: !hasCategory ? v.skillsCategoryRequired : undefined,
        skills: !hasSkills ? v.skillsListRequired : undefined,
      };
    }
  });

  if (validSkillsCount === 0) {
    errors.skills = v.skillsMinOne;
    errors.skillsItems = skillsItems;
    missingMessages.push(v.skillsMissing);
  }

  return {
    isValid: missingMessages.length === 0,
    errors,
    missingMessages,
  };
}

/**
 * Mengecek apakah seluruh kolom CV masih kosong (untuk menampilkan tampilan
 * "Kanvas Pratinjau CV Masih Kosong" di panel kanan).
 */
export function isCVCompletelyEmpty(data) {
  const {
    headline,
    summary,
    education,
    workExperience,
    projects,
    organizationExperience,
    competitionExperience,
    certifications,
    skills,
  } = data;

  const hasHeadline =
    Boolean(headline.fullName.trim()) ||
    Boolean(headline.phone.trim()) ||
    Boolean(headline.email.trim()) ||
    Boolean(headline.linkedin.trim()) ||
    Boolean(headline.portfolio.trim());
  if (hasHeadline || Boolean(summary.trim())) return false;

  const hasEdu = education.some(
    (e) =>
      Boolean(e.institutionAndMajor.trim()) ||
      Boolean(e.startDate.trim()) ||
      Boolean(e.endDate.trim()) ||
      e.isCurrent ||
      Boolean(e.gpa.trim()) ||
      Boolean(e.relevantCoursework.trim())
  );
  if (hasEdu) return false;

  const hasWork = workExperience.some(
    (w) =>
      Boolean(w.company.trim()) ||
      Boolean(w.role.trim()) ||
      Boolean(w.startDate.trim()) ||
      Boolean(w.endDate.trim()) ||
      w.isCurrent ||
      w.bullets.some((b) => Boolean(b.trim()))
  );
  if (hasWork) return false;

  const hasProj = projects.some(
    (p) =>
      Boolean(p.name.trim()) ||
      Boolean(p.startDate.trim()) ||
      Boolean(p.endDate.trim()) ||
      p.isCurrent ||
      p.bullets.some((b) => Boolean(b.trim()))
  );
  if (hasProj) return false;

  const hasOrg = organizationExperience.some(
    (o) =>
      Boolean(o.organization.trim()) ||
      Boolean(o.role.trim()) ||
      Boolean(o.startDate.trim()) ||
      Boolean(o.endDate.trim()) ||
      o.isCurrent ||
      o.bullets.some((b) => Boolean(b.trim()))
  );
  if (hasOrg) return false;

  const hasComp = competitionExperience.some(
    (c) => Boolean(c.achievementAndName.trim()) || Boolean(c.year.trim())
  );
  if (hasComp) return false;

  const hasCert = certifications.some(
    (c) =>
      Boolean(c.issuer.trim()) ||
      Boolean(c.name.trim()) ||
      Boolean(c.date.trim())
  );
  if (hasCert) return false;

  const hasSkill = skills.some(
    (s) => Boolean(s.category.trim()) || Boolean(s.skills.trim())
  );
  if (hasSkill) return false;

  return true;
}

/** Mengambil daftar kontak yang terisi saja untuk digabung dengan " | ". */
export function getContactParts(data) {
  const { phone, email, linkedin, portfolio } = data.headline;
  return [phone, email, linkedin, portfolio]
    .map((item) => item.trim())
    .filter(Boolean);
}

/** Mengambil daftar pengalaman kerja yang tidak kosong. */
export function getCombinedWorkExperiences(data) {
  return data.workExperience.filter(
    (w) =>
      Boolean(w.company.trim()) ||
      Boolean(w.role.trim()) ||
      Boolean(w.startDate.trim()) ||
      Boolean(w.endDate.trim()) ||
      w.bullets.some((b) => Boolean(b.trim()))
  );
}

/** Membentuk nama file unduhan aman, contoh: "CV - RAKA PRATAMA.pdf". */
export function getFormattedFileName(fullName, ext, lang = "id") {
  const sanitized = fullName
    .trim()
    .replace(/[<>:"/\\|?*]+/g, "")
    .replace(/\s+/g, " ");
  const namePart = sanitized || TRANSLATIONS[lang].cvTemplate.candidateFallback;
  return `CV - ${namePart}.${ext}`;
}
