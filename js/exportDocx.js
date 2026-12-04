/**
 * ============================================================================
 * js/exportDocx.js — Export CV ke Microsoft Word (.docx) di Browser
 * ============================================================================
 * Di versi native tanpa npm bundler, kita tetap bisa memakai library `docx`
 * secara langsung menggunakan Dynamic Import dari CDN ESM (`esm.sh`).
 *
 * Keuntungan Dynamic Import (`await import(...)`):
 * Library hanya diunduh oleh browser saat pengguna benar-benar menekan
 * tombol "Download Word (.docx)", sehingga halaman awal tetap ringan!
 */

import { TRANSLATIONS } from "./i18n.js";
import {
  formatPeriodRange,
  getCombinedWorkExperiences,
  getContactParts,
  getFormattedFileName,
} from "./defaultCv.js";
import { parseBoldSegments } from "./textFormat.js";
import { encodeVitaeCraftPayload } from "./importCv.js";

const RIGHT_TAB_POS = 10226;
const FONT_FAMILY = "Calibri";

/**
 * Helper native untuk mengunduh file Blob tanpa perlu library `file-saver`.
 * Caranya: buat URL sementara di memori browser -> klik elemen <a> tersembunyi -> hapus URL.
 */
function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function generateAndDownloadDocx(data, lang = "id") {
  // Muat library `docx` dari CDN ESM saat dibutuhkan
  const {
    AlignmentType,
    BorderStyle,
    Document,
    Packer,
    Paragraph,
    TabStopType,
    TextRun,
  } = await import("https://esm.sh/docx@8.5.0");

  const t = TRANSLATIONS[lang].cvTemplate;
  const paragraphs = [];

  const createFormattedTextRuns = (text, size = 20) =>
    parseBoldSegments(text).map(
      (segment) =>
        new TextRun({
          text: segment.text,
          bold: segment.bold,
          font: FONT_FAMILY,
          size,
          color: "000000",
        })
    );

  const createSectionHeading = (title) =>
    new Paragraph({
      spacing: { before: 200, after: 80 },
      border: {
        bottom: {
          color: "000000",
          space: 2,
          style: BorderStyle.SINGLE,
          size: 8,
        },
      },
      children: [
        new TextRun({
          text: title.toUpperCase(),
          bold: true,
          font: FONT_FAMILY,
          size: 22,
          color: "000000",
        }),
      ],
    });

  const createLeftRightRow = (leftText, rightText, options = {}) => {
    const children = [
      new TextRun({
        text: leftText,
        bold: options.leftBold ?? false,
        italics: options.leftItalic ?? false,
        font: FONT_FAMILY,
        size: 21,
        color: "000000",
      }),
    ];

    if (rightText && rightText.trim()) {
      children.push(
        new TextRun({
          text: `\t${rightText.trim()}`,
          bold: false,
          font: FONT_FAMILY,
          size: 20,
          color: "000000",
        })
      );
    }

    return new Paragraph({
      tabStops: [
        {
          type: TabStopType.RIGHT,
          position: RIGHT_TAB_POS,
        },
      ],
      spacing: { before: options.spacingBefore ?? 100, after: 30 },
      children,
    });
  };

  const createBulletParagraph = (text) =>
    new Paragraph({
      alignment: AlignmentType.BOTH,
      bullet: { level: 0 },
      spacing: { before: 20, after: 20 },
      children: createFormattedTextRuns(text.trim()),
    });

  // 1. Headline & Kontak
  paragraphs.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 60 },
      children: [
        new TextRun({
          text: data.headline.fullName.trim().toUpperCase(),
          bold: true,
          font: FONT_FAMILY,
          size: 32,
          color: "000000",
        }),
      ],
    })
  );

  const contactParts = getContactParts(data);
  if (contactParts.length > 0) {
    paragraphs.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 140 },
        children: [
          new TextRun({
            text: contactParts.join(" | "),
            font: FONT_FAMILY,
            size: 20,
            color: "000000",
          }),
        ],
      })
    );
  }

  // 2. Summary
  if (data.summary.trim()) {
    paragraphs.push(createSectionHeading(t.summary));
    paragraphs.push(
      new Paragraph({
        alignment: AlignmentType.BOTH,
        spacing: { before: 40, after: 80 },
        children: createFormattedTextRuns(data.summary.trim()),
      })
    );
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
    paragraphs.push(createSectionHeading(t.education));
    validEducation.forEach((edu, index) => {
      const period = formatPeriodRange(edu.startDate, edu.endDate, edu.isCurrent, lang);
      paragraphs.push(
        createLeftRightRow(edu.institutionAndMajor.trim(), period, {
          leftBold: true,
          spacingBefore: index === 0 ? 60 : 120,
        })
      );
      if (edu.gpa.trim()) {
        paragraphs.push(
          new Paragraph({
            spacing: { before: 10, after: 20 },
            children: [
              new TextRun({
                text: `${t.gpaLabel}: ${edu.gpa.trim()}`,
                italics: true,
                font: FONT_FAMILY,
                size: 20,
                color: "000000",
              }),
            ],
          })
        );
      }
      if (edu.relevantCoursework.trim()) {
        paragraphs.push(
          new Paragraph({
            alignment: AlignmentType.BOTH,
            spacing: { before: 10, after: 30 },
            children: [
              new TextRun({
                text: `${t.relevantCourseworkLabel} `,
                bold: true,
                font: FONT_FAMILY,
                size: 20,
                color: "000000",
              }),
              new TextRun({
                text: edu.relevantCoursework.trim(),
                font: FONT_FAMILY,
                size: 20,
                color: "000000",
              }),
            ],
          })
        );
      }
    });
  }

  // 4. Work Experience
  const combinedWork = getCombinedWorkExperiences(data);
  if (combinedWork.length > 0) {
    paragraphs.push(createSectionHeading(t.workExperience));
    combinedWork.forEach((work, index) => {
      const period = formatPeriodRange(work.startDate, work.endDate, work.isCurrent, lang);
      paragraphs.push(
        createLeftRightRow(work.company.trim(), period, {
          leftBold: true,
          spacingBefore: index === 0 ? 60 : 140,
        })
      );
      if (work.role.trim()) {
        paragraphs.push(
          new Paragraph({
            spacing: { before: 10, after: 30 },
            children: [
              new TextRun({
                text: work.role.trim(),
                italics: true,
                font: FONT_FAMILY,
                size: 20,
                color: "000000",
              }),
            ],
          })
        );
      }
      work.bullets
        .filter((b) => Boolean(b.trim()))
        .forEach((bullet) => paragraphs.push(createBulletParagraph(bullet)));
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
    paragraphs.push(createSectionHeading(t.projects));
    validProjects.forEach((proj, index) => {
      const period = formatPeriodRange(proj.startDate, proj.endDate, proj.isCurrent, lang);
      paragraphs.push(
        createLeftRightRow(proj.name.trim(), period, {
          leftBold: true,
          spacingBefore: index === 0 ? 60 : 120,
        })
      );
      proj.bullets
        .filter((b) => Boolean(b.trim()))
        .forEach((bullet) => paragraphs.push(createBulletParagraph(bullet)));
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
    paragraphs.push(createSectionHeading(t.organizationExperience));
    validOrgs.forEach((org, index) => {
      const period = formatPeriodRange(org.startDate, org.endDate, org.isCurrent, lang);
      paragraphs.push(
        createLeftRightRow(org.organization.trim(), period, {
          leftBold: true,
          spacingBefore: index === 0 ? 60 : 140,
        })
      );
      if (org.role.trim()) {
        paragraphs.push(
          new Paragraph({
            spacing: { before: 10, after: 30 },
            children: [
              new TextRun({
                text: org.role.trim(),
                italics: true,
                font: FONT_FAMILY,
                size: 20,
                color: "000000",
              }),
            ],
          })
        );
      }
      org.bullets
        .filter((b) => Boolean(b.trim()))
        .forEach((bullet) => paragraphs.push(createBulletParagraph(bullet)));
    });
  }

  // 7. Competition / Achievements
  const validComps = data.competitionExperience.filter(
    (c) => Boolean(c.achievementAndName.trim()) || Boolean(c.year.trim())
  );
  if (data.config.competitionEnabled && validComps.length > 0) {
    paragraphs.push(createSectionHeading(t.competitionExperience));
    validComps.forEach((comp, index) => {
      paragraphs.push(
        createLeftRightRow(comp.achievementAndName.trim(), comp.year, {
          leftBold: false,
          spacingBefore: index === 0 ? 60 : 70,
        })
      );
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
    paragraphs.push(createSectionHeading(t.certification));
    validCerts.forEach((cert, index) => {
      const label = [cert.issuer.trim(), cert.name.trim()].filter(Boolean).join(" - ");
      paragraphs.push(
        createLeftRightRow(label, cert.date, {
          leftBold: false,
          spacingBefore: index === 0 ? 60 : 70,
        })
      );
    });
  }

  // 9. Skills (Wajib)
  const validSkills = data.skills.filter(
    (s) => Boolean(s.category.trim()) || Boolean(s.skills.trim())
  );
  if (validSkills.length > 0) {
    paragraphs.push(createSectionHeading(t.skills));
    validSkills.forEach((skill, index) => {
      const hasCategory = Boolean(skill.category.trim());
      paragraphs.push(
        new Paragraph({
          alignment: AlignmentType.BOTH,
          spacing: { before: index === 0 ? 60 : 40, after: 30 },
          children: [
            ...(hasCategory
              ? [
                  new TextRun({
                    text: `${skill.category.trim()}: `,
                    bold: true,
                    font: FONT_FAMILY,
                    size: 20,
                    color: "000000",
                  }),
                ]
              : []),
            new TextRun({
              text: skill.skills.trim(),
              font: FONT_FAMILY,
              size: 20,
              color: "000000",
            }),
          ],
        })
      );
    });
  }

  const doc = new Document({
    creator: "VitaeCraft",
    title: getFormattedFileName(data.headline.fullName, "docx", lang),
    description: encodeVitaeCraftPayload(data),
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 }, // A4 dalam satuan twips
            margin: { top: 840, right: 840, bottom: 840, left: 840 },
          },
        },
        children: paragraphs,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  downloadBlob(blob, getFormattedFileName(data.headline.fullName, "docx", lang));
}
