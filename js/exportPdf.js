/**
 * ============================================================================
 * js/exportPdf.js — Export CV ke PDF A4 ATS-Friendly di Browser
 * ============================================================================
 * Di versi Next.js sebelumnya, PDF dibuat dengan `@react-pdf/renderer` yang
 * bergantung pada React.
 *
 * Di versi Vanilla JS ini, kita memakai `jsPDF` (dimuat on-demand via CDN ESM)
 * yang menggambar teks asli (bukan screenshot gambar!) langsung ke kertas A4,
 * sehingga hasilnya tetap 100% ATS-friendly, bisa diseleksi, dan langsung
 * terunduh sebagai file `CV - Nama.pdf`.
 *
 * Jika browser sedang offline (tidak bisa memuat CDN jsPDF), modul ini otomatis
 * memakai fallback `window.print()` dengan aturan `@media print` di style.css.
 */

import { TRANSLATIONS } from "./i18n.js";
import {
  formatPeriodRange,
  getCombinedWorkExperiences,
  getContactParts,
  getFormattedFileName,
} from "./defaultCv.js";
import { parseBoldSegments } from "./textFormat.js";
import { buildPreviewBlocks } from "./preview.js";
import { encodeVitaeCraftPayload } from "./importCv.js";

/**
 * Fallback cetak bawaan browser jika jsPDF gagal dimuat (misalnya sedang offline).
 */
function fallbackBrowserPrint(data, lang) {
  const printSheet = document.getElementById("print-sheet");
  if (!printSheet) {
    window.print();
    return;
  }
  const blocks = buildPreviewBlocks(data, lang);
  printSheet.innerHTML = blocks.map((b) => `<div>${b.html}</div>`).join("");
  window.print();
}

export async function generateAndDownloadPdf(data, lang = "id") {
  let jsPDF;
  try {
    const mod = await import("https://esm.sh/jspdf@2.5.2");
    jsPDF = mod.jsPDF || mod.default;
  } catch {
    fallbackBrowserPrint(data, lang);
    return;
  }

  const t = TRANSLATIONS[lang].cvTemplate;
  // Buat dokumen A4 dengan satuan points (pt): lebar 595.28pt, tinggi 841.89pt
  const doc = new jsPDF({ unit: "pt", format: "a4", orientation: "portrait" });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 40;
  const marginTop = 36;
  const marginBottom = 36;
  const contentWidth = pageWidth - marginX * 2;
  const maxY = pageHeight - marginBottom;

  let y = marginTop;

  const ensureSpace = (neededHeight) => {
    if (y + neededHeight > maxY) {
      doc.addPage();
      y = marginTop;
    }
  };

  /**
   * Merender teks yang memiliki segmen **bold** dengan word-wrapping otomatis
   * dan pindah halaman jika melebihi batas bawah A4.
   */
  const drawRichParagraph = (text, x, maxWidth, fontSize = 9.8, lineHeight = 13.5) => {
    const segments = parseBoldSegments(text);
    // Pecah setiap segmen menjadi token kata + spasi agar wrapping akurat
    const tokens = [];
    segments.forEach((seg) => {
      const parts = seg.text.split(/(\s+)/);
      parts.forEach((part) => {
        if (part.length > 0) {
          tokens.push({ text: part, bold: seg.bold });
        }
      });
    });

    // Susun token ke dalam baris-baris sesuai maxWidth
    const lines = [];
    let currentLine = [];
    let currentWidth = 0;

    tokens.forEach((token) => {
      if (token.text.includes("\n")) {
        lines.push(currentLine);
        currentLine = [];
        currentWidth = 0;
        return;
      }

      doc.setFont("helvetica", token.bold ? "bold" : "normal");
      doc.setFontSize(fontSize);
      const tokenWidth = doc.getTextWidth(token.text);

      // Abaikan spasi di awal baris baru
      if (currentLine.length === 0 && /^\s+$/.test(token.text)) {
        return;
      }

      if (currentLine.length > 0 && currentWidth + tokenWidth > maxWidth) {
        lines.push(currentLine);
        currentLine = /^\s+$/.test(token.text) ? [] : [token];
        currentWidth = /^\s+$/.test(token.text) ? 0 : tokenWidth;
      } else {
        currentLine.push(token);
        currentWidth += tokenWidth;
      }
    });

    if (currentLine.length > 0) {
      lines.push(currentLine);
    }

    // Gambar setiap baris ke PDF
    lines.forEach((line) => {
      ensureSpace(lineHeight);
      let cursorX = x;
      line.forEach((token) => {
        doc.setFont("helvetica", token.bold ? "bold" : "normal");
        doc.setFontSize(fontSize);
        doc.text(token.text, cursorX, y);
        cursorX += doc.getTextWidth(token.text);
      });
      y += lineHeight;
    });
  };

  /** Menggambar judul section kapital tebal + garis hitam horizontal */
  const drawSectionHeading = (title) => {
    y += 10;
    ensureSpace(26);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(0, 0, 0);
    doc.text(title.toUpperCase(), marginX, y);
    y += 3;
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.9);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 13;
  };

  /** Menggambar baris kiri-kanan (misal: Nama Perusahaan di kiri, Periode di kanan) */
  const drawLeftRightRow = (leftText, rightText, leftBold = true) => {
    const rightStr = (rightText || "").trim();
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    const rightWidth = rightStr ? doc.getTextWidth(rightStr) + 12 : 0;

    doc.setFont("helvetica", leftBold ? "bold" : "normal");
    doc.setFontSize(10);
    const leftLines = doc.splitTextToSize(leftText, Math.max(contentWidth - rightWidth, 120));
    const blockHeight = leftLines.length * 13.5;
    ensureSpace(blockHeight);

    doc.text(leftLines, marginX, y);
    if (rightStr) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.text(rightStr, pageWidth - marginX, y, { align: "right" });
    }
    y += blockHeight;
  };

  /** Menggambar satu baris bullet point dengan titik `•` */
  const drawBullet = (text) => {
    ensureSpace(13.5);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.8);
    doc.text("•", marginX + 6, y);
    drawRichParagraph(text.trim(), marginX + 16, contentWidth - 16, 9.8, 13.5);
  };

  // Set metadata file PDF (menyertakan payload VitaeCraft untuk fitur Import CV)
  const fileName = getFormattedFileName(data.headline.fullName, "pdf", lang);
  doc.setProperties({
    title: fileName,
    author: data.headline.fullName.trim() || t.candidateFallback,
    creator: "VitaeCraft",
    subject: "VitaeCraft ATS CV",
    keywords: encodeVitaeCraftPayload(data),
  });

  // 1. Headline & Kontak (Rata Tengah)
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  const nameLines = doc.splitTextToSize(
    data.headline.fullName.trim().toUpperCase(),
    contentWidth
  );
  doc.text(nameLines, pageWidth / 2, y, { align: "center" });
  y += nameLines.length * 19;

  const contactParts = getContactParts(data);
  if (contactParts.length > 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    const contactLines = doc.splitTextToSize(contactParts.join(" | "), contentWidth);
    doc.text(contactLines, pageWidth / 2, y, { align: "center" });
    y += contactLines.length * 13;
  }

  // 2. Summary
  if (data.summary.trim()) {
    drawSectionHeading(t.summary);
    drawRichParagraph(data.summary.trim(), marginX, contentWidth, 9.8, 13.5);
  }

  // 3. Education
  const validEducation = data.education.filter(
    (e) =>
      Boolean(e.institutionAndMajor.trim()) ||
      Boolean(e.startDate.trim()) ||
      Boolean(e.endDate.trim()) ||
      Boolean(e.gpa.trim()) ||
      Boolean(e.relevantCoursework.trim())
  );
  if (validEducation.length > 0) {
    drawSectionHeading(t.education);
    validEducation.forEach((edu) => {
      const period = formatPeriodRange(edu.startDate, edu.endDate, edu.isCurrent, lang);
      drawLeftRightRow(edu.institutionAndMajor.trim(), period, true);
      if (edu.gpa.trim()) {
        ensureSpace(13);
        doc.setFont("helvetica", "italic");
        doc.setFontSize(9.8);
        doc.text(`${t.gpaLabel}: ${edu.gpa.trim()}`, marginX, y);
        y += 13;
      }
      if (edu.relevantCoursework.trim()) {
        drawRichParagraph(
          `**${t.relevantCourseworkLabel}** ${edu.relevantCoursework.trim()}`,
          marginX,
          contentWidth,
          9.8,
          13.5
        );
      }
      y += 4;
    });
  }

  // 4. Work Experience
  const combinedWork = getCombinedWorkExperiences(data);
  if (combinedWork.length > 0) {
    drawSectionHeading(t.workExperience);
    combinedWork.forEach((work) => {
      const period = formatPeriodRange(work.startDate, work.endDate, work.isCurrent, lang);
      drawLeftRightRow(work.company.trim(), period, true);
      if (work.role.trim()) {
        ensureSpace(13);
        doc.setFont("helvetica", "italic");
        doc.setFontSize(9.8);
        doc.text(work.role.trim(), marginX, y);
        y += 13;
      }
      work.bullets
        .filter((b) => Boolean(b.trim()))
        .forEach((bullet) => drawBullet(bullet));
      y += 5;
    });
  }

  // 5. Projects
  const validProjects = data.projects.filter(
    (p) =>
      Boolean(p.name.trim()) ||
      Boolean(p.startDate.trim()) ||
      Boolean(p.endDate.trim()) ||
      p.bullets.some((b) => Boolean(b.trim()))
  );
  if (data.config.projectsEnabled && validProjects.length > 0) {
    drawSectionHeading(t.projects);
    validProjects.forEach((proj) => {
      const period = formatPeriodRange(proj.startDate, proj.endDate, proj.isCurrent, lang);
      drawLeftRightRow(proj.name.trim(), period, true);
      proj.bullets
        .filter((b) => Boolean(b.trim()))
        .forEach((bullet) => drawBullet(bullet));
      y += 5;
    });
  }

  // 6. Organization Experience
  const validOrgs = data.organizationExperience.filter(
    (o) =>
      Boolean(o.organization.trim()) ||
      Boolean(o.role.trim()) ||
      Boolean(o.startDate.trim()) ||
      Boolean(o.endDate.trim()) ||
      o.bullets.some((b) => Boolean(b.trim()))
  );
  if (data.config.organizationEnabled && validOrgs.length > 0) {
    drawSectionHeading(t.organizationExperience);
    validOrgs.forEach((org) => {
      const period = formatPeriodRange(org.startDate, org.endDate, org.isCurrent, lang);
      drawLeftRightRow(org.organization.trim(), period, true);
      if (org.role.trim()) {
        ensureSpace(13);
        doc.setFont("helvetica", "italic");
        doc.setFontSize(9.8);
        doc.text(org.role.trim(), marginX, y);
        y += 13;
      }
      org.bullets
        .filter((b) => Boolean(b.trim()))
        .forEach((bullet) => drawBullet(bullet));
      y += 5;
    });
  }

  // 7. Competition / Achievements
  const validComps = data.competitionExperience.filter(
    (c) => Boolean(c.achievementAndName.trim()) || Boolean(c.year.trim())
  );
  if (data.config.competitionEnabled && validComps.length > 0) {
    drawSectionHeading(t.competitionExperience);
    validComps.forEach((comp) => {
      drawLeftRightRow(comp.achievementAndName.trim(), comp.year, false);
      y += 2;
    });
  }

  // 8. Certification
  const validCerts = data.certifications.filter(
    (c) =>
      Boolean(c.issuer.trim()) ||
      Boolean(c.name.trim()) ||
      Boolean(c.date.trim())
  );
  if (data.config.certificationEnabled && validCerts.length > 0) {
    drawSectionHeading(t.certification);
    validCerts.forEach((cert) => {
      const label = [cert.issuer.trim(), cert.name.trim()].filter(Boolean).join(" - ");
      drawLeftRightRow(label, cert.date, false);
      y += 2;
    });
  }

  // 9. Skills (Wajib)
  const validSkills = data.skills.filter(
    (s) => Boolean(s.category.trim()) || Boolean(s.skills.trim())
  );
  if (validSkills.length > 0) {
    drawSectionHeading(t.skills);
    validSkills.forEach((skill) => {
      const line = skill.category.trim()
        ? `**${skill.category.trim()}:** ${skill.skills.trim()}`
        : skill.skills.trim();
      drawRichParagraph(line, marginX, contentWidth, 9.8, 13.5);
      y += 2;
    });
  }

  doc.save(fileName);
}
