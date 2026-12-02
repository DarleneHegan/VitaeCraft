/**
 * ============================================================================
 * js/preview.js — Panel Kanan: Live A4 Preview + Zoom + Auto Multi-Halaman
 * ============================================================================
 * Modul ini menggantikan komponen React `A4Preview.tsx`.
 *
 * Cara kerjanya:
 * 1. Data CV diubah menjadi daftar "blok atomik" (`buildPreviewBlocks`) agar
 *    judul section selalu menempel pada item pertamanya.
 * 2. Semua blok dirender dulu di wadah tersembunyi (`#preview-measure`) dengan
 *    lebar konten persis A4 (688px), lalu tinggi masing-masing blok diukur
 *    memakai `getBoundingClientRect().height`.
 * 3. Jika total tinggi blok melewati tinggi bersih 1 halaman A4 (1019px),
 *    blok berikutnya otomatis dipindahkan ke Halaman 2, 3, dst.
 * 4. `ResizeObserver` memantau ukuran layar agar kertas A4 (794×1123px)
 *    otomatis diperkecil (`transform: scale(...)`) saat mode "Pas Layar".
 */

import { TRANSLATIONS } from "./i18n.js";
import {
  formatPeriodRange,
  getCombinedWorkExperiences,
  getContactParts,
  isCVCompletelyEmpty,
} from "./defaultCv.js";
import { escapeHtml, renderFormattedHtml } from "./textFormat.js";

// Dimensi standar kertas A4 pada 96 DPI (210mm x 297mm)
const A4_WIDTH = 794;
const A4_HEIGHT = 1123;
const PAGE_PADDING_Y = 48;
const PAGE_PADDING_X = 53;
const CONTENT_WIDTH = A4_WIDTH - PAGE_PADDING_X * 2; // 688px
const MAX_CONTENT_HEIGHT = A4_HEIGHT - PAGE_PADDING_Y * 2 - 8; // 1019px

/**
 * Menyusun array blok HTML untuk dokumen CV A4.
 * Dipakai juga oleh fallback print (`exportPdf.js`).
 */
export function buildPreviewBlocks(data, lang) {
  const tPreview = TRANSLATIONS[lang].preview;
  const tCv = TRANSLATIONS[lang].cvTemplate;
  const blocks = [];

  if (isCVCompletelyEmpty(data)) return blocks;

  const contactParts = getContactParts(data);
  const validEducation = data.education.filter(
    (e) =>
      Boolean(e.institutionAndMajor.trim()) ||
      Boolean(e.startDate.trim()) ||
      Boolean(e.endDate.trim()) ||
      Boolean(e.gpa.trim()) ||
      Boolean(e.relevantCoursework.trim())
  );
  const combinedWork = getCombinedWorkExperiences(data);
  const validProjects = data.projects.filter(
    (p) =>
      Boolean(p.name.trim()) ||
      Boolean(p.startDate.trim()) ||
      Boolean(p.endDate.trim()) ||
      p.bullets.some((b) => Boolean(b.trim()))
  );
  const validOrgs = data.organizationExperience.filter(
    (o) =>
      Boolean(o.organization.trim()) ||
      Boolean(o.role.trim()) ||
      Boolean(o.startDate.trim()) ||
      Boolean(o.endDate.trim()) ||
      o.bullets.some((b) => Boolean(b.trim()))
  );
  const validComps = data.competitionExperience.filter(
    (c) => Boolean(c.achievementAndName.trim()) || Boolean(c.year.trim())
  );
  const validCerts = data.certifications.filter(
    (c) =>
      Boolean(c.issuer.trim()) ||
      Boolean(c.name.trim()) ||
      Boolean(c.date.trim())
  );
  const validSkills = data.skills.filter(
    (s) => Boolean(s.category.trim()) || Boolean(s.skills.trim())
  );

  // 1. HEADLINE & KONTAK
  blocks.push({
    id: "header",
    html: `
      <header class="text-center pb-3.5">
        <h2 class="text-[20px] font-bold uppercase tracking-tight text-current break-words leading-tight">
          ${escapeHtml(data.headline.fullName.trim() || tPreview.missingNamePlaceholder)}
        </h2>
        ${
          contactParts.length > 0
            ? `<p class="text-[12.5px] text-current mt-1 break-words">${escapeHtml(contactParts.join(" | "))}</p>`
            : ""
        }
      </header>
    `,
  });

  // 2. SUMMARY
  if (data.summary.trim()) {
    blocks.push({
      id: "summary",
      html: `
        <section aria-label="${escapeHtml(tCv.summary)}" class="pb-3.5">
          <h3 class="text-[13.5px] font-bold uppercase border-b border-current pb-0.5 mb-1.5 text-current">
            ${escapeHtml(tCv.summary)}
          </h3>
          <p class="text-justify whitespace-pre-line break-words text-current">${renderFormattedHtml(data.summary.trim())}</p>
        </section>
      `,
    });
  }

  // 3. EDUCATION
  validEducation.forEach((edu, idx) => {
    const period = formatPeriodRange(edu.startDate, edu.endDate, edu.isCurrent, lang);
    const isLast = idx === validEducation.length - 1;
    blocks.push({
      id: `edu-${edu.id}`,
      html: `
        <div class="${isLast ? "pb-3.5" : "pb-2.5"}">
          ${
            idx === 0
              ? `<h3 class="text-[13.5px] font-bold uppercase border-b border-current pb-0.5 mb-1.5 text-current">${escapeHtml(tCv.education)}</h3>`
              : ""
          }
          <div class="flex flex-wrap items-baseline justify-between gap-x-4">
            <span class="font-bold text-current break-words">${escapeHtml(edu.institutionAndMajor.trim())}</span>
            ${period ? `<span class="text-[12.5px] text-current shrink-0 ml-auto">${escapeHtml(period)}</span>` : ""}
          </div>
          ${edu.gpa.trim() ? `<p class="italic text-current">${escapeHtml(tCv.gpaLabel)}: ${escapeHtml(edu.gpa.trim())}</p>` : ""}
          ${
            edu.relevantCoursework.trim()
              ? `<p class="text-justify text-current break-words"><strong class="font-bold">${escapeHtml(tCv.relevantCourseworkLabel)} </strong>${escapeHtml(edu.relevantCoursework.trim())}</p>`
              : ""
          }
        </div>
      `,
    });
  });

  // 4. WORK EXPERIENCE
  combinedWork.forEach((work, idx) => {
    const period = formatPeriodRange(work.startDate, work.endDate, work.isCurrent, lang);
    const nonEmptyBullets = work.bullets.filter((b) => Boolean(b.trim()));
    const isLast = idx === combinedWork.length - 1;
    blocks.push({
      id: `work-${work.id}`,
      html: `
        <div class="${isLast ? "pb-3.5" : "pb-3"}">
          ${
            idx === 0
              ? `<h3 class="text-[13.5px] font-bold uppercase border-b border-current pb-0.5 mb-1.5 text-current">${escapeHtml(tCv.workExperience)}</h3>`
              : ""
          }
          <div class="flex flex-wrap items-baseline justify-between gap-x-4">
            <span class="font-bold text-current break-words">${escapeHtml(work.company.trim())}</span>
            ${period ? `<span class="text-[12.5px] text-current shrink-0 ml-auto">${escapeHtml(period)}</span>` : ""}
          </div>
          ${work.role.trim() ? `<p class="italic text-current mb-0.5 break-words">${escapeHtml(work.role.trim())}</p>` : ""}
          ${
            nonEmptyBullets.length > 0
              ? `<ul class="list-disc pl-5 space-y-0.5 text-current">
                  ${nonEmptyBullets
                    .map((b) => `<li class="text-justify break-words">${renderFormattedHtml(b.trim())}</li>`)
                    .join("")}
                </ul>`
              : ""
          }
        </div>
      `,
    });
  });

  // 5. PROJECTS
  if (data.config.projectsEnabled && validProjects.length > 0) {
    validProjects.forEach((proj, idx) => {
      const period = formatPeriodRange(proj.startDate, proj.endDate, proj.isCurrent, lang);
      const nonEmptyBullets = proj.bullets.filter((b) => Boolean(b.trim()));
      const isLast = idx === validProjects.length - 1;
      blocks.push({
        id: `proj-${proj.id}`,
        html: `
          <div class="${isLast ? "pb-3.5" : "pb-2.5"}">
            ${
              idx === 0
                ? `<h3 class="text-[13.5px] font-bold uppercase border-b border-current pb-0.5 mb-1.5 text-current">${escapeHtml(tCv.projects)}</h3>`
                : ""
            }
            <div class="flex flex-wrap items-baseline justify-between gap-x-4">
              <span class="font-bold text-current break-words">${escapeHtml(proj.name.trim())}</span>
              ${period ? `<span class="text-[12.5px] text-current shrink-0 ml-auto">${escapeHtml(period)}</span>` : ""}
            </div>
            ${
              nonEmptyBullets.length > 0
                ? `<ul class="list-disc pl-5 space-y-0.5 mt-0.5 text-current">
                    ${nonEmptyBullets
                      .map((b) => `<li class="text-justify break-words">${renderFormattedHtml(b.trim())}</li>`)
                      .join("")}
                  </ul>`
                : ""
            }
          </div>
        `,
      });
    });
  }

  // 6. ORGANIZATION EXPERIENCE
  if (data.config.organizationEnabled && validOrgs.length > 0) {
    validOrgs.forEach((org, idx) => {
      const period = formatPeriodRange(org.startDate, org.endDate, org.isCurrent, lang);
      const nonEmptyBullets = org.bullets.filter((b) => Boolean(b.trim()));
      const isLast = idx === validOrgs.length - 1;
      blocks.push({
        id: `org-${org.id}`,
        html: `
          <div class="${isLast ? "pb-3.5" : "pb-3"}">
            ${
              idx === 0
                ? `<h3 class="text-[13.5px] font-bold uppercase border-b border-current pb-0.5 mb-1.5 text-current">${escapeHtml(tCv.organizationExperience)}</h3>`
                : ""
            }
            <div class="flex flex-wrap items-baseline justify-between gap-x-4">
              <span class="font-bold text-current break-words">${escapeHtml(org.organization.trim())}</span>
              ${period ? `<span class="text-[12.5px] text-current shrink-0 ml-auto">${escapeHtml(period)}</span>` : ""}
            </div>
            ${org.role.trim() ? `<p class="italic text-current mb-0.5 break-words">${escapeHtml(org.role.trim())}</p>` : ""}
            ${
              nonEmptyBullets.length > 0
                ? `<ul class="list-disc pl-5 space-y-0.5 text-current">
                    ${nonEmptyBullets
                      .map((b) => `<li class="text-justify break-words">${renderFormattedHtml(b.trim())}</li>`)
                      .join("")}
                  </ul>`
                : ""
            }
          </div>
        `,
      });
    });
  }

  // 7. COMPETITION / ACHIEVEMENTS
  if (data.config.competitionEnabled && validComps.length > 0) {
    validComps.forEach((comp, idx) => {
      const isLast = idx === validComps.length - 1;
      blocks.push({
        id: `comp-${comp.id}`,
        html: `
          <div class="${isLast ? "pb-3.5" : "pb-1"}">
            ${
              idx === 0
                ? `<h3 class="text-[13.5px] font-bold uppercase border-b border-current pb-0.5 mb-1.5 text-current">${escapeHtml(tCv.competitionExperience)}</h3>`
                : ""
            }
            <div class="flex flex-wrap items-baseline justify-between gap-x-4">
              <span class="text-current break-words">${escapeHtml(comp.achievementAndName.trim())}</span>
              ${comp.year.trim() ? `<span class="text-[12.5px] text-current shrink-0 ml-auto">${escapeHtml(comp.year.trim())}</span>` : ""}
            </div>
          </div>
        `,
      });
    });
  }

  // 8. CERTIFICATION
  if (data.config.certificationEnabled && validCerts.length > 0) {
    validCerts.forEach((cert, idx) => {
      const label = [cert.issuer.trim(), cert.name.trim()].filter(Boolean).join(" - ");
      const isLast = idx === validCerts.length - 1;
      blocks.push({
        id: `cert-${cert.id}`,
        html: `
          <div class="${isLast ? "pb-3.5" : "pb-1"}">
            ${
              idx === 0
                ? `<h3 class="text-[13.5px] font-bold uppercase border-b border-current pb-0.5 mb-1.5 text-current">${escapeHtml(tCv.certification)}</h3>`
                : ""
            }
            <div class="flex flex-wrap items-baseline justify-between gap-x-4">
              <span class="text-current break-words">${escapeHtml(label)}</span>
              ${cert.date.trim() ? `<span class="text-[12.5px] text-current shrink-0 ml-auto">${escapeHtml(cert.date.trim())}</span>` : ""}
            </div>
          </div>
        `,
      });
    });
  }

  // 9. SKILLS
  if (data.config.skillsEnabled && validSkills.length > 0) {
    validSkills.forEach((skill, idx) => {
      const isLast = idx === validSkills.length - 1;
      blocks.push({
        id: `skill-${skill.id}`,
        html: `
          <div class="${isLast ? "pb-2" : "pb-1"}">
            ${
              idx === 0
                ? `<h3 class="text-[13.5px] font-bold uppercase border-b border-current pb-0.5 mb-1.5 text-current">${escapeHtml(tCv.skills)}</h3>`
                : ""
            }
            <p class="text-justify text-current break-words">
              ${skill.category.trim() ? `<strong class="font-bold">${escapeHtml(skill.category.trim())}: </strong>` : ""}
              <span>${escapeHtml(skill.skills.trim())}</span>
            </p>
          </div>
        `,
      });
    });
  }

  return blocks;
}

/**
 * Membuat controller Pratinjau A4 agar state lokal preview (zoomMode,
 * currentPage, fitScale, fullScale, ResizeObserver) tetap rapi terisolasi.
 */
export function createPreviewController(container, { onLoadSample, onFocusFirstInput }) {
  let zoomMode = "fit"; // "fit" atau "100"
  let currentPage = 1;
  let pages = [[]];
  let fitScale = 0.65;
  let fullScale = 1;
  let lastData = null;
  let lastLang = "id";
  let resizeObserver = null;

  /** Menghitung skala kertas A4 sesuai ukuran container viewport saat ini */
  function computeScales() {
    const viewportEl = container.querySelector("#preview-viewport");
    if (!viewportEl) return;
    const clientW = viewportEl.clientWidth;
    const clientH = viewportEl.clientHeight;
    if (clientW <= 0) return;

    const availW = Math.max(clientW - 16, 200);
    const nextFit =
      clientH > 150
        ? Math.min(availW / A4_WIDTH, (clientH - 12) / A4_HEIGHT, 1)
        : Math.min(availW / A4_WIDTH, 1);

    fitScale = Math.max(0.25, Number(nextFit.toFixed(4)));
    fullScale = Number(Math.max(1, clientW / A4_WIDTH).toFixed(4));

    applyScaleToSheet();
  }

  /** Menerapkan transform scale ke elemen kertas A4 tanpa merender ulang isi */
  function applyScaleToSheet() {
    const activeScale = zoomMode === "100" ? fullScale : fitScale;
    const scalerEl = container.querySelector("#preview-sheet-scaler");
    const sheetEl = container.querySelector("#preview-sheet-article");
    if (scalerEl) {
      scalerEl.style.width = `${A4_WIDTH * activeScale}px`;
      scalerEl.style.height = `${A4_HEIGHT * activeScale}px`;
    }
    if (sheetEl) {
      sheetEl.style.transform = `scale(${activeScale})`;
    }
  }

  /** Membangun kerangka panel preview sekali saja, lalu memperbarui isinya */
  function ensureShellMounted() {
    if (container.querySelector("#preview-root")) return;

    container.innerHTML = `
      <div id="preview-root" class="flex flex-col items-center w-full h-full min-h-0">
        <!-- Toolbar Pratinjau (di-mount sekali agar animasi pill geser berjalan mulus) -->
        <div id="preview-toolbar" class="shrink-0 w-full flex flex-wrap items-center justify-between gap-2 mb-2.5 px-4 py-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] shadow-[0_4px_14px_rgba(17,19,23,0.04)]">
          <div class="flex items-center gap-2">
            <span class="w-7 h-7 rounded-full bg-[var(--accent-blue-soft)] text-[var(--accent-blue-text)] inline-flex items-center justify-center shrink-0" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </span>
            <span id="preview-toolbar-title" class="font-display text-sm sm:text-base font-bold tracking-tight text-[var(--text-primary)]"></span>
          </div>

          <div id="preview-zoom-group" class="relative inline-grid grid-cols-2 items-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1" role="group">
            <span
              id="preview-zoom-pill"
              aria-hidden="true"
              class="pointer-events-none absolute top-1 bottom-1 left-1 w-[132px] rounded-full bg-[var(--accent-blue)] shadow-xs transition-transform duration-[400ms] [transition-timing-function:cubic-bezier(0.81,-0.04,0.38,1.5)] translate-x-0"
            ></span>
            <button
              id="btn-zoom-fit"
              type="button"
              data-preview-action="zoom-fit"
              aria-pressed="true"
              class="relative z-10 inline-flex items-center justify-center gap-1.5 min-h-[34px] w-[132px] px-3 py-1 text-sm font-semibold rounded-full whitespace-nowrap transition-colors duration-[400ms] text-white"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M8 3H5a2 2 0 0 0-2 2v3" /><path d="M21 8V5a2 2 0 0 0-2-2h-3" /><path d="M3 16v3a2 2 0 0 0 2 2h3" /><path d="M16 21h3a2 2 0 0 0 2-2v-3" />
              </svg>
              <span id="label-zoom-fit"></span>
            </button>
            <button
              id="btn-zoom-100"
              type="button"
              data-preview-action="zoom-100"
              aria-pressed="false"
              class="relative z-10 inline-flex items-center justify-center gap-1.5 min-h-[34px] w-[132px] px-3 py-1 text-sm font-semibold rounded-full whitespace-nowrap transition-colors duration-[400ms] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /><line x1="11" y1="8" x2="11" y2="14" /><line x1="8" y1="11" x2="14" y2="11" />
              </svg>
              <span id="label-zoom-100"></span>
            </button>
          </div>
        </div>

        <!-- Wadah Pengukur Tinggi Tersembunyi (lebar persis 688px seperti isi A4) -->
        <div
          id="preview-measure"
          aria-hidden="true"
          class="text-[13.5px] leading-[1.42] text-black"
          style="position: fixed; left: -99999px; top: 0; width: ${CONTENT_WIDTH}px; visibility: hidden; pointer-events: none; font-family: Arial, Helvetica, Calibri, sans-serif;"
        ></div>

        <!-- Viewport Kertas A4 -->
        <div id="preview-viewport" class="flex-1 min-h-0 w-full flex justify-center overflow-hidden items-center">
          <div id="preview-sheet-scaler" class="shrink-0 relative" style="width: ${A4_WIDTH * fitScale}px; height: ${A4_HEIGHT * fitScale}px;">
            <article
              id="preview-sheet-article"
              class="bg-white dark:bg-[#131314] text-black dark:text-white border border-[var(--border-control)] shadow-[0_8px_28px_rgba(17,19,23,0.09)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)] rounded-none overflow-hidden selection:bg-[#D3E3FD] selection:text-black dark:selection:bg-[#004A77] dark:selection:text-white transition-colors"
              style="width: ${A4_WIDTH}px; height: ${A4_HEIGHT}px; padding: ${PAGE_PADDING_Y}px ${PAGE_PADDING_X}px; transform: scale(${fitScale}); transform-origin: top left; font-family: Arial, Helvetica, Calibri, sans-serif;"
            ></article>
          </div>
        </div>

        <!-- Navigasi Halaman (muncul hanya jika CV lebih dari 1 halaman A4) -->
        <div id="preview-pagination" class="shrink-0"></div>
      </div>
    `;

    // Pasang Event Delegation di dalam panel Preview (Zoom, Pagination, Empty CTA)
    container.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-preview-action]");
      if (!btn) return;

      const action = btn.dataset.previewAction;
      if (action === "zoom-fit") {
        zoomMode = "fit";
        render(lastData, lastLang);
      } else if (action === "zoom-100") {
        zoomMode = "100";
        render(lastData, lastLang);
      } else if (action === "page-prev") {
        currentPage = Math.max(1, currentPage - 1);
        render(lastData, lastLang);
      } else if (action === "page-next") {
        currentPage = Math.min(pages.length, currentPage + 1);
        render(lastData, lastLang);
      } else if (action === "page-goto") {
        currentPage = Number(btn.dataset.page);
        render(lastData, lastLang);
      } else if (action === "focus-first") {
        onFocusFirstInput();
      } else if (action === "load-sample") {
        onLoadSample();
      }
    });

    // Pantau perubahan ukuran viewport secara otomatis dengan ResizeObserver
    const viewportEl = container.querySelector("#preview-viewport");
    if (viewportEl && typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => computeScales());
      resizeObserver.observe(viewportEl);
    }
    window.addEventListener("resize", () => computeScales());
  }

  /** Render isi pratinjau A4 berdasarkan data CV dan bahasa aktif */
  function render(data, lang) {
    lastData = data;
    lastLang = lang;
    ensureShellMounted();

    const tPreview = TRANSLATIONS[lang].preview;
    const isEmpty = isCVCompletelyEmpty(data);
    const blocks = buildPreviewBlocks(data, lang);

    // 1. Update Toolbar (tanpa mengganti innerHTML agar transisi pill geser tetap mulus)
    const toolbarTitleEl = container.querySelector("#preview-toolbar-title");
    const zoomGroupEl = container.querySelector("#preview-zoom-group");
    const zoomPillEl = container.querySelector("#preview-zoom-pill");
    const btnZoomFit = container.querySelector("#btn-zoom-fit");
    const btnZoom100 = container.querySelector("#btn-zoom-100");
    const labelZoomFit = container.querySelector("#label-zoom-fit");
    const labelZoom100 = container.querySelector("#label-zoom-100");

    if (toolbarTitleEl) toolbarTitleEl.textContent = tPreview.toolbarTitle;
    if (zoomGroupEl) zoomGroupEl.setAttribute("aria-label", tPreview.zoomGroupLabel);
    if (labelZoomFit) labelZoomFit.textContent = tPreview.fitScreen;
    if (labelZoom100) labelZoom100.textContent = tPreview.fullSize;

    if (zoomPillEl) {
      zoomPillEl.classList.toggle("translate-x-[132px]", zoomMode === "100");
      zoomPillEl.classList.toggle("translate-x-0", zoomMode === "fit");
    }
    if (btnZoomFit) {
      btnZoomFit.setAttribute("aria-pressed", String(zoomMode === "fit"));
      btnZoomFit.className = `relative z-10 inline-flex items-center justify-center gap-1.5 min-h-[34px] w-[132px] px-3 py-1 text-sm font-semibold rounded-full whitespace-nowrap transition-colors duration-[400ms] ${
        zoomMode === "fit"
          ? "text-white"
          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      }`;
    }
    if (btnZoom100) {
      btnZoom100.setAttribute("aria-pressed", String(zoomMode === "100"));
      btnZoom100.className = `relative z-10 inline-flex items-center justify-center gap-1.5 min-h-[34px] w-[132px] px-3 py-1 text-sm font-semibold rounded-full whitespace-nowrap transition-colors duration-[400ms] ${
        zoomMode === "100"
          ? "text-white"
          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      }`;
    }

    // 2. Update kelas scroll viewport sesuai mode zoom
    const viewportEl = container.querySelector("#preview-viewport");
    viewportEl.className = `flex-1 min-h-0 w-full flex justify-center ${
      zoomMode === "100"
        ? "overflow-y-auto overflow-x-hidden items-start"
        : "overflow-hidden items-center"
    }`;

    // 3. Ukur tinggi tiap blok di wadah tersembunyi untuk menentukan pembagian halaman
    const measureEl = container.querySelector("#preview-measure");
    if (isEmpty || blocks.length === 0) {
      measureEl.innerHTML = "";
      pages = [[]];
      currentPage = 1;
    } else {
      measureEl.innerHTML = blocks
        .map((b) => `<div data-block-id="${escapeHtml(b.id)}">${b.html}</div>`)
        .join("");

      const nextPages = [[]];
      let currentHeight = 0;

      blocks.forEach((block, index) => {
        const el = measureEl.querySelector(`[data-block-id="${CSS.escape(block.id)}"]`);
        const h = el ? el.getBoundingClientRect().height : 0;
        const activePageBlocks = nextPages[nextPages.length - 1];

        if (activePageBlocks.length > 0 && currentHeight + h > MAX_CONTENT_HEIGHT) {
          nextPages.push([index]);
          currentHeight = h;
        } else {
          activePageBlocks.push(index);
          currentHeight += h;
        }
      });

      pages = nextPages;
      if (currentPage > pages.length) currentPage = pages.length;
      if (currentPage < 1) currentPage = 1;
    }

    const totalPages = Math.max(1, pages.length);
    const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
    const activeBlockIndices = pages[safeCurrentPage - 1] ?? [];

    // 4. Render isi kertas A4 (Kosong atau Halaman aktif)
    const sheetEl = container.querySelector("#preview-sheet-article");
    sheetEl.setAttribute(
      "aria-label",
      `${tPreview.canvasAriaLabel} (${tPreview.pageOf(safeCurrentPage, totalPages)})`
    );

    if (isEmpty) {
      sheetEl.innerHTML = `
        <div class="h-full flex flex-col items-center justify-center text-center px-10 py-12 rounded-[28px] border-2 border-dashed border-[var(--border-control)] bg-[#F0F4F9] dark:bg-[#1E1F20] text-[#1F1F1F] dark:text-white transition-colors">
          <h3 class="text-xl font-bold text-[#1F1F1F] dark:text-white mb-2">
            ${escapeHtml(tPreview.emptyTitle)}
          </h3>
          <p class="text-sm text-[#444746] dark:text-[#C4C7C5] max-w-md leading-relaxed">
            ${escapeHtml(tPreview.emptyDesc)}
          </p>
        </div>
      `;
    } else {
      sheetEl.innerHTML = `
        <div class="text-[13.5px] leading-[1.42] text-current">
          ${activeBlockIndices
            .map((idx) => (blocks[idx] ? `<div>${blocks[idx].html}</div>` : ""))
            .join("")}
        </div>
      `;
    }

    // 5. Render Navigasi Pagination (jika lebih dari 1 halaman)
    const paginationEl = container.querySelector("#preview-pagination");
    if (!isEmpty && totalPages > 1) {
      const pageButtons = Array.from({ length: totalPages }, (_, i) => i + 1)
        .map(
          (pageNum) => `
          <button
            type="button"
            data-preview-action="page-goto"
            data-page="${pageNum}"
            ${pageNum === safeCurrentPage ? 'aria-current="page"' : ""}
            class="min-w-[32px] h-[32px] px-2 rounded-full text-xs font-bold transition-colors ${
              pageNum === safeCurrentPage
                ? "bg-[var(--accent-blue)] text-white shadow-xs"
                : "bg-transparent hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }"
          >
            ${pageNum}
          </button>
        `
        )
        .join("");

      paginationEl.innerHTML = `
        <nav
          aria-label="${escapeHtml(tPreview.paginationAriaLabel)}"
          class="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] shadow-[0_4px_14px_rgba(17,19,23,0.05)]"
        >
          <button
            type="button"
            data-preview-action="page-prev"
            ${safeCurrentPage <= 1 ? "disabled" : ""}
            aria-label="${escapeHtml(tPreview.prevPage)}"
            class="inline-flex items-center gap-1 min-h-[32px] px-3 py-1 rounded-full text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--border-hairline)] text-[var(--text-primary)] disabled:opacity-40 transition-colors"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            <span class="hidden sm:inline">${escapeHtml(tPreview.prevPage)}</span>
          </button>

          <div class="flex items-center gap-1 px-1">${pageButtons}</div>

          <button
            type="button"
            data-preview-action="page-next"
            ${safeCurrentPage >= totalPages ? "disabled" : ""}
            aria-label="${escapeHtml(tPreview.nextPage)}"
            class="inline-flex items-center gap-1 min-h-[32px] px-3 py-1 rounded-full text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--border-hairline)] text-[var(--text-primary)] disabled:opacity-40 transition-colors"
          >
            <span class="hidden sm:inline">${escapeHtml(tPreview.nextPage)}</span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>

          <span class="text-[11px] font-semibold text-[var(--text-secondary)] pl-1.5 pr-1 border-l border-[var(--border-hairline)]">
            ${escapeHtml(tPreview.pageOf(safeCurrentPage, totalPages))}
          </span>
        </nav>
      `;
    } else {
      paginationEl.innerHTML = "";
    }

    // 6. Hitung ulang skala kertas setelah DOM ter-update
    requestAnimationFrame(() => computeScales());
  }

  return {
    render,
    recalculateScale: computeScales,
  };
}
