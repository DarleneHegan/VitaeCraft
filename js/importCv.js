/**
 * ============================================================================
 * js/importCv.js — Fitur Import CV Ketat (Khusus CV Buatan VitaeCraft)
 * ============================================================================
 * Mendukung 2 jalur validasi agar kompatibel dengan CV VitaeCraft lama & baru:
 * 1. Jalur Cepat (Metadata `VITAECRAFT_DATA:`): CV yang diekspor dari versi
 *    terbaru memiliki token terstruktur + signature FNV-1a di metadata file.
 * 2. Jalur Struktural Ketat (CV VitaeCraft lama tanpa metadata):
 *    Mengekstrak teks dari PDF (`pdfjs-dist`) atau DOCX (`word/document.xml`),
 *    lalu memverifikasi secara ketat:
 *    - Baris 1 adalah Nama Lengkap & Baris 2 adalah Kontak dipisah ` | `
 *    - Mengandung seluruh heading wajib VitaeCraft (SUMMARY/RINGKASAN PROFIL,
 *      EDUCATION/PENDIDIKAN, WORK EXPERIENCE/PENGALAMAN KERJA, SKILLS/KEAHLIAN)
 *    - Urutan section sesuai standar template VitaeCraft.
 *    CV dari luar VitaeCraft (Canva, template lain, dll.) akan ditolak.
 */

import { createEmptyCVData } from "./defaultCv.js";

const PAYLOAD_PREFIX = "VITAECRAFT_DATA:";
const APP_ID = "VitaeCraft";
const SCHEMA_VERSION = 1;

// ============================================================================
// 1. ENCODE / DECODE METADATA TERSTRUKTUR (UNTUK EKSPOR BARU)
// ============================================================================

function computeSignature(str) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export function encodeVitaeCraftPayload(cvData) {
  const core = { app: APP_ID, version: SCHEMA_VERSION, data: cvData };
  const envelope = { ...core, sig: computeSignature(JSON.stringify(core)) };
  const base64 = btoa(unescape(encodeURIComponent(JSON.stringify(envelope))));
  return `${PAYLOAD_PREFIX}${base64}`;
}

function isStrictCVDataSchema(d) {
  if (!d || typeof d !== "object") return false;
  if (!d.headline || typeof d.headline !== "object") return false;
  const headlineFields = ["fullName", "phone", "email", "linkedin", "portfolio"];
  if (!headlineFields.every((k) => typeof d.headline[k] === "string")) return false;
  if (typeof d.summary !== "string") return false;

  const arraySections = [
    "education",
    "workExperience",
    "projects",
    "organizationExperience",
    "competitionExperience",
    "certifications",
    "skills",
  ];
  if (!arraySections.every((k) => Array.isArray(d[k]))) return false;
  if (!d.config || typeof d.config !== "object") return false;
  return true;
}

export function decodeAndValidateVitaeCraftToken(rawToken) {
  if (typeof rawToken !== "string" || !rawToken.startsWith(PAYLOAD_PREFIX)) {
    throw new Error("INVALID_FORMAT");
  }
  const base64 = rawToken.slice(PAYLOAD_PREFIX.length).replace(/\s+/g, "");
  if (!base64) throw new Error("INVALID_FORMAT");

  let parsed;
  try {
    parsed = JSON.parse(decodeURIComponent(escape(atob(base64))));
  } catch {
    throw new Error("INVALID_FORMAT");
  }

  if (
    !parsed ||
    parsed.app !== APP_ID ||
    parsed.version !== SCHEMA_VERSION ||
    typeof parsed.sig !== "string"
  ) {
    throw new Error("INVALID_FORMAT");
  }

  const expectedCoreJson = JSON.stringify({
    app: parsed.app,
    version: parsed.version,
    data: parsed.data,
  });

  if (parsed.sig !== computeSignature(expectedCoreJson) || !isStrictCVDataSchema(parsed.data)) {
    throw new Error("INVALID_FORMAT");
  }

  const empty = createEmptyCVData();
  return {
    ...empty,
    ...parsed.data,
    config: { ...empty.config, ...parsed.data.config, skillsEnabled: true },
  };
}

function extractTokenFromText(text) {
  if (!text) return null;
  const match = /VITAECRAFT_DATA:([A-Za-z0-9+/=]+)/.exec(text);
  return match ? `${PAYLOAD_PREFIX}${match[1]}` : null;
}

// ============================================================================
// 2. PARSER STRUKTURAL KETAT (UNTUK CV VITAECRAFT LAMA TANPA METADATA)
// ============================================================================

const HEADING_MAP = {
  "SUMMARY": "summary",
  "RINGKASAN PROFIL": "summary",
  "EDUCATION": "education",
  "PENDIDIKAN": "education",
  "WORK EXPERIENCE": "workExperience",
  "PENGALAMAN KERJA": "workExperience",
  "PROJECTS": "projects",
  "PROYEK": "projects",
  "ORGANIZATION EXPERIENCE": "organizationExperience",
  "PENGALAMAN ORGANISASI": "organizationExperience",
  "ACHIVEMENTS": "competitionExperience",
  "ACHIEVEMENTS": "competitionExperience",
  "PENGHARGAAN": "competitionExperience",
  "CERTIFICATION": "certifications",
  "SERTIFIKASI": "certifications",
  "SKILLS": "skills",
  "KEAHLIAN": "skills",
};

const SECTION_ORDER = [
  "summary",
  "education",
  "workExperience",
  "projects",
  "organizationExperience",
  "competitionExperience",
  "certifications",
  "skills",
];

const MONTH_MAP = {
  jan: "01",
  feb: "02",
  mar: "03",
  apr: "04",
  may: "05",
  mei: "05",
  jun: "06",
  jul: "07",
  aug: "08",
  agu: "08",
  sep: "09",
  oct: "10",
  okt: "10",
  nov: "11",
  dec: "12",
  des: "12",
};

const DATE_RANGE_REGEX =
  /((?:Jan|Feb|Mar|Apr|May|Mei|Jun|Jul|Aug|Agu|Sep|Oct|Okt|Nov|Dec|Des)\s+\d{4}(?:\s*-\s*(?:(?:Jan|Feb|Mar|Apr|May|Mei|Jun|Jul|Aug|Agu|Sep|Oct|Okt|Nov|Dec|Des)\s+\d{4}|Present|Saat Ini))?)$/i;

function parseMonthYearToken(str) {
  const m = /^(Jan|Feb|Mar|Apr|May|Mei|Jun|Jul|Aug|Agu|Sep|Oct|Okt|Nov|Dec|Des)\s+(\d{4})$/i.exec(
    str.trim()
  );
  if (!m) return "";
  const mm = MONTH_MAP[m[1].toLowerCase()];
  return mm ? `${m[2]}-${mm}` : "";
}

function splitTitleAndDateRange(line) {
  const match = DATE_RANGE_REGEX.exec(line.trim());
  if (!match) {
    return { title: line.trim(), startDate: "", endDate: "", isCurrent: false };
  }
  const title = line.slice(0, match.index).trim();
  const rangeStr = match[1].trim();
  const parts = rangeStr.split(/\s*-\s*/);
  const startDate = parseMonthYearToken(parts[0] || "");
  let endDate = "";
  let isCurrent = false;

  if (parts[1]) {
    if (/^(Present|Saat Ini)$/i.test(parts[1].trim())) {
      isCurrent = true;
    } else {
      endDate = parseMonthYearToken(parts[1]);
    }
  }
  return { title, startDate, endDate, isCurrent };
}

function makeImportId(prefix, idx) {
  return `${prefix}-imp-${Date.now()}-${idx}`;
}

/** Menggabungkan baris-baris bullet (`• ...`) yang terpotong ke baris berikutnya */
function collectBullets(lines, startIdx) {
  const bullets = [];
  let i = startIdx;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (line.startsWith("•")) {
      bullets.push(line.slice(1).trim());
      i += 1;
    } else if (bullets.length > 0 && !DATE_RANGE_REGEX.test(line)) {
      // Baris lanjutan dari bullet sebelumnya (word-wrap di PDF)
      const prev = bullets[bullets.length - 1];
      bullets[bullets.length - 1] = prev.endsWith("-")
        ? `${prev.slice(0, -1)}${line}`
        : `${prev} ${line}`;
      i += 1;
    } else {
      break;
    }
  }
  return { bullets: bullets.length > 0 ? bullets : [""], nextIndex: i };
}

/** Mengelompokkan baris berdasarkan heading section VitaeCraft dan memvalidasi strukturnya */
export function parseVitaeCraftLinesStrict(rawLines) {
  const lines = rawLines.map((l) => l.trim()).filter(Boolean);
  if (lines.length < 6) throw new Error("INVALID_FORMAT");

  // Temukan posisi semua heading VitaeCraft
  const foundSections = [];
  lines.forEach((line, idx) => {
    const key = HEADING_MAP[line.toUpperCase()];
    if (key && line === line.toUpperCase()) {
      foundSections.push({ key, idx });
    }
  });

  // Wajib ada minimal 3 section utama VitaeCraft: Summary, Education, Skills
  const foundKeys = new Set(foundSections.map((s) => s.key));
  const requiredKeys = ["summary", "education", "skills"];
  if (!requiredKeys.every((k) => foundKeys.has(k))) {
    throw new Error("INVALID_FORMAT");
  }

  // Pastikan urutan section sesuai standar VitaeCraft (tidak acak)
  let lastOrder = -1;
  for (const sec of foundSections) {
    const order = SECTION_ORDER.indexOf(sec.key);
    if (order <= lastOrder) throw new Error("INVALID_FORMAT");
    lastOrder = order;
  }

  // Headline harus berada sebelum section pertama (minimal Nama + baris Kontak berpemisah "|")
  const firstSecIdx = foundSections[0].idx;
  const headerLines = lines.slice(0, firstSecIdx);
  if (headerLines.length < 2) throw new Error("INVALID_FORMAT");

  const fullName = headerLines[0];
  const contactLine = headerLines.slice(1).join(" ");
  if (!contactLine.includes("|")) throw new Error("INVALID_FORMAT");

  const cv = createEmptyCVData();
  cv.headline.fullName = fullName;

  // Klasifikasikan tiap item kontak berdasarkan pola
  contactLine.split("|").map((p) => p.trim()).filter(Boolean).forEach((part) => {
    if (part.includes("@")) {
      cv.headline.email = part;
    } else if (/linkedin\.com/i.test(part)) {
      cv.headline.linkedin = part;
    } else if (/^(\+?\d[\d\s\-()]{6,})$/.test(part)) {
      cv.headline.phone = part;
    } else {
      cv.headline.portfolio = cv.headline.portfolio
        ? `${cv.headline.portfolio} | ${part}`
        : part;
    }
  });

  // Ambil potongan baris tiap section
  const sectionSlices = {};
  foundSections.forEach((sec, i) => {
    const endIdx = i + 1 < foundSections.length ? foundSections[i + 1].idx : lines.length;
    sectionSlices[sec.key] = lines.slice(sec.idx + 1, endIdx);
  });

  // 1. Summary
  if (sectionSlices.summary) {
    cv.summary = sectionSlices.summary.join(" ").replace(/\s+/g, " ").trim();
  }

  // 2. Education
  if (sectionSlices.education?.length) {
    const eduItems = [];
    let current = null;
    for (const line of sectionSlices.education) {
      if (/^(GPA|IPK)\s*:/i.test(line)) {
        if (current) current.gpa = line.replace(/^(GPA|IPK)\s*:\s*/i, "").trim();
      } else if (/^(Relevant coursework|Mata kuliah relevan)\s*:/i.test(line)) {
        if (current) {
          current.relevantCoursework = line
            .replace(/^(Relevant coursework|Mata kuliah relevan)\s*:\s*/i, "")
            .trim();
        }
      } else if (DATE_RANGE_REGEX.test(line) || !current) {
        const { title, startDate, endDate, isCurrent } = splitTitleAndDateRange(line);
        current = {
          id: makeImportId("edu", eduItems.length + 1),
          institutionAndMajor: title,
          startDate,
          endDate,
          isCurrent,
          gpa: "",
          relevantCoursework: "",
        };
        eduItems.push(current);
      } else if (current.relevantCoursework) {
        current.relevantCoursework += ` ${line}`;
      } else {
        current.institutionAndMajor += ` ${line}`;
      }
    }
    if (eduItems.length > 0) cv.education = eduItems;
  }

  // 3. Work Experience
  if (sectionSlices.workExperience?.length) {
    const workLines = sectionSlices.workExperience;
    const workItems = [];
    let i = 0;
    while (i < workLines.length) {
      const line = workLines[i];
      if (!line.startsWith("•")) {
        const { title, startDate, endDate, isCurrent } = splitTitleAndDateRange(line);
        let role = "";
        i += 1;
        if (i < workLines.length && !workLines[i].startsWith("•") && !DATE_RANGE_REGEX.test(workLines[i])) {
          role = workLines[i];
          i += 1;
        }
        const { bullets, nextIndex } = collectBullets(workLines, i);
        i = nextIndex;
        workItems.push({
          id: makeImportId("work", workItems.length + 1),
          company: title,
          role,
          startDate,
          endDate,
          isCurrent,
          bullets,
        });
      } else {
        i += 1;
      }
    }
    if (workItems.length > 0) {
      cv.workExperience = workItems;
      cv.config.workExperienceEnabled = true;
    }
  }

  // 4. Projects (Opsional)
  if (sectionSlices.projects?.length) {
    const projLines = sectionSlices.projects;
    const projItems = [];
    let i = 0;
    while (i < projLines.length) {
      const line = projLines[i];
      if (!line.startsWith("•")) {
        const { title, startDate, endDate, isCurrent } = splitTitleAndDateRange(line);
        i += 1;
        const { bullets, nextIndex } = collectBullets(projLines, i);
        i = nextIndex;
        projItems.push({
          id: makeImportId("proj", projItems.length + 1),
          name: title,
          startDate,
          endDate,
          isCurrent,
          bullets,
        });
      } else {
        i += 1;
      }
    }
    if (projItems.length > 0) {
      cv.projects = projItems;
      cv.config.projectsEnabled = true;
    }
  }

  // 5. Organization Experience (Opsional)
  if (sectionSlices.organizationExperience?.length) {
    const orgLines = sectionSlices.organizationExperience;
    const orgItems = [];
    let i = 0;
    while (i < orgLines.length) {
      const line = orgLines[i];
      if (!line.startsWith("•")) {
        const { title, startDate, endDate, isCurrent } = splitTitleAndDateRange(line);
        let role = "";
        i += 1;
        if (i < orgLines.length && !orgLines[i].startsWith("•") && !DATE_RANGE_REGEX.test(orgLines[i])) {
          role = orgLines[i];
          i += 1;
        }
        const { bullets, nextIndex } = collectBullets(orgLines, i);
        i = nextIndex;
        orgItems.push({
          id: makeImportId("org", orgItems.length + 1),
          organization: title,
          role,
          startDate,
          endDate,
          isCurrent,
          bullets,
        });
      } else {
        i += 1;
      }
    }
    if (orgItems.length > 0) {
      cv.organizationExperience = orgItems;
      cv.config.organizationEnabled = true;
    }
  }

  // 6. Competition / Achievements (Opsional)
  if (sectionSlices.competitionExperience?.length) {
    const compItems = sectionSlices.competitionExperience.map((line, idx) => {
      const m = /\s+(\d{4})$/.exec(line);
      return {
        id: makeImportId("comp", idx + 1),
        achievementAndName: m ? line.slice(0, m.index).trim() : line,
        year: m ? m[1] : "",
      };
    });
    if (compItems.length > 0) {
      cv.competitionExperience = compItems;
      cv.config.competitionEnabled = true;
    }
  }

  // 7. Certification (Opsional)
  if (sectionSlices.certifications?.length) {
    const certItems = sectionSlices.certifications.map((line, idx) => {
      const dateMatch =
        /\s+((?:Jan|Feb|Mar|Apr|May|Mei|Jun|Jul|Aug|Agu|Sep|Oct|Okt|Nov|Dec|Des)\s+\d{4})$/i.exec(
          line
        );
      const label = dateMatch ? line.slice(0, dateMatch.index).trim() : line;
      const sepIdx = label.indexOf(" - ");
      return {
        id: makeImportId("cert", idx + 1),
        issuer: sepIdx !== -1 ? label.slice(0, sepIdx).trim() : "",
        name: sepIdx !== -1 ? label.slice(sepIdx + 3).trim() : label,
        date: dateMatch ? dateMatch[1] : "",
      };
    });
    if (certItems.length > 0) {
      cv.certifications = certItems;
      cv.config.certificationEnabled = true;
    }
  }

  // 8. Skills (Wajib)
  if (sectionSlices.skills?.length) {
    // Gabungkan baris skill yang terpotong ke baris berikutnya
    const mergedSkillLines = [];
    for (const line of sectionSlices.skills) {
      const colonIdx = line.indexOf(":");
      const looksLikeCategory = colonIdx > 0 && colonIdx < 45;
      if (looksLikeCategory || mergedSkillLines.length === 0) {
        mergedSkillLines.push(line);
      } else {
        mergedSkillLines[mergedSkillLines.length - 1] += ` ${line}`;
      }
    }

    const skillItems = mergedSkillLines.map((line, idx) => {
      const colonIdx = line.indexOf(":");
      if (colonIdx > 0) {
        return {
          id: makeImportId("skill", idx + 1),
          category: line.slice(0, colonIdx).trim(),
          skills: line.slice(colonIdx + 1).trim(),
        };
      }
      return {
        id: makeImportId("skill", idx + 1),
        category: "",
        skills: line.trim(),
      };
    });
    if (skillItems.length > 0) cv.skills = skillItems;
  }

  cv.config.skillsEnabled = true;
  return cv;
}

// ============================================================================
// 3. EKSTRAKTOR TEKS PDF & DOCX
// ============================================================================

async function extractLinesFromPdfBuffer(buffer) {
  let pdfjsLib;
  try {
    pdfjsLib = await import("https://esm.sh/pdfjs-dist@4.4.168/build/pdf.min.mjs");
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      "https://esm.sh/pdfjs-dist@4.4.168/build/pdf.worker.min.mjs";
  } catch {
    throw new Error("READ_ERROR");
  }

  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buffer) }).promise;
  const allLines = [];

  for (let p = 1; p <= pdf.numPages; p += 1) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();

    // Kelompokkan item teks berdasarkan posisi Y (toleransi 2.5pt) agar jadi baris utuh
    const rows = [];
    content.items.forEach((item) => {
      if (!item.str || !item.str.trim()) return;
      const x = item.transform[4];
      const y = item.transform[5];
      let row = rows.find((r) => Math.abs(r.y - y) < 2.5);
      if (!row) {
        row = { y, items: [] };
        rows.push(row);
      }
      row.items.push({ x, str: item.str });
    });

    // Urutkan dari atas ke bawah, lalu kiri ke kanan
    rows.sort((a, b) => b.y - a.y);
    rows.forEach((r) => {
      r.items.sort((a, b) => a.x - b.x);
      const lineText = r.items.map((it) => it.str).join(" ").replace(/\s+/g, " ").trim();
      if (lineText) allLines.push(lineText);
    });
  }

  return allLines;
}

function extractLinesFromDocxXml(xmlString) {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlString, "application/xml");
  const paragraphs = Array.from(xmlDoc.getElementsByTagName("w:p"));
  return paragraphs
    .map((p) => {
      const texts = Array.from(p.getElementsByTagName("w:t")).map((t) => t.textContent || "");
      return texts.join("").replace(/\s+/g, " ").trim();
    })
    .filter(Boolean);
}

// ============================================================================
// 4. FUNGSI UTAMA IMPORT CV
// ============================================================================

export async function importCvFromFile(file) {
  if (!file || typeof file.name !== "string") {
    throw new Error("INVALID_FORMAT");
  }

  const lowerName = file.name.toLowerCase();
  const isPdf = lowerName.endsWith(".pdf");
  const isDocx = lowerName.endsWith(".docx");
  if (!isPdf && !isDocx) throw new Error("INVALID_FORMAT");

  const buffer = await file.arrayBuffer();

  if (isPdf) {
    // Jalur 1: Cek metadata VITAECRAFT_DATA: (CV ekspor baru)
    const rawText = new TextDecoder("latin1").decode(buffer);
    const token = extractTokenFromText(rawText);
    if (token) {
      return decodeAndValidateVitaeCraftToken(token);
    }

    // Jalur 2: Cek struktur ketat CV VitaeCraft lama dari teks PDF
    const lines = await extractLinesFromPdfBuffer(buffer);
    return parseVitaeCraftLinesStrict(lines);
  }

  // Untuk file .docx
  let JSZip;
  try {
    const mod = await import("https://esm.sh/jszip@3.10.1");
    JSZip = mod.default || mod;
  } catch {
    throw new Error("READ_ERROR");
  }

  let zip;
  try {
    zip = await JSZip.loadAsync(buffer);
  } catch {
    throw new Error("INVALID_FORMAT");
  }

  // Jalur 1: Cek metadata VITAECRAFT_DATA: di docProps/core.xml
  const coreXmlFile = zip.file("docProps/core.xml");
  const coreXmlText = coreXmlFile ? await coreXmlFile.async("string") : "";
  const token = extractTokenFromText(coreXmlText);
  if (token) {
    return decodeAndValidateVitaeCraftToken(token);
  }

  // Jalur 2: Cek struktur ketat CV VitaeCraft lama di word/document.xml
  const docXmlFile = zip.file("word/document.xml");
  if (!docXmlFile) throw new Error("INVALID_FORMAT");
  const docXmlText = await docXmlFile.async("string");
  const lines = extractLinesFromDocxXml(docXmlText);
  return parseVitaeCraftLinesStrict(lines);
}
