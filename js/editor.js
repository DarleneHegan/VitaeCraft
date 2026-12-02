/**
 * ============================================================================
 * js/editor.js — Panel Kiri: Form Editor CV (9 Bagian)
 * ============================================================================
 * Modul ini menggantikan komponen React `CVEditor.tsx`.
 *
 * Konsep penting Vanilla JS yang dipelajari di file ini:
 * 1. Template Literals (`...`) untuk menyusun HTML dari data JavaScript.
 * 2. Event Delegation: Alih-alih memasang ratusan `addEventListener` ke setiap
 *    input dan tombol, kita cukup pasang 1 listener di container `#panel-editor`
 *    lalu membaca atribut `data-*` dari elemen yang diklik/diketik.
 * 3. Menghindari kursor hilang saat mengetik:
 *    - Saat mengetik teks (`input`), kita TIDAK merender ulang seluruh editor.
 *      Kita hanya update state, lalu memanggil `updateEditorMeta()` (update
 *      badge status, word counter, dan border section) + `renderPreview()`.
 *    - `renderEditor()` hanya dipanggil saat struktur DOM berubah (tambah/hapus
 *      item, centang bagian opsional, ganti bahasa, muat contoh, atau reset).
 */

import { TRANSLATIONS } from "./i18n.js";
import { escapeHtml, toggleBoldMarkup } from "./textFormat.js";

/** Membuat ID unik sederhana untuk setiap item baru (Pendidikan, Kerja, dll.) */
function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// ============================================================================
// IKON SVG (Helper agar markup tetap rapi)
// ============================================================================

const TRASH_ICON = `
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M3 6h18" />
    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    <line x1="10" y1="11" x2="10" y2="17" />
    <line x1="14" y1="11" x2="14" y2="17" />
  </svg>
`;

const PLUS_ICON = `
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
`;

function getSectionIcon(sectionId) {
  switch (sectionId) {
    case "section-headline":
      return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>`;
    case "section-summary":
      return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>`;
    case "section-education":
      return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></svg>`;
    case "section-work":
      return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="14" x="2" y="7" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>`;
    case "section-projects":
      return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></svg>`;
    case "section-organization":
      return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>`;
    case "section-competition":
      return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" /><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" /></svg>`;
    case "section-certification":
      return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="6" /><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" /></svg>`;
    default:
      return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>`;
  }
}

// ============================================================================
// KELAS TAILWIND YANG SERING DIPAKAI ULANG
// ============================================================================

const INPUT_BASE =
  "w-full min-h-[40px] px-3.5 py-2 rounded-xl bg-[var(--bg-input)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/75 border border-[var(--border-control)] focus:border-[var(--accent-blue)] focus:ring-2 focus:ring-[var(--accent-blue)]/20 text-sm font-medium transition-colors";

const CHIP_ADD_BTN =
  "inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full bg-[#12151C] text-[var(--accent-lime)] hover:bg-[#232834] active:opacity-90 text-[13px] font-bold shadow-xs transition-colors";

const DELETE_BTN =
  "inline-flex items-center justify-center w-9 h-9 rounded-full text-[var(--status-red)] bg-[var(--bg-input)] hover:bg-[var(--status-red-soft)] active:opacity-80 border border-[var(--border-control)] transition-colors shrink-0";

// ============================================================================
// SUB-TEMPLATE HELPER (Pengganti Sub-Komponen React)
// ============================================================================

/** Template input periode tanggal (Bulan Mulai, Bulan Selesai, & Checkbox Saat Ini) */
function renderPeriodFields({ listName, itemId, idPrefix, startDate, endDate, isCurrent, labels }) {
  return `
    <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
      <div class="sm:col-span-4">
        <label for="${idPrefix}-start" class="block text-[13px] font-semibold text-[var(--text-primary)] mb-1">
          ${escapeHtml(labels.startLabel)}
        </label>
        <input
          id="${idPrefix}-start"
          type="month"
          value="${escapeHtml(startDate)}"
          data-list="${listName}"
          data-id="${itemId}"
          data-field="startDate"
          class="${INPUT_BASE}"
        />
      </div>

      <div class="sm:col-span-4">
        <label for="${idPrefix}-end" class="block text-[13px] font-semibold text-[var(--text-primary)] mb-1">
          ${escapeHtml(labels.endLabel)}
        </label>
        <input
          id="${idPrefix}-end"
          type="month"
          value="${isCurrent ? "" : escapeHtml(endDate)}"
          ${isCurrent ? 'disabled aria-disabled="true"' : 'aria-disabled="false"'}
          data-list="${listName}"
          data-id="${itemId}"
          data-field="endDate"
          class="${INPUT_BASE} ${isCurrent ? "opacity-60 bg-[var(--bg-subtle)]" : ""}"
        />
      </div>

      <div class="sm:col-span-4">
        <label for="${idPrefix}-current" class="flex items-center gap-2.5 min-h-[40px] px-3 py-1.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-control)] text-[13px] font-semibold text-[var(--text-primary)]">
          <input
            id="${idPrefix}-current"
            type="checkbox"
            ${isCurrent ? "checked" : ""}
            data-list="${listName}"
            data-id="${itemId}"
            data-field="isCurrent"
            class="w-4 h-4 rounded accent-[var(--accent-blue)] border border-[var(--border-control)]"
          />
          <span>${escapeHtml(labels.currentLabel)}</span>
        </label>
      </div>
    </div>
  `;
}

/** Template satu baris input bullet point lengkap dengan tombol Bold (B) dan Hapus */
function renderBulletRow({
  id,
  listName,
  itemId,
  bIndex,
  value,
  ariaLabel,
  placeholder,
  canDelete,
  deleteAriaLabel,
  deleteTitle,
  boldTitle,
  boldAriaLabel,
}) {
  return `
    <div class="flex items-start gap-2">
      <label for="${id}" class="sr-only">${escapeHtml(ariaLabel)}</label>
      <span class="mt-2.5 text-[13px] font-bold text-[var(--text-secondary)] select-none" aria-hidden="true">•</span>
      <input
        id="${id}"
        type="text"
        value="${escapeHtml(value)}"
        data-list="${listName}"
        data-id="${itemId}"
        data-bullet-index="${bIndex}"
        data-supports-bold="true"
        placeholder="${escapeHtml(placeholder)}"
        class="${INPUT_BASE}"
      />
      <button
        type="button"
        data-action="bold-target"
        data-target-id="${id}"
        aria-label="${escapeHtml(boldAriaLabel)}"
        title="${escapeHtml(boldTitle)}"
        class="inline-flex items-center justify-center w-9 h-9 rounded-full text-[13px] font-extrabold text-[var(--text-primary)] bg-[var(--bg-input)] hover:bg-[var(--bg-subtle)] active:opacity-80 border border-[var(--border-control)] transition-colors shrink-0"
      >
        B
      </button>
      ${
        canDelete
          ? `<button
              type="button"
              data-action="delete-bullet"
              data-list="${listName}"
              data-id="${itemId}"
              data-bullet-index="${bIndex}"
              aria-label="${escapeHtml(deleteAriaLabel)}"
              title="${escapeHtml(deleteTitle)}"
              class="${DELETE_BTN}"
            >
              ${TRASH_ICON}
            </button>`
          : ""
      }
    </div>
  `;
}

/** Menghitung class border kartu section (merah jika error, biru jika aktif) */
function getSectionBorderClasses(sectionId, activeSection, showValidationErrors, hasError) {
  if (showValidationErrors && hasError) {
    return "border-[var(--status-red)] ring-2 ring-[var(--status-red)]/20";
  }
  if (activeSection === sectionId) {
    return "border-[var(--accent-blue)] ring-2 ring-[var(--accent-blue)]/20";
  }
  return "border-[var(--border-hairline)]";
}

/** Menghitung tampilan & teks badge wajib (Wajib / Lengkap / Belum Lengkap) */
function getRequiredBadgeInfo(isComplete, hasError, showValidationErrors, badges) {
  if (showValidationErrors && hasError) {
    return {
      text: badges.requiredIncomplete,
      cls: "px-2.5 py-1 rounded-full text-[13px] font-semibold bg-[var(--status-red-soft)] text-[var(--status-red)] border-[var(--status-red)]",
    };
  }
  if (isComplete) {
    return {
      text: badges.requiredComplete,
      cls: "px-2.5 py-1 rounded-full text-[13px] font-semibold bg-[var(--accent-lime)] text-[#111317]",
    };
  }
  return {
    text: badges.required,
    cls: "px-2.5 py-1 rounded-full text-[13px] font-semibold bg-[var(--accent-blue-soft)] text-[var(--accent-blue-text)]",
  };
}

// ============================================================================
// FUNGSI UTAMA: RENDER SELURUH FORM EDITOR
// ============================================================================

export function renderEditor(container, { data, lang, errors, showValidationErrors, activeSection }) {
  const t = TRANSLATIONS[lang].editor;

  const isHeadlineComplete =
    Boolean(data.headline.fullName.trim()) &&
    Boolean(data.headline.phone.trim()) &&
    Boolean(data.headline.email.trim());
  const hasHeadlineError = Boolean(errors.fullName || errors.phone || errors.email);
  const isSummaryComplete = Boolean(data.summary.trim());
  const isEducationComplete = data.education.some((e) => Boolean(e.institutionAndMajor.trim()));
  const isWorkComplete = data.workExperience.some(
    (w) => Boolean(w.company.trim()) && Boolean(w.role.trim())
  );

  const summaryWordCount = data.summary.trim()
    ? data.summary.trim().split(/\s+/).length
    : 0;

  const headlineBadge = getRequiredBadgeInfo(isHeadlineComplete, hasHeadlineError, showValidationErrors, t.badges);
  const summaryBadge = getRequiredBadgeInfo(isSummaryComplete, Boolean(errors.summary), showValidationErrors, t.badges);
  const eduBadge = getRequiredBadgeInfo(isEducationComplete, Boolean(errors.education), showValidationErrors, t.badges);
  const workBadge = getRequiredBadgeInfo(isWorkComplete, Boolean(errors.workExperience), showValidationErrors, t.badges);

  container.innerHTML = `
    <div class="space-y-4">

      <!-- 1. HEADLINE & KONTAK (Wajib) -->
      <section
        id="section-headline"
        data-section-card="section-headline"
        class="bg-[var(--bg-surface)] border rounded-[22px] p-4 sm:p-5 shadow-[0_6px_20px_rgba(17,19,23,0.04)] transition-all ${getSectionBorderClasses("section-headline", activeSection, showValidationErrors, hasHeadlineError)}"
      >
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3.5 border-b border-[var(--border-hairline)]">
          <div class="flex items-start gap-3">
            <span class="w-9 h-9 rounded-full bg-[#12151C] text-[var(--accent-lime)] inline-flex items-center justify-center shrink-0 mt-0.5">
              ${getSectionIcon("section-headline")}
            </span>
            <div>
              <h2 class="font-display text-base sm:text-[17px] font-bold text-[var(--text-primary)]">${escapeHtml(t.headline.title)}</h2>
              <p class="text-[13px] text-[var(--text-secondary)] mt-0.5">${escapeHtml(t.headline.desc)}</p>
            </div>
          </div>
          <span id="badge-headline" class="${headlineBadge.cls}">${escapeHtml(headlineBadge.text)}</span>
        </div>

        <div class="space-y-4">
          <div>
            <label for="input-fullName" class="block text-[13px] font-semibold text-[var(--text-primary)] mb-1.5">
              ${escapeHtml(t.headline.fullNameLabel)} <span class="text-[var(--status-red)]">*</span>
            </label>
            <input
              id="input-fullName"
              type="text"
              value="${escapeHtml(data.headline.fullName)}"
              data-headline-field="fullName"
              placeholder="${escapeHtml(t.headline.fullNamePlaceholder || "")}"
              aria-required="true"
              aria-invalid="${Boolean(showValidationErrors && errors.fullName)}"
              ${showValidationErrors && errors.fullName ? 'aria-describedby="err-fullName"' : ""}
              class="${INPUT_BASE} ${showValidationErrors && errors.fullName ? "border-[var(--status-red)] bg-[var(--status-red-soft)]" : ""}"
            />
            ${
              showValidationErrors && errors.fullName
                ? `<p id="err-fullName" role="alert" class="mt-1.5 text-[13px] font-semibold text-[var(--status-red)]">${escapeHtml(t.warningPrefix)} ${escapeHtml(errors.fullName)}</p>`
                : ""
            }
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="input-phone" class="block text-[13px] font-semibold text-[var(--text-primary)] mb-1.5">
                ${escapeHtml(t.headline.phoneLabel)} <span class="text-[var(--status-red)]">*</span>
              </label>
              <input
                id="input-phone"
                type="tel"
                value="${escapeHtml(data.headline.phone)}"
                data-headline-field="phone"
                placeholder="${escapeHtml(t.headline.phonePlaceholder)}"
                aria-required="true"
                aria-invalid="${Boolean(showValidationErrors && errors.phone)}"
                ${showValidationErrors && errors.phone ? 'aria-describedby="err-phone"' : ""}
                class="${INPUT_BASE} ${showValidationErrors && errors.phone ? "border-[var(--status-red)] bg-[var(--status-red-soft)]" : ""}"
              />
              ${
                showValidationErrors && errors.phone
                  ? `<p id="err-phone" role="alert" class="mt-1.5 text-[13px] font-semibold text-[var(--status-red)]">${escapeHtml(t.warningPrefix)} ${escapeHtml(errors.phone)}</p>`
                  : ""
              }
            </div>

            <div>
              <label for="input-email" class="block text-[13px] font-semibold text-[var(--text-primary)] mb-1.5">
                ${escapeHtml(t.headline.emailLabel)} <span class="text-[var(--status-red)]">*</span>
              </label>
              <input
                id="input-email"
                type="email"
                value="${escapeHtml(data.headline.email)}"
                data-headline-field="email"
                placeholder="${escapeHtml(t.headline.emailPlaceholder)}"
                aria-required="true"
                aria-invalid="${Boolean(showValidationErrors && errors.email)}"
                ${showValidationErrors && errors.email ? 'aria-describedby="err-email"' : ""}
                class="${INPUT_BASE} ${showValidationErrors && errors.email ? "border-[var(--status-red)] bg-[var(--status-red-soft)]" : ""}"
              />
              ${
                showValidationErrors && errors.email
                  ? `<p id="err-email" role="alert" class="mt-1.5 text-[13px] font-semibold text-[var(--status-red)]">${escapeHtml(t.warningPrefix)} ${escapeHtml(errors.email)}</p>`
                  : ""
              }
            </div>

            <div>
              <label for="input-linkedin" class="block text-[13px] font-semibold text-[var(--text-primary)] mb-1.5">
                ${escapeHtml(t.headline.linkedinLabel)}
              </label>
              <input
                id="input-linkedin"
                type="text"
                value="${escapeHtml(data.headline.linkedin)}"
                data-headline-field="linkedin"
                placeholder="${escapeHtml(t.headline.linkedinPlaceholder)}"
                class="${INPUT_BASE}"
              />
            </div>

            <div>
              <label for="input-portfolio" class="block text-[13px] font-semibold text-[var(--text-primary)] mb-1.5">
                ${escapeHtml(t.headline.portfolioLabel)}
              </label>
              <input
                id="input-portfolio"
                type="text"
                value="${escapeHtml(data.headline.portfolio)}"
                data-headline-field="portfolio"
                placeholder="${escapeHtml(t.headline.portfolioPlaceholder)}"
                class="${INPUT_BASE}"
              />
            </div>
          </div>
        </div>
      </section>

      <!-- 2. SUMMARY (Wajib) -->
      <section
        id="section-summary"
        data-section-card="section-summary"
        class="bg-[var(--bg-surface)] border rounded-[22px] p-4 sm:p-5 shadow-[0_6px_20px_rgba(17,19,23,0.04)] transition-all ${getSectionBorderClasses("section-summary", activeSection, showValidationErrors, Boolean(errors.summary))}"
      >
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3.5 border-b border-[var(--border-hairline)]">
          <div class="flex items-start gap-3">
            <span class="w-9 h-9 rounded-full bg-[#12151C] text-[var(--accent-lime)] inline-flex items-center justify-center shrink-0 mt-0.5">
              ${getSectionIcon("section-summary")}
            </span>
            <div>
              <h2 class="font-display text-base sm:text-[17px] font-bold text-[var(--text-primary)]">${escapeHtml(t.summary.title)}</h2>
              <p class="text-[13px] text-[var(--text-secondary)] mt-0.5">${escapeHtml(t.summary.desc)}</p>
            </div>
          </div>
          <span id="badge-summary" class="${summaryBadge.cls}">${escapeHtml(summaryBadge.text)}</span>
        </div>

        <div>
          <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <label for="input-summary" class="block text-[13px] font-semibold text-[var(--text-primary)]">
              ${escapeHtml(t.summary.label)} <span class="text-[var(--status-red)]">*</span>
            </label>
            <div class="flex items-center gap-2">
              <button
                type="button"
                data-action="bold-target"
                data-target-id="input-summary"
                aria-label="${escapeHtml(t.formatting.boldAria)}"
                title="${escapeHtml(t.formatting.boldTitle)}"
                class="inline-flex items-center justify-center h-7 px-2.5 rounded-full text-[13px] font-extrabold text-[var(--text-primary)] bg-[var(--bg-input)] hover:bg-[var(--bg-subtle)] active:opacity-80 border border-[var(--border-control)] transition-colors"
              >
                B
              </button>
              <span id="summary-word-count" class="text-[13px] text-[var(--text-secondary)]">
                ${escapeHtml(t.summary.wordCount(summaryWordCount))}
              </span>
            </div>
          </div>
          <textarea
            id="input-summary"
            rows="4"
            data-summary-field="true"
            data-supports-bold="true"
            placeholder="${escapeHtml(t.summary.placeholder)}"
            aria-required="true"
            aria-invalid="${Boolean(showValidationErrors && errors.summary)}"
            ${showValidationErrors && errors.summary ? 'aria-describedby="err-summary"' : ""}
            class="${INPUT_BASE} py-2.5 ${showValidationErrors && errors.summary ? "border-[var(--status-red)] bg-[var(--status-red-soft)]" : ""}"
          >${escapeHtml(data.summary)}</textarea>
          <p class="mt-1.5 text-xs text-[var(--text-secondary)]">${escapeHtml(t.formatting.boldHint)}</p>
          ${
            showValidationErrors && errors.summary
              ? `<p id="err-summary" role="alert" class="mt-1.5 text-[13px] font-semibold text-[var(--status-red)]">${escapeHtml(t.warningPrefix)} ${escapeHtml(errors.summary)}</p>`
              : ""
          }
        </div>
      </section>

      <!-- 3. EDUCATION (Wajib) -->
      <section
        id="section-education"
        data-section-card="section-education"
        class="bg-[var(--bg-surface)] border rounded-[22px] p-4 sm:p-5 shadow-[0_6px_20px_rgba(17,19,23,0.04)] transition-all ${getSectionBorderClasses("section-education", activeSection, showValidationErrors, Boolean(errors.education))}"
      >
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3.5 border-b border-[var(--border-hairline)]">
          <div class="flex items-start gap-3">
            <span class="w-9 h-9 rounded-full bg-[#12151C] text-[var(--accent-lime)] inline-flex items-center justify-center shrink-0 mt-0.5">
              ${getSectionIcon("section-education")}
            </span>
            <div>
              <h2 class="font-display text-base sm:text-[17px] font-bold text-[var(--text-primary)]">${escapeHtml(t.education.title)}</h2>
              <p class="text-[13px] text-[var(--text-secondary)] mt-0.5">${escapeHtml(t.education.desc)}</p>
            </div>
          </div>
          <span id="badge-education" class="${eduBadge.cls}">${escapeHtml(eduBadge.text)}</span>
        </div>

        ${
          showValidationErrors && errors.education
            ? `<div role="alert" class="mb-4 p-3 rounded-lg bg-[var(--status-red-soft)] border border-[var(--status-red)] text-[13px] font-semibold text-[var(--status-red)]">${escapeHtml(t.warningPrefix)} ${escapeHtml(errors.education)}</div>`
            : ""
        }

        <div class="space-y-4">
          ${data.education
            .map((edu, index) => {
              const itemError = showValidationErrors ? errors.educationItems?.[edu.id] : undefined;
              return `
                <div class="p-5 rounded-[22px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-3.5">
                  <div class="flex items-center justify-between gap-2">
                    <h3 class="text-[13px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                      ${escapeHtml(t.education.itemTitle(index + 1))}
                    </h3>
                    ${
                      data.education.length > 1
                        ? `<button type="button" data-action="delete-item" data-list="education" data-id="${edu.id}" aria-label="${escapeHtml(t.education.deleteAria(index + 1))}" title="${escapeHtml(t.education.deleteAria(index + 1))}" class="${DELETE_BTN}">${TRASH_ICON}</button>`
                        : ""
                    }
                  </div>

                  <div>
                    <label for="edu-inst-${edu.id}" class="block text-[13px] font-semibold text-[var(--text-primary)] mb-1">
                      ${escapeHtml(t.education.instLabel)} <span class="text-[var(--status-red)]">*</span>
                    </label>
                    <input
                      id="edu-inst-${edu.id}"
                      type="text"
                      value="${escapeHtml(edu.institutionAndMajor)}"
                      data-list="education"
                      data-id="${edu.id}"
                      data-field="institutionAndMajor"
                      placeholder="${escapeHtml(t.education.instPlaceholder)}"
                      aria-required="true"
                      aria-invalid="${Boolean(itemError?.institutionAndMajor)}"
                      class="${INPUT_BASE} ${itemError?.institutionAndMajor ? "border-[var(--status-red)] bg-[var(--status-red-soft)]" : ""}"
                    />
                    ${
                      itemError?.institutionAndMajor
                        ? `<p class="mt-1 text-[13px] font-semibold text-[var(--status-red)]">${escapeHtml(itemError.institutionAndMajor)}</p>`
                        : ""
                    }
                  </div>

                  ${renderPeriodFields({
                    listName: "education",
                    itemId: edu.id,
                    idPrefix: `edu-${edu.id}`,
                    startDate: edu.startDate,
                    endDate: edu.endDate,
                    isCurrent: edu.isCurrent,
                    labels: t.period,
                  })}

                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label for="edu-gpa-${edu.id}" class="block text-[13px] font-semibold text-[var(--text-primary)] mb-1">
                        ${escapeHtml(t.education.gpaLabel)}
                      </label>
                      <input
                        id="edu-gpa-${edu.id}"
                        type="text"
                        value="${escapeHtml(edu.gpa)}"
                        data-list="education"
                        data-id="${edu.id}"
                        data-field="gpa"
                        placeholder="${escapeHtml(t.education.gpaPlaceholder)}"
                        class="${INPUT_BASE}"
                      />
                    </div>
                    <div class="sm:col-span-2">
                      <label for="edu-coursework-${edu.id}" class="block text-[13px] font-semibold text-[var(--text-primary)] mb-1">
                        ${escapeHtml(t.education.courseworkLabel)}
                      </label>
                      <input
                        id="edu-coursework-${edu.id}"
                        type="text"
                        value="${escapeHtml(edu.relevantCoursework)}"
                        data-list="education"
                        data-id="${edu.id}"
                        data-field="relevantCoursework"
                        placeholder="${escapeHtml(t.education.courseworkPlaceholder)}"
                        class="${INPUT_BASE}"
                      />
                    </div>
                  </div>
                </div>
              `;
            })
            .join("")}

          <button type="button" data-action="add-item" data-list="education" class="${CHIP_ADD_BTN}">
            ${PLUS_ICON}
            <span>${escapeHtml(t.education.addBtn)}</span>
          </button>
        </div>
      </section>

      <!-- 4. WORK EXPERIENCE (Wajib) -->
      <section
        id="section-work"
        data-section-card="section-work"
        class="bg-[var(--bg-surface)] border rounded-[22px] p-4 sm:p-5 shadow-[0_6px_20px_rgba(17,19,23,0.04)] transition-all ${getSectionBorderClasses("section-work", activeSection, showValidationErrors, Boolean(errors.workExperience))}"
      >
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3.5 border-b border-[var(--border-hairline)]">
          <div class="flex items-start gap-3">
            <span class="w-9 h-9 rounded-full bg-[#12151C] text-[var(--accent-lime)] inline-flex items-center justify-center shrink-0 mt-0.5">
              ${getSectionIcon("section-work")}
            </span>
            <div>
              <h2 class="font-display text-base sm:text-[17px] font-bold text-[var(--text-primary)]">${escapeHtml(t.work.title)}</h2>
              <p class="text-[13px] text-[var(--text-secondary)] mt-0.5">${escapeHtml(t.work.desc)}</p>
            </div>
          </div>
          <span id="badge-work" class="${workBadge.cls}">${escapeHtml(workBadge.text)}</span>
        </div>

        ${
          showValidationErrors && errors.workExperience
            ? `<div role="alert" class="mb-4 p-3 rounded-lg bg-[var(--status-red-soft)] border border-[var(--status-red)] text-[13px] font-semibold text-[var(--status-red)]">${escapeHtml(t.warningPrefix)} ${escapeHtml(errors.workExperience)}</div>`
            : ""
        }

        <div class="space-y-4">
          ${data.workExperience
            .map((work, index) => {
              const itemError = showValidationErrors ? errors.workItems?.[work.id] : undefined;
              return `
                <div class="p-5 rounded-[22px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-3.5">
                  <div class="flex items-center justify-between gap-2">
                    <h3 class="text-[13px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                      ${escapeHtml(t.work.itemTitle(index + 1))}
                    </h3>
                    ${
                      data.workExperience.length > 1
                        ? `<button type="button" data-action="delete-item" data-list="workExperience" data-id="${work.id}" aria-label="${escapeHtml(t.work.deleteAria(index + 1))}" title="${escapeHtml(t.work.deleteAria(index + 1))}" class="${DELETE_BTN}">${TRASH_ICON}</button>`
                        : ""
                    }
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label for="work-company-${work.id}" class="block text-[13px] font-semibold text-[var(--text-primary)] mb-1">
                        ${escapeHtml(t.work.companyLabel)} <span class="text-[var(--status-red)]">*</span>
                      </label>
                      <input
                        id="work-company-${work.id}"
                        type="text"
                        value="${escapeHtml(work.company)}"
                        data-list="workExperience"
                        data-id="${work.id}"
                        data-field="company"
                        placeholder="${escapeHtml(t.work.companyPlaceholder)}"
                        aria-required="true"
                        aria-invalid="${Boolean(itemError?.company)}"
                        class="${INPUT_BASE} ${itemError?.company ? "border-[var(--status-red)] bg-[var(--status-red-soft)]" : ""}"
                      />
                      ${
                        itemError?.company
                          ? `<p class="mt-1 text-[13px] font-semibold text-[var(--status-red)]">${escapeHtml(itemError.company)}</p>`
                          : ""
                      }
                    </div>

                    <div>
                      <label for="work-role-${work.id}" class="block text-[13px] font-semibold text-[var(--text-primary)] mb-1">
                        ${escapeHtml(t.work.roleLabel)} <span class="text-[var(--status-red)]">*</span>
                      </label>
                      <input
                        id="work-role-${work.id}"
                        type="text"
                        value="${escapeHtml(work.role)}"
                        data-list="workExperience"
                        data-id="${work.id}"
                        data-field="role"
                        placeholder="${escapeHtml(t.work.rolePlaceholder)}"
                        aria-required="true"
                        aria-invalid="${Boolean(itemError?.role)}"
                        class="${INPUT_BASE} ${itemError?.role ? "border-[var(--status-red)] bg-[var(--status-red-soft)]" : ""}"
                      />
                      ${
                        itemError?.role
                          ? `<p class="mt-1 text-[13px] font-semibold text-[var(--status-red)]">${escapeHtml(itemError.role)}</p>`
                          : ""
                      }
                    </div>
                  </div>

                  ${renderPeriodFields({
                    listName: "workExperience",
                    itemId: work.id,
                    idPrefix: `work-${work.id}`,
                    startDate: work.startDate,
                    endDate: work.endDate,
                    isCurrent: work.isCurrent,
                    labels: t.period,
                  })}

                  <div class="space-y-2 pt-1">
                    <span class="block text-[13px] font-semibold text-[var(--text-primary)]">${escapeHtml(t.work.bulletsLabel)}</span>
                    ${work.bullets
                      .map((bullet, bIndex) =>
                        renderBulletRow({
                          id: `work-bullet-${work.id}-${bIndex}`,
                          listName: "workExperience",
                          itemId: work.id,
                          bIndex,
                          value: bullet,
                          ariaLabel: t.work.bulletAria(bIndex + 1, index + 1),
                          placeholder: t.work.bulletPlaceholder(bIndex + 1),
                          canDelete: work.bullets.length > 1,
                          deleteAriaLabel: t.work.deleteBulletAria(bIndex + 1),
                          deleteTitle: t.work.deleteBulletTitle,
                          boldTitle: t.formatting.boldTitle,
                          boldAriaLabel: t.formatting.boldAria,
                        })
                      )
                      .join("")}
                    <div class="pt-1">
                      <button type="button" data-action="add-bullet" data-list="workExperience" data-id="${work.id}" class="${CHIP_ADD_BTN}">
                        ${PLUS_ICON}
                        <span>${escapeHtml(t.work.addBulletBtn)}</span>
                      </button>
                    </div>
                  </div>
                </div>
              `;
            })
            .join("")}

          <button type="button" data-action="add-item" data-list="workExperience" class="${CHIP_ADD_BTN}">
            ${PLUS_ICON}
            <span>${escapeHtml(t.work.addBtn)}</span>
          </button>
        </div>
      </section>

      <!-- 5. PROJECTS (Opsional) -->
      <section
        id="section-projects"
        data-section-card="section-projects"
        class="bg-[var(--bg-surface)] border rounded-[22px] p-4 sm:p-5 shadow-[0_6px_20px_rgba(17,19,23,0.04)] transition-all ${getSectionBorderClasses("section-projects", activeSection, showValidationErrors, false)}"
      >
        <div class="flex flex-wrap items-center justify-between gap-2 ${data.config.projectsEnabled ? "pb-3 mb-3.5 border-b border-[var(--border-hairline)]" : ""}">
          <label for="toggle-projects" class="inline-flex items-center gap-3 min-h-[44px]">
            <input
              id="toggle-projects"
              type="checkbox"
              ${data.config.projectsEnabled ? "checked" : ""}
              data-config-field="projectsEnabled"
              class="w-5 h-5 rounded accent-[var(--accent-blue)] border border-[var(--border-control)]"
            />
            <span class="w-9 h-9 rounded-full bg-[#12151C] text-[var(--accent-lime)] inline-flex items-center justify-center shrink-0">
              ${getSectionIcon("section-projects")}
            </span>
            <div>
              <h2 class="font-display text-base sm:text-[17px] font-bold text-[var(--text-primary)]">${escapeHtml(t.projects.title)}</h2>
              <p class="text-[13px] text-[var(--text-secondary)]">${escapeHtml(t.projects.desc)}</p>
            </div>
          </label>
          <span class="px-3 py-1 rounded-full text-[13px] font-bold bg-[var(--accent-blue-soft)] text-[var(--accent-blue-text)]">${escapeHtml(t.badges.optional)}</span>
        </div>

        ${
          data.config.projectsEnabled
            ? `
            <div class="space-y-4">
              ${data.projects
                .map(
                  (proj, index) => `
                  <div class="p-5 rounded-[22px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-3.5">
                    <div class="flex items-center justify-between gap-2">
                      <h3 class="text-[13px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                        ${escapeHtml(t.projects.itemTitle(index + 1))}
                      </h3>
                      ${
                        data.projects.length > 1
                          ? `<button type="button" data-action="delete-item" data-list="projects" data-id="${proj.id}" aria-label="${escapeHtml(t.projects.deleteAria(index + 1))}" title="${escapeHtml(t.projects.deleteAria(index + 1))}" class="${DELETE_BTN}">${TRASH_ICON}</button>`
                          : ""
                      }
                    </div>

                    <div>
                      <label for="proj-name-${proj.id}" class="block text-[13px] font-semibold text-[var(--text-primary)] mb-1">
                        ${escapeHtml(t.projects.nameLabel)}
                      </label>
                      <input
                        id="proj-name-${proj.id}"
                        type="text"
                        value="${escapeHtml(proj.name)}"
                        data-list="projects"
                        data-id="${proj.id}"
                        data-field="name"
                        placeholder="${escapeHtml(t.projects.namePlaceholder)}"
                        class="${INPUT_BASE}"
                      />
                    </div>

                    ${renderPeriodFields({
                      listName: "projects",
                      itemId: proj.id,
                      idPrefix: `proj-${proj.id}`,
                      startDate: proj.startDate,
                      endDate: proj.endDate,
                      isCurrent: proj.isCurrent,
                      labels: t.period,
                    })}

                    <div class="space-y-2 pt-1">
                      <span class="block text-[13px] font-semibold text-[var(--text-primary)]">${escapeHtml(t.projects.bulletsLabel)}</span>
                      ${proj.bullets
                        .map((bullet, bIndex) =>
                          renderBulletRow({
                            id: `proj-bullet-${proj.id}-${bIndex}`,
                            listName: "projects",
                            itemId: proj.id,
                            bIndex,
                            value: bullet,
                            ariaLabel: t.projects.bulletAria(bIndex + 1, index + 1),
                            placeholder: t.projects.bulletPlaceholder(bIndex + 1),
                            canDelete: proj.bullets.length > 1,
                            deleteAriaLabel: t.projects.deleteBulletAria(bIndex + 1),
                            deleteTitle: t.projects.deleteBulletTitle,
                            boldTitle: t.formatting.boldTitle,
                            boldAriaLabel: t.formatting.boldAria,
                          })
                        )
                        .join("")}
                      <div class="pt-1">
                        <button type="button" data-action="add-bullet" data-list="projects" data-id="${proj.id}" class="${CHIP_ADD_BTN}">
                          ${PLUS_ICON}
                          <span>${escapeHtml(t.projects.addBulletBtn)}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                `
                )
                .join("")}

              <button type="button" data-action="add-item" data-list="projects" class="${CHIP_ADD_BTN}">
                ${PLUS_ICON}
                <span>${escapeHtml(t.projects.addBtn)}</span>
              </button>
            </div>
          `
            : ""
        }
      </section>

      <!-- 6. ORGANIZATION EXPERIENCE (Opsional) -->
      <section
        id="section-organization"
        data-section-card="section-organization"
        class="bg-[var(--bg-surface)] border rounded-[22px] p-4 sm:p-5 shadow-[0_6px_20px_rgba(17,19,23,0.04)] transition-all ${getSectionBorderClasses("section-organization", activeSection, showValidationErrors, false)}"
      >
        <div class="flex flex-wrap items-center justify-between gap-2 ${data.config.organizationEnabled ? "pb-3 mb-3.5 border-b border-[var(--border-hairline)]" : ""}">
          <label for="toggle-organization" class="inline-flex items-center gap-3 min-h-[44px]">
            <input
              id="toggle-organization"
              type="checkbox"
              ${data.config.organizationEnabled ? "checked" : ""}
              data-config-field="organizationEnabled"
              class="w-5 h-5 rounded accent-[var(--accent-blue)] border border-[var(--border-control)]"
            />
            <span class="w-9 h-9 rounded-full bg-[#12151C] text-[var(--accent-lime)] inline-flex items-center justify-center shrink-0">
              ${getSectionIcon("section-organization")}
            </span>
            <div>
              <h2 class="font-display text-base sm:text-[17px] font-bold text-[var(--text-primary)]">${escapeHtml(t.organization.title)}</h2>
              <p class="text-[13px] text-[var(--text-secondary)]">${escapeHtml(t.organization.desc)}</p>
            </div>
          </label>
          <span class="px-3 py-1 rounded-full text-[13px] font-bold bg-[var(--accent-blue-soft)] text-[var(--accent-blue-text)]">${escapeHtml(t.badges.optional)}</span>
        </div>

        ${
          data.config.organizationEnabled
            ? `
            <div class="space-y-4">
              ${data.organizationExperience
                .map(
                  (org, index) => `
                  <div class="p-5 rounded-[22px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-3.5">
                    <div class="flex items-center justify-between gap-2">
                      <h3 class="text-[13px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                        ${escapeHtml(t.organization.itemTitle(index + 1))}
                      </h3>
                      ${
                        data.organizationExperience.length > 1
                          ? `<button type="button" data-action="delete-item" data-list="organizationExperience" data-id="${org.id}" aria-label="${escapeHtml(t.organization.deleteAria(index + 1))}" title="${escapeHtml(t.organization.deleteAria(index + 1))}" class="${DELETE_BTN}">${TRASH_ICON}</button>`
                          : ""
                      }
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label for="org-name-${org.id}" class="block text-[13px] font-semibold text-[var(--text-primary)] mb-1">
                          ${escapeHtml(t.organization.nameLabel)}
                        </label>
                        <input
                          id="org-name-${org.id}"
                          type="text"
                          value="${escapeHtml(org.organization)}"
                          data-list="organizationExperience"
                          data-id="${org.id}"
                          data-field="organization"
                          placeholder="${escapeHtml(t.organization.namePlaceholder)}"
                          class="${INPUT_BASE}"
                        />
                      </div>

                      <div>
                        <label for="org-role-${org.id}" class="block text-[13px] font-semibold text-[var(--text-primary)] mb-1">
                          ${escapeHtml(t.organization.roleLabel)}
                        </label>
                        <input
                          id="org-role-${org.id}"
                          type="text"
                          value="${escapeHtml(org.role)}"
                          data-list="organizationExperience"
                          data-id="${org.id}"
                          data-field="role"
                          placeholder="${escapeHtml(t.organization.rolePlaceholder)}"
                          class="${INPUT_BASE}"
                        />
                      </div>
                    </div>

                    ${renderPeriodFields({
                      listName: "organizationExperience",
                      itemId: org.id,
                      idPrefix: `org-${org.id}`,
                      startDate: org.startDate,
                      endDate: org.endDate,
                      isCurrent: org.isCurrent,
                      labels: t.period,
                    })}

                    <div class="space-y-2 pt-1">
                      <span class="block text-[13px] font-semibold text-[var(--text-primary)]">${escapeHtml(t.organization.bulletsLabel)}</span>
                      ${org.bullets
                        .map((bullet, bIndex) =>
                          renderBulletRow({
                            id: `org-bullet-${org.id}-${bIndex}`,
                            listName: "organizationExperience",
                            itemId: org.id,
                            bIndex,
                            value: bullet,
                            ariaLabel: t.organization.bulletAria(bIndex + 1, index + 1),
                            placeholder: t.organization.bulletPlaceholder(bIndex + 1),
                            canDelete: org.bullets.length > 1,
                            deleteAriaLabel: t.organization.deleteBulletAria(bIndex + 1),
                            deleteTitle: t.organization.deleteBulletTitle,
                            boldTitle: t.formatting.boldTitle,
                            boldAriaLabel: t.formatting.boldAria,
                          })
                        )
                        .join("")}
                      <div class="pt-1">
                        <button type="button" data-action="add-bullet" data-list="organizationExperience" data-id="${org.id}" class="${CHIP_ADD_BTN}">
                          ${PLUS_ICON}
                          <span>${escapeHtml(t.organization.addBulletBtn)}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                `
                )
                .join("")}

              <button type="button" data-action="add-item" data-list="organizationExperience" class="${CHIP_ADD_BTN}">
                ${PLUS_ICON}
                <span>${escapeHtml(t.organization.addBtn)}</span>
              </button>
            </div>
          `
            : ""
        }
      </section>

      <!-- 7. COMPETITION / ACHIEVEMENTS (Opsional) -->
      <section
        id="section-competition"
        data-section-card="section-competition"
        class="bg-[var(--bg-surface)] border rounded-[22px] p-4 sm:p-5 shadow-[0_6px_20px_rgba(17,19,23,0.04)] transition-all ${getSectionBorderClasses("section-competition", activeSection, showValidationErrors, false)}"
      >
        <div class="flex flex-wrap items-center justify-between gap-2 ${data.config.competitionEnabled ? "pb-3 mb-3.5 border-b border-[var(--border-hairline)]" : ""}">
          <label for="toggle-competition" class="inline-flex items-center gap-3 min-h-[44px]">
            <input
              id="toggle-competition"
              type="checkbox"
              ${data.config.competitionEnabled ? "checked" : ""}
              data-config-field="competitionEnabled"
              class="w-5 h-5 rounded accent-[var(--accent-blue)] border border-[var(--border-control)]"
            />
            <span class="w-9 h-9 rounded-full bg-[#12151C] text-[var(--accent-lime)] inline-flex items-center justify-center shrink-0">
              ${getSectionIcon("section-competition")}
            </span>
            <div>
              <h2 class="font-display text-base sm:text-[17px] font-bold text-[var(--text-primary)]">${escapeHtml(t.competition.title)}</h2>
              <p class="text-[13px] text-[var(--text-secondary)]">${escapeHtml(t.competition.desc)}</p>
            </div>
          </label>
          <span class="px-3 py-1 rounded-full text-[13px] font-bold bg-[var(--accent-blue-soft)] text-[var(--accent-blue-text)]">${escapeHtml(t.badges.optional)}</span>
        </div>

        ${
          data.config.competitionEnabled
            ? `
            <div class="space-y-3">
              ${data.competitionExperience
                .map(
                  (comp, index) => `
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end p-4 rounded-[22px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
                    <div class="sm:col-span-7">
                      <label for="comp-name-${comp.id}" class="block text-[13px] font-semibold text-[var(--text-primary)] mb-1">
                        ${escapeHtml(t.competition.nameLabel(index + 1))}
                      </label>
                      <input
                        id="comp-name-${comp.id}"
                        type="text"
                        value="${escapeHtml(comp.achievementAndName)}"
                        data-list="competitionExperience"
                        data-id="${comp.id}"
                        data-field="achievementAndName"
                        placeholder="${escapeHtml(t.competition.namePlaceholder)}"
                        class="${INPUT_BASE}"
                      />
                    </div>
                    <div class="sm:col-span-3">
                      <label for="comp-year-${comp.id}" class="block text-[13px] font-semibold text-[var(--text-primary)] mb-1">
                        ${escapeHtml(t.competition.yearLabel)}
                      </label>
                      <input
                        id="comp-year-${comp.id}"
                        type="text"
                        value="${escapeHtml(comp.year)}"
                        data-list="competitionExperience"
                        data-id="${comp.id}"
                        data-field="year"
                        placeholder="${escapeHtml(t.competition.yearPlaceholder)}"
                        class="${INPUT_BASE}"
                      />
                    </div>
                    <div class="sm:col-span-2 flex justify-end">
                      ${
                        data.competitionExperience.length > 1
                          ? `<button type="button" data-action="delete-item" data-list="competitionExperience" data-id="${comp.id}" aria-label="${escapeHtml(t.competition.deleteAria(index + 1))}" title="${escapeHtml(t.competition.deleteTitle)}" class="${DELETE_BTN}">${TRASH_ICON}</button>`
                          : ""
                      }
                    </div>
                  </div>
                `
                )
                .join("")}

              <button type="button" data-action="add-item" data-list="competitionExperience" class="${CHIP_ADD_BTN}">
                ${PLUS_ICON}
                <span>${escapeHtml(t.competition.addBtn)}</span>
              </button>
            </div>
          `
            : ""
        }
      </section>

      <!-- 8. CERTIFICATION (Opsional) -->
      <section
        id="section-certification"
        data-section-card="section-certification"
        class="bg-[var(--bg-surface)] border rounded-[22px] p-4 sm:p-5 shadow-[0_6px_20px_rgba(17,19,23,0.04)] transition-all ${getSectionBorderClasses("section-certification", activeSection, showValidationErrors, false)}"
      >
        <div class="flex flex-wrap items-center justify-between gap-2 ${data.config.certificationEnabled ? "pb-3 mb-3.5 border-b border-[var(--border-hairline)]" : ""}">
          <label for="toggle-certification" class="inline-flex items-center gap-3 min-h-[44px]">
            <input
              id="toggle-certification"
              type="checkbox"
              ${data.config.certificationEnabled ? "checked" : ""}
              data-config-field="certificationEnabled"
              class="w-5 h-5 rounded accent-[var(--accent-blue)] border border-[var(--border-control)]"
            />
            <span class="w-9 h-9 rounded-full bg-[#12151C] text-[var(--accent-lime)] inline-flex items-center justify-center shrink-0">
              ${getSectionIcon("section-certification")}
            </span>
            <div>
              <h2 class="font-display text-base sm:text-[17px] font-bold text-[var(--text-primary)]">${escapeHtml(t.certification.title)}</h2>
              <p class="text-[13px] text-[var(--text-secondary)]">${escapeHtml(t.certification.desc)}</p>
            </div>
          </label>
          <span class="px-3 py-1 rounded-full text-[13px] font-bold bg-[var(--accent-blue-soft)] text-[var(--accent-blue-text)]">${escapeHtml(t.badges.optional)}</span>
        </div>

        ${
          data.config.certificationEnabled
            ? `
            <div class="space-y-3">
              ${data.certifications
                .map(
                  (cert, index) => `
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end p-4 rounded-[22px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
                    <div class="sm:col-span-3">
                      <label for="cert-issuer-${cert.id}" class="block text-[13px] font-semibold text-[var(--text-primary)] mb-1">
                        ${escapeHtml(t.certification.issuerLabel(index + 1))}
                      </label>
                      <input
                        id="cert-issuer-${cert.id}"
                        type="text"
                        value="${escapeHtml(cert.issuer)}"
                        data-list="certifications"
                        data-id="${cert.id}"
                        data-field="issuer"
                        placeholder="${escapeHtml(t.certification.issuerPlaceholder)}"
                        class="${INPUT_BASE}"
                      />
                    </div>
                    <div class="sm:col-span-4">
                      <label for="cert-name-${cert.id}" class="block text-[13px] font-semibold text-[var(--text-primary)] mb-1">
                        ${escapeHtml(t.certification.nameLabel(index + 1))}
                      </label>
                      <input
                        id="cert-name-${cert.id}"
                        type="text"
                        value="${escapeHtml(cert.name)}"
                        data-list="certifications"
                        data-id="${cert.id}"
                        data-field="name"
                        placeholder="${escapeHtml(t.certification.namePlaceholder)}"
                        class="${INPUT_BASE}"
                      />
                    </div>
                    <div class="sm:col-span-3">
                      <label for="cert-date-${cert.id}" class="block text-[13px] font-semibold text-[var(--text-primary)] mb-1">
                        ${escapeHtml(t.certification.dateLabel)}
                      </label>
                      <input
                        id="cert-date-${cert.id}"
                        type="text"
                        value="${escapeHtml(cert.date)}"
                        data-list="certifications"
                        data-id="${cert.id}"
                        data-field="date"
                        placeholder="${escapeHtml(t.certification.datePlaceholder)}"
                        class="${INPUT_BASE}"
                      />
                    </div>
                    <div class="sm:col-span-2 flex justify-end">
                      ${
                        data.certifications.length > 1
                          ? `<button type="button" data-action="delete-item" data-list="certifications" data-id="${cert.id}" aria-label="${escapeHtml(t.certification.deleteAria(index + 1))}" title="${escapeHtml(t.certification.deleteTitle)}" class="${DELETE_BTN}">${TRASH_ICON}</button>`
                          : ""
                      }
                    </div>
                  </div>
                `
                )
                .join("")}

              <button type="button" data-action="add-item" data-list="certifications" class="${CHIP_ADD_BTN}">
                ${PLUS_ICON}
                <span>${escapeHtml(t.certification.addBtn)}</span>
              </button>
            </div>
          `
            : ""
        }
      </section>

      <!-- 9. SKILLS (Opsional) -->
      <section
        id="section-skills"
        data-section-card="section-skills"
        class="bg-[var(--bg-surface)] border rounded-[22px] p-4 sm:p-5 shadow-[0_6px_20px_rgba(17,19,23,0.04)] transition-all ${getSectionBorderClasses("section-skills", activeSection, showValidationErrors, false)}"
      >
        <div class="flex flex-wrap items-center justify-between gap-2 ${data.config.skillsEnabled ? "pb-3 mb-3.5 border-b border-[var(--border-hairline)]" : ""}">
          <label for="toggle-skills" class="inline-flex items-center gap-3 min-h-[44px]">
            <input
              id="toggle-skills"
              type="checkbox"
              ${data.config.skillsEnabled ? "checked" : ""}
              data-config-field="skillsEnabled"
              class="w-5 h-5 rounded accent-[var(--accent-blue)] border border-[var(--border-control)]"
            />
            <span class="w-9 h-9 rounded-full bg-[#12151C] text-[var(--accent-lime)] inline-flex items-center justify-center shrink-0">
              ${getSectionIcon("section-skills")}
            </span>
            <div>
              <h2 class="font-display text-base sm:text-[17px] font-bold text-[var(--text-primary)]">${escapeHtml(t.skills.title)}</h2>
              <p class="text-[13px] text-[var(--text-secondary)]">
                ${escapeHtml(t.skills.descPrefix)}${t.skills.descBold ? `<strong>${escapeHtml(t.skills.descBold)}</strong>` : ""}${escapeHtml(t.skills.descSuffix || "")}
              </p>
            </div>
          </label>
          <span class="px-3 py-1 rounded-full text-[13px] font-bold bg-[var(--accent-blue-soft)] text-[var(--accent-blue-text)]">${escapeHtml(t.badges.optional)}</span>
        </div>

        ${
          data.config.skillsEnabled
            ? `
            <div class="space-y-3">
              ${data.skills
                .map(
                  (skill, index) => `
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end p-4 rounded-[22px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
                    <div class="sm:col-span-4">
                      <label for="skill-cat-${skill.id}" class="block text-[13px] font-semibold text-[var(--text-primary)] mb-1">
                        ${escapeHtml(t.skills.categoryLabel(index + 1))}
                      </label>
                      <input
                        id="skill-cat-${skill.id}"
                        type="text"
                        value="${escapeHtml(skill.category)}"
                        data-list="skills"
                        data-id="${skill.id}"
                        data-field="category"
                        placeholder="${escapeHtml(t.skills.categoryPlaceholder)}"
                        class="${INPUT_BASE}"
                      />
                    </div>
                    <div class="sm:col-span-6">
                      <label for="skill-list-${skill.id}" class="block text-[13px] font-semibold text-[var(--text-primary)] mb-1">
                        ${escapeHtml(t.skills.listLabel)}
                      </label>
                      <input
                        id="skill-list-${skill.id}"
                        type="text"
                        value="${escapeHtml(skill.skills)}"
                        data-list="skills"
                        data-id="${skill.id}"
                        data-field="skills"
                        placeholder="${escapeHtml(t.skills.listPlaceholder)}"
                        class="${INPUT_BASE}"
                      />
                    </div>
                    <div class="sm:col-span-2 flex justify-end">
                      ${
                        data.skills.length > 1
                          ? `<button type="button" data-action="delete-item" data-list="skills" data-id="${skill.id}" aria-label="${escapeHtml(t.skills.deleteAria(index + 1))}" title="${escapeHtml(t.skills.deleteTitle)}" class="${DELETE_BTN}">${TRASH_ICON}</button>`
                          : ""
                      }
                    </div>
                  </div>
                `
                )
                .join("")}

              <button type="button" data-action="add-item" data-list="skills" class="${CHIP_ADD_BTN}">
                ${PLUS_ICON}
                <span>${escapeHtml(t.skills.addBtn)}</span>
              </button>
            </div>
          `
            : ""
        }
      </section>
    </div>
  `;
}

// ============================================================================
// UPDATE RINGAN (TANPA MERENDER ULANG INPUT) — Agar kursor tidak hilang!
// ============================================================================

export function updateEditorMeta(container, { data, lang, errors, showValidationErrors, activeSection }) {
  const t = TRANSLATIONS[lang].editor;

  // 1. Update jumlah kata di Summary
  const wordCountEl = container.querySelector("#summary-word-count");
  if (wordCountEl) {
    const count = data.summary.trim() ? data.summary.trim().split(/\s+/).length : 0;
    wordCountEl.textContent = t.summary.wordCount(count);
  }

  // 2. Update 4 badge status wajib
  const isHeadlineComplete =
    Boolean(data.headline.fullName.trim()) &&
    Boolean(data.headline.phone.trim()) &&
    Boolean(data.headline.email.trim());
  const hasHeadlineError = Boolean(errors.fullName || errors.phone || errors.email);
  const isSummaryComplete = Boolean(data.summary.trim());
  const isEducationComplete = data.education.some((e) => Boolean(e.institutionAndMajor.trim()));
  const isWorkComplete = data.workExperience.some(
    (w) => Boolean(w.company.trim()) && Boolean(w.role.trim())
  );

  const badgePairs = [
    ["#badge-headline", getRequiredBadgeInfo(isHeadlineComplete, hasHeadlineError, showValidationErrors, t.badges)],
    ["#badge-summary", getRequiredBadgeInfo(isSummaryComplete, Boolean(errors.summary), showValidationErrors, t.badges)],
    ["#badge-education", getRequiredBadgeInfo(isEducationComplete, Boolean(errors.education), showValidationErrors, t.badges)],
    ["#badge-work", getRequiredBadgeInfo(isWorkComplete, Boolean(errors.workExperience), showValidationErrors, t.badges)],
  ];

  badgePairs.forEach(([selector, info]) => {
    const el = container.querySelector(selector);
    if (el) {
      el.className = info.cls;
      el.textContent = info.text;
    }
  });

  // 3. Update border highlight pada semua kartu section
  const errorMap = {
    "section-headline": hasHeadlineError,
    "section-summary": Boolean(errors.summary),
    "section-education": Boolean(errors.education),
    "section-work": Boolean(errors.workExperience),
  };

  container.querySelectorAll("[data-section-card]").forEach((sectionEl) => {
    const secId = sectionEl.dataset.sectionCard;
    const baseCls =
      "bg-[var(--bg-surface)] border rounded-[22px] p-4 sm:p-5 shadow-[0_6px_20px_rgba(17,19,23,0.04)] transition-all";
    sectionEl.className = `${baseCls} ${getSectionBorderClasses(
      secId,
      activeSection,
      showValidationErrors,
      Boolean(errorMap[secId])
    )}`;
  });
}

// ============================================================================
// EVENT DELEGATION: Satu pintu untuk semua interaksi di Form Editor
// ============================================================================

export function bindEditorEvents(container, { getState, onTypingUpdate, onStructuralUpdate, onActiveSectionChange }) {
  /** Helper untuk menerapkan **bold** ke input/textarea lalu menjaga seleksi kursor */
  const applyBoldToInput = (inputEl) => {
    if (!inputEl) return;
    const start = inputEl.selectionStart ?? inputEl.value.length;
    const end = inputEl.selectionEnd ?? inputEl.value.length;
    const { nextValue, nextStart, nextEnd } = toggleBoldMarkup(inputEl.value, start, end);

    inputEl.value = nextValue;
    // Sinkronkan nilai baru ke state dengan memicu event input
    inputEl.dispatchEvent(new Event("input", { bubbles: true }));

    requestAnimationFrame(() => {
      inputEl.focus();
      inputEl.setSelectionRange(nextStart, nextEnd);
    });
  };

  // A. Deteksi section mana yang sedang difokuskan user (untuk border biru)
  container.addEventListener("focusin", (e) => {
    const section = e.target.closest("[data-section-card]");
    if (section) {
      onActiveSectionChange(section.dataset.sectionCard);
    }
  });

  // B. Cegah tombol "B" mencuri fokus/seleksi teks saat mouse ditekan
  container.addEventListener("mousedown", (e) => {
    const boldBtn = e.target.closest('[data-action="bold-target"]');
    if (boldBtn) {
      e.preventDefault();
    }
  });

  // C. Shortcut Keyboard Ctrl+B / Cmd+B pada Summary & Bullet Points
  container.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
      if (e.target.dataset.supportsBold === "true") {
        e.preventDefault();
        applyBoldToInput(e.target);
      }
    }
  });

  // D. Event `input` saat user mengetik di input teks / textarea / month
  container.addEventListener("input", (e) => {
    const el = e.target;
    const { cvData } = getState();

    // 1) Input Headline
    if (el.dataset.headlineField) {
      cvData.headline[el.dataset.headlineField] = el.value;
      onTypingUpdate();
      return;
    }

    // 2) Textarea Summary
    if (el.dataset.summaryField === "true") {
      cvData.summary = el.value;
      onTypingUpdate();
      return;
    }

    // 3) Input Bullet di dalam list (workExperience / projects / organizationExperience)
    if (el.dataset.list && el.dataset.bulletIndex !== undefined) {
      const list = cvData[el.dataset.list];
      const item = list?.find((x) => x.id === el.dataset.id);
      if (item) {
        item.bullets[Number(el.dataset.bulletIndex)] = el.value;
        onTypingUpdate();
      }
      return;
    }

    // 4) Input field biasa di dalam list (selain checkbox)
    if (el.dataset.list && el.dataset.field && el.type !== "checkbox") {
      const list = cvData[el.dataset.list];
      const item = list?.find((x) => x.id === el.dataset.id);
      if (item) {
        item[el.dataset.field] = el.value;
        onTypingUpdate();
      }
    }
  });

  // E. Event `change` khusus untuk Checkbox (Bagian Opsional & "Masih Berlangsung")
  container.addEventListener("change", (e) => {
    const el = e.target;
    if (el.type !== "checkbox") return;
    const { cvData } = getState();

    // 1) Centang aktif/nonaktif bagian opsional (Proyek, Organisasi, dll.)
    if (el.dataset.configField) {
      cvData.config[el.dataset.configField] = el.checked;
      onStructuralUpdate();
      return;
    }

    // 2) Centang "Masih berlangsung (Saat Ini)" -> menonaktifkan input tanggal selesai
    if (el.dataset.list && el.dataset.field === "isCurrent") {
      const list = cvData[el.dataset.list];
      const item = list?.find((x) => x.id === el.dataset.id);
      if (item) {
        item.isCurrent = el.checked;
        onStructuralUpdate();
      }
    }
  });

  // F. Event `click` untuk tombol Tambah, Hapus, dan tombol Bold (B)
  container.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;

    const action = btn.dataset.action;
    const { cvData } = getState();

    // 1) Klik tombol Bold ("B")
    if (action === "bold-target") {
      const targetEl = document.getElementById(btn.dataset.targetId);
      applyBoldToInput(targetEl);
      return;
    }

    // 2) Tambah item baru pada salah satu daftar
    if (action === "add-item") {
      const listName = btn.dataset.list;
      const templates = {
        education: () => ({
          id: createId("edu"),
          institutionAndMajor: "",
          startDate: "",
          endDate: "",
          isCurrent: false,
          gpa: "",
          relevantCoursework: "",
        }),
        workExperience: () => ({
          id: createId("work"),
          company: "",
          role: "",
          startDate: "",
          endDate: "",
          isCurrent: false,
          bullets: [""],
        }),
        projects: () => ({
          id: createId("proj"),
          name: "",
          startDate: "",
          endDate: "",
          isCurrent: false,
          bullets: [""],
        }),
        organizationExperience: () => ({
          id: createId("org"),
          organization: "",
          role: "",
          startDate: "",
          endDate: "",
          isCurrent: false,
          bullets: [""],
        }),
        competitionExperience: () => ({
          id: createId("comp"),
          achievementAndName: "",
          year: "",
        }),
        certifications: () => ({
          id: createId("cert"),
          issuer: "",
          name: "",
          date: "",
        }),
        skills: () => ({
          id: createId("skill"),
          category: "",
          skills: "",
        }),
      };

      if (templates[listName]) {
        cvData[listName].push(templates[listName]());
        onStructuralUpdate();
      }
      return;
    }

    // 3) Hapus item dari daftar
    if (action === "delete-item") {
      const listName = btn.dataset.list;
      const itemId = btn.dataset.id;
      cvData[listName] = cvData[listName].filter((item) => item.id !== itemId);
      onStructuralUpdate();
      return;
    }

    // 4) Tambah bullet point baru
    if (action === "add-bullet") {
      const item = cvData[btn.dataset.list]?.find((x) => x.id === btn.dataset.id);
      if (item) {
        item.bullets.push("");
        onStructuralUpdate();
      }
      return;
    }

    // 5) Hapus bullet point tertentu
    if (action === "delete-bullet") {
      const item = cvData[btn.dataset.list]?.find((x) => x.id === btn.dataset.id);
      const bIndex = Number(btn.dataset.bulletIndex);
      if (item && item.bullets.length > 1) {
        item.bullets = item.bullets.filter((_, i) => i !== bIndex);
        onStructuralUpdate();
      }
    }
  });
}
