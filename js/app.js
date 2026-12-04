/**
 * ============================================================================
 * js/app.js — Otak Utama Aplikasi (State, Penyimpanan Lokal, Navbar, Modal)
 * ============================================================================
 * File ini menggantikan `src/app/page.tsx` di Next.js.
 *
 * Alur kerja aplikasi Vanilla JS yang bersih:
 * 1. Semua data CV tersimpan di memori (`state.cvData`) dan otomatis bersih
 *    saat halaman di-refresh agar aman dipakai bergantian di perangkat mana pun.
 *    Hanya preferensi tema & bahasa yang disimpan di `localStorage`.
 * 2. Jika ada perubahan yang belum di-reset (selain kondisi kosong atau sampel
 *    yang belum diubah), browser akan memunculkan konfirmasi sebelum menutup/refresh.
 * 3. Setiap interaksi pengguna (mengetik, klik tombol, ganti bahasa/tema)
 *    akan memperbarui `state` lalu memperbarui DOM.
 */

import { TRANSLATIONS } from "./i18n.js";
import {
  createEmptyCVData,
  getSampleCVData,
  validateCVData,
} from "./defaultCv.js";
import { escapeHtml } from "./textFormat.js";
import {
  renderEditor,
  updateEditorMeta,
  bindEditorEvents,
} from "./editor.js";
import { createPreviewController } from "./preview.js";

// Kunci penyimpanan browser (sama persis dengan versi Next.js)
const STORAGE_KEY = "ats_cv_generator_draft_v1";
const THEME_KEY = "ats_cv_generator_theme_v1";
const LANG_KEY = "ats_cv_generator_lang_v1";

// ============================================================================
// 1. STATE TERPUSAT APLIKASI (Pengganti useState di React)
// ============================================================================

const state = {
  cvData: createEmptyCVData(),
  lang: "id",
  isDarkMode: false,
  activeMobileTab: "editor", // "editor" | "preview"
  activeSection: "section-headline",
  showValidationErrors: false,
  exportStatus: { type: "idle", message: "" },
  isResetModalOpen: false,
  isDownloadMenuOpen: false,
};

// Snapshot baseline untuk mendeteksi apakah user sudah mengubah isi CV
let baselineCvSnapshot = JSON.stringify(state.cvData);

function hasUnsavedChanges() {
  return JSON.stringify(state.cvData) !== baselineCvSnapshot;
}

function resetBaselineSnapshot() {
  baselineCvSnapshot = JSON.stringify(state.cvData);
}

// Referensi elemen-elemen utama di index.html
const dom = {
  langSwitcher: document.getElementById("lang-switcher"),
  langPill: document.getElementById("lang-pill-indicator"),
  btnLangId: document.getElementById("btn-lang-id"),
  btnLangEn: document.getElementById("btn-lang-en"),
  btnThemeToggle: document.getElementById("btn-theme-toggle"),
  iconBulbOn: document.getElementById("icon-bulb-on"),
  iconBulbOff: document.getElementById("icon-bulb-off"),
  btnLoadSample: document.getElementById("btn-load-sample"),
  labelLoadSample: document.getElementById("label-load-sample"),
  inputImportCv: document.getElementById("input-import-cv"),
  btnImportCv: document.getElementById("btn-import-cv"),
  labelImportCv: document.getElementById("label-import-cv"),
  btnResetForm: document.getElementById("btn-reset-form"),
  labelResetForm: document.getElementById("label-reset-form"),
  downloadMenuWrapper: document.getElementById("download-menu-wrapper"),
  btnDownloadToggle: document.getElementById("btn-download-toggle"),
  labelDownloadCv: document.getElementById("label-download-cv"),
  downloadChevron: document.getElementById("download-chevron"),
  downloadMenu: document.getElementById("download-menu"),
  btnDownloadPdf: document.getElementById("btn-download-pdf"),
  labelPdfTitle: document.getElementById("label-pdf-title"),
  btnDownloadDocx: document.getElementById("btn-download-docx"),
  labelDocxTitle: document.getElementById("label-docx-title"),
  statusBanner: document.getElementById("status-banner"),
  panelEditor: document.getElementById("panel-editor"),
  panelPreview: document.getElementById("panel-preview"),
  mobileTabBar: document.getElementById("mobile-tab-bar"),
  btnTabEditor: document.getElementById("btn-tab-editor"),
  labelTabEditor: document.getElementById("label-tab-editor"),
  btnTabPreview: document.getElementById("btn-tab-preview"),
  labelTabPreview: document.getElementById("label-tab-preview"),
  resetModal: document.getElementById("reset-modal"),
  modalResetTitle: document.getElementById("modal-reset-title"),
  modalResetDesc: document.getElementById("modal-reset-desc"),
  btnResetCancel: document.getElementById("btn-reset-cancel"),
  btnResetConfirm: document.getElementById("btn-reset-confirm"),
};

// Inisialisasi controller panel Pratinjau A4
const previewController = createPreviewController(dom.panelPreview, {
  onLoadSample: handleLoadSample,
  onFocusFirstInput: () => {
    setMobileTab("editor");
    setTimeout(() => {
      document.getElementById("input-fullName")?.focus();
    }, 60);
  },
});

// ============================================================================
// 2. PENYIMPANAN PREFERENSI (localStorage untuk Tema & Bahasa)
// ============================================================================

function loadSavedState() {
  try {
    // Pastikan tidak ada sisa draf CV lama di storage agar setiap refresh bersih
    window.localStorage.removeItem(STORAGE_KEY);
    window.sessionStorage.removeItem(STORAGE_KEY);

    const savedTheme = window.localStorage.getItem(THEME_KEY);
    if (savedTheme === "dark") {
      state.isDarkMode = true;
      document.documentElement.classList.add("dark");
    }

    const savedLang = window.localStorage.getItem(LANG_KEY);
    if (savedLang === "id" || savedLang === "en") {
      state.lang = savedLang;
      document.documentElement.lang = savedLang;
    }
  } catch {
    // Abaikan jika storage rusak atau mode private membatasi storage
  }
}

// ============================================================================
// 3. FUNGSI RENDER UI (Navbar, Banner Status, Tab Mobile, Modal)
// ============================================================================

function renderChrome() {
  const t = TRANSLATIONS[state.lang];

  // Switcher Bahasa ID / EN
  dom.langSwitcher.setAttribute("aria-label", t.header.languageLabel);
  dom.langPill.classList.toggle("translate-x-14", state.lang === "en");
  dom.langPill.classList.toggle("translate-x-0", state.lang === "id");

  dom.btnLangId.setAttribute("aria-pressed", String(state.lang === "id"));
  dom.btnLangId.className = `relative z-10 inline-flex items-center justify-center gap-1.5 w-14 min-h-[32px] rounded-full text-sm font-bold transition-colors ${state.lang === "id"
      ? "text-white"
      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
    }`;

  dom.btnLangEn.setAttribute("aria-pressed", String(state.lang === "en"));
  dom.btnLangEn.className = `relative z-10 inline-flex items-center justify-center gap-1.5 w-14 min-h-[32px] rounded-full text-sm font-bold transition-colors ${state.lang === "en"
      ? "text-white"
      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
    }`;

  // Tombol Dark / Light Mode (ikon lampu menyala saat Light Mode, mati saat Dark Mode)
  const themeAria = state.isDarkMode ? t.header.switchToLight : t.header.switchToDark;
  dom.btnThemeToggle.setAttribute("aria-label", themeAria);
  dom.btnThemeToggle.setAttribute("title", themeAria);
  dom.btnThemeToggle.setAttribute("aria-pressed", String(state.isDarkMode));
  dom.iconBulbOn?.classList.toggle("hidden", state.isDarkMode);
  dom.iconBulbOff?.classList.toggle("hidden", !state.isDarkMode);

  // Tombol Aksi & Dropdown Download
  dom.labelLoadSample.textContent = t.header.loadSample;
  dom.labelImportCv.textContent = t.header.importCv;
  dom.labelResetForm.textContent = t.header.resetForm;

  const isLoading =
    state.exportStatus.type === "loading-pdf" ||
    state.exportStatus.type === "loading-docx";
  dom.btnDownloadToggle.disabled = isLoading;
  dom.btnDownloadToggle.setAttribute("aria-expanded", String(state.isDownloadMenuOpen));
  dom.labelDownloadCv.textContent =
    state.exportStatus.type === "loading-pdf"
      ? t.header.generatingPdf
      : state.exportStatus.type === "loading-docx"
        ? t.header.generatingDocx
        : t.header.downloadCv;
  dom.downloadChevron.classList.toggle("rotate-180", state.isDownloadMenuOpen);
  dom.downloadMenu.classList.toggle("hidden", !state.isDownloadMenuOpen);
  dom.downloadMenu.setAttribute("aria-label", t.header.downloadMenuLabel);
  dom.labelPdfTitle.textContent = t.header.downloadPdfTitle;
  dom.labelDocxTitle.textContent = t.header.downloadDocxTitle;

  // Tab Mobile Bawah
  dom.mobileTabBar.setAttribute("aria-label", t.mobileTabs.ariaLabel);
  dom.labelTabEditor.textContent = t.mobileTabs.editForm;
  dom.labelTabPreview.textContent = t.mobileTabs.previewA4;
  dom.btnTabEditor.setAttribute("aria-selected", String(state.activeMobileTab === "editor"));
  dom.btnTabPreview.setAttribute("aria-selected", String(state.activeMobileTab === "preview"));

  dom.btnTabEditor.className = `flex-1 inline-flex items-center justify-center gap-2 min-h-[42px] py-2 px-4 rounded-full text-sm font-bold transition-colors ${state.activeMobileTab === "editor"
      ? "bg-[var(--accent-lime)] text-[var(--accent-on-primary)]"
      : "bg-transparent text-white/80 hover:text-white"
    }`;
  dom.btnTabPreview.className = `flex-1 inline-flex items-center justify-center gap-2 min-h-[42px] py-2 px-4 rounded-full text-sm font-bold transition-colors ${state.activeMobileTab === "preview"
      ? "bg-[var(--accent-lime)] text-[var(--accent-on-primary)]"
      : "bg-transparent text-white/80 hover:text-white"
    }`;

  // Tampilkan / sembunyikan panel kiri & kanan pada layar Mobile (< 1024px)
  dom.panelEditor.className = `lg:col-span-6 lg:h-full lg:overflow-y-auto lg:pr-2 no-print ${state.activeMobileTab === "preview" ? "hidden lg:block" : "block"
    }`;
  dom.panelPreview.className = `lg:col-span-6 lg:h-full lg:overflow-hidden ${state.activeMobileTab === "editor" ? "hidden lg:flex lg:flex-col" : "flex flex-col"
    }`;

  // Modal Reset
  dom.modalResetTitle.textContent = t.resetModal.title;
  dom.modalResetDesc.textContent = t.resetModal.description;
  dom.btnResetCancel.textContent = t.resetModal.cancel;
  dom.btnResetConfirm.textContent = t.resetModal.confirm;
  dom.resetModal.classList.toggle("hidden", !state.isResetModalOpen);

  // Banner Status / Validasi
  renderStatusBanner();
}

function renderStatusBanner() {
  const t = TRANSLATIONS[state.lang];
  const validation = validateCVData(state.cvData, state.lang);
  const hasValidationError = state.showValidationErrors && !validation.isValid;

  if (!state.exportStatus.message && !hasValidationError) {
    dom.statusBanner.className = "hidden";
    dom.statusBanner.innerHTML = "";
    return;
  }

  const isError = state.exportStatus.type === "error" || hasValidationError;
  const isSuccess = !isError && state.exportStatus.type === "success";
  const colorClasses = isError
    ? "bg-[var(--status-red-soft)] text-[var(--status-red)] border-[var(--status-red)]"
    : isSuccess
      ? "bg-[var(--status-green-soft)] text-[var(--status-green)] border-[var(--status-green)]/30"
      : "bg-[var(--accent-blue-soft)] text-[var(--accent-blue-text)] border-[var(--accent-blue)]";

  dom.statusBanner.setAttribute("role", isError ? "alert" : "status");
  dom.statusBanner.className = `w-full mt-2.5 rounded-[22px] border px-5 py-2.5 text-sm font-semibold flex flex-wrap items-center justify-between gap-2 shadow-sm ${colorClasses}`;

  dom.statusBanner.innerHTML = `
    <div>
      ${hasValidationError
      ? `<span><strong>${escapeHtml(t.status.validationFailedTitle)}</strong> ${escapeHtml(t.status.validationMissingPrefix)} ${escapeHtml(validation.missingMessages.join(", "))}.</span>`
      : `<span>${escapeHtml(state.exportStatus.message)}</span>`
    }
    </div>
    <div class="flex items-center gap-2">
      ${hasValidationError
      ? `<button type="button" id="btn-jump-empty" class="inline-flex items-center justify-center min-h-[34px] w-[196px] px-3.5 py-1 rounded-full bg-[#12151C] text-white font-semibold whitespace-nowrap">${escapeHtml(t.status.jumpToEmpty)}</button>`
      : ""
    }
      <button
        type="button"
        id="btn-close-status"
        aria-label="${escapeHtml(t.status.closeStatus)}"
        class="inline-flex items-center justify-center min-h-[34px] w-[84px] px-3.5 py-1 rounded-full border border-current/30 bg-white/60 text-[#111317] font-semibold whitespace-nowrap"
      >
        ${escapeHtml(t.status.close)}
      </button>
    </div>
  `;
}

/** Render penuh seluruh halaman (Editor + Preview + Chrome) */
function renderAll() {
  const validation = validateCVData(state.cvData, state.lang);
  renderChrome();
  renderEditor(dom.panelEditor, {
    data: state.cvData,
    lang: state.lang,
    errors: validation.errors,
    showValidationErrors: state.showValidationErrors,
    activeSection: state.activeSection,
  });
  previewController.render(state.cvData, state.lang);
}

// ============================================================================
// 4. HANDLER AKSI PENGGUNA
// ============================================================================

function setMobileTab(tab) {
  state.activeMobileTab = tab;
  renderChrome();
  if (tab === "preview") {
    requestAnimationFrame(() => previewController.recalculateScale());
  }
}

function handleToggleTheme() {
  state.isDarkMode = !state.isDarkMode;
  document.documentElement.classList.toggle("dark", state.isDarkMode);
  try {
    window.localStorage.setItem(THEME_KEY, state.isDarkMode ? "dark" : "light");
  } catch {
    // Abaikan error storage
  }
  renderChrome();
}

function handleLanguageChange(nextLang) {
  state.lang = nextLang;
  document.documentElement.lang = nextLang;
  try {
    window.localStorage.setItem(LANG_KEY, nextLang);
  } catch {
    // Abaikan error storage
  }
  state.exportStatus = { type: "idle", message: "" };
  renderAll();
}

function handleLoadSample() {
  const t = TRANSLATIONS[state.lang];
  state.cvData = getSampleCVData(state.lang);
  state.showValidationErrors = false;
  state.exportStatus = { type: "success", message: t.status.sampleLoaded };
  resetBaselineSnapshot();
  renderAll();
}

function handleConfirmReset() {
  const t = TRANSLATIONS[state.lang];
  state.cvData = createEmptyCVData();
  state.showValidationErrors = false;
  state.isResetModalOpen = false;
  state.exportStatus = { type: "idle", message: t.status.formCleared };
  resetBaselineSnapshot();
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Abaikan error storage
  }
  renderAll();
}

function focusFirstInvalidField() {
  setMobileTab("editor");
  setTimeout(() => {
    const d = state.cvData;
    const focusEl = (id) => {
      const el = document.getElementById(id);
      if (el) {
        el.focus();
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    };

    if (!d.headline.fullName.trim()) return focusEl("input-fullName");
    if (!d.headline.phone.trim()) return focusEl("input-phone");
    if (!d.headline.email.trim()) return focusEl("input-email");
    if (!d.summary.trim()) return focusEl("input-summary");

    const hasValidEdu = d.education.some((e) => Boolean(e.institutionAndMajor.trim()));
    if (!hasValidEdu && d.education[0]) {
      return focusEl(`edu-inst-${d.education[0].id}`);
    }

    const hasValidWork = d.workExperience.some(
      (w) => Boolean(w.company.trim()) && Boolean(w.role.trim())
    );
    if (!hasValidWork && d.workExperience[0]) {
      return focusEl(`work-company-${d.workExperience[0].id}`);
    }

    const hasValidSkills = d.skills.some(
      (s) => Boolean(s.category.trim()) && Boolean(s.skills.trim())
    );
    if (!hasValidSkills && d.skills[0]) {
      return focusEl(
        !d.skills[0].category.trim()
          ? `skill-cat-${d.skills[0].id}`
          : `skill-list-${d.skills[0].id}`
      );
    }
  }, 60);
}

async function handleDownload(format) {
  const t = TRANSLATIONS[state.lang];
  const check = validateCVData(state.cvData, state.lang);

  if (!check.isValid) {
    state.showValidationErrors = true;
    state.exportStatus = {
      type: "error",
      message: `${t.status.missingBeforeDownload}: ${check.missingMessages.join(", ")}.`,
    };
    renderAll();
    focusFirstInvalidField();
    return;
  }

  state.showValidationErrors = false;
  state.exportStatus = {
    type: format === "pdf" ? "loading-pdf" : "loading-docx",
    message: t.status.generatingDoc(format.toUpperCase()),
  };
  renderChrome();

  try {
    if (format === "pdf") {
      const { generateAndDownloadPdf } = await import("./exportPdf.js");
      await generateAndDownloadPdf(state.cvData, state.lang);
    } else {
      const { generateAndDownloadDocx } = await import("./exportDocx.js");
      await generateAndDownloadDocx(state.cvData, state.lang);
    }
    state.exportStatus = {
      type: "success",
      message: t.status.downloadSuccess(format.toUpperCase()),
    };
  } catch (err) {
    const detail =
      err instanceof Error ? err.message : t.status.downloadErrorFallback;
    state.exportStatus = {
      type: "error",
      message: t.status.downloadError(format.toUpperCase(), detail),
    };
  }
  renderChrome();
}

// ============================================================================
// 5. PASANG EVENT LISTENER GLOBAL & INISIALISASI
// ============================================================================

function bindGlobalEvents() {
  // Switcher Bahasa
  dom.btnLangId.addEventListener("click", () => handleLanguageChange("id"));
  dom.btnLangEn.addEventListener("click", () => handleLanguageChange("en"));

  // Dark / Light Mode (klik tombol lampu)
  dom.btnThemeToggle.addEventListener("click", handleToggleTheme);

  // Muat Contoh CV, Import CV & Kosongkan Form
  dom.btnLoadSample.addEventListener("click", handleLoadSample);
  dom.btnImportCv.addEventListener("click", () => {
    dom.inputImportCv.value = "";
    dom.inputImportCv.click();
  });
  dom.inputImportCv.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const t = TRANSLATIONS[state.lang];
    try {
      const { importCvFromFile } = await import("./importCv.js");
      const importedData = await importCvFromFile(file);
      state.cvData = importedData;
      state.showValidationErrors = false;
      state.exportStatus = {
        type: "success",
        message: t.status.importSuccess(file.name),
      };
      renderAll();
    } catch (err) {
      const errCode = err instanceof Error ? err.message : "INVALID_FORMAT";
      state.exportStatus = {
        type: "error",
        message:
          errCode === "READ_ERROR"
            ? t.status.importReadError
            : t.status.importInvalidFormat,
      };
      renderChrome();
    }
  });
  dom.btnResetForm.addEventListener("click", () => {
    state.isResetModalOpen = true;
    renderChrome();
    dom.btnResetCancel.focus();
  });

  // Dropdown Download
  dom.btnDownloadToggle.addEventListener("click", () => {
    state.isDownloadMenuOpen = !state.isDownloadMenuOpen;
    renderChrome();
  });
  dom.btnDownloadPdf.addEventListener("click", () => {
    state.isDownloadMenuOpen = false;
    handleDownload("pdf");
  });
  dom.btnDownloadDocx.addEventListener("click", () => {
    state.isDownloadMenuOpen = false;
    handleDownload("docx");
  });

  // Tab Mobile
  dom.btnTabEditor.addEventListener("click", () => setMobileTab("editor"));
  dom.btnTabPreview.addEventListener("click", () => setMobileTab("preview"));

  // Modal Reset
  dom.btnResetCancel.addEventListener("click", () => {
    state.isResetModalOpen = false;
    renderChrome();
  });
  dom.btnResetConfirm.addEventListener("click", handleConfirmReset);
  dom.resetModal.addEventListener("click", (e) => {
    if (e.target === dom.resetModal) {
      state.isResetModalOpen = false;
      renderChrome();
    }
  });

  // Banner Status (Event Delegation untuk tombol Lompat & Tutup)
  dom.statusBanner.addEventListener("click", (e) => {
    if (e.target.closest("#btn-jump-empty")) {
      focusFirstInvalidField();
    } else if (e.target.closest("#btn-close-status")) {
      state.exportStatus = { type: "idle", message: "" };
      state.showValidationErrors = false;
      renderAll();
    }
  });

  // Tutup dropdown atau modal saat tekan tombol Escape
  window.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (state.isResetModalOpen) {
      state.isResetModalOpen = false;
      renderChrome();
    }
    if (state.isDownloadMenuOpen) {
      state.isDownloadMenuOpen = false;
      renderChrome();
    }
  });

  // Tutup dropdown download saat klik di luar area menu
  window.addEventListener("mousedown", (e) => {
    if (
      state.isDownloadMenuOpen &&
      !dom.downloadMenuWrapper.contains(e.target)
    ) {
      state.isDownloadMenuOpen = false;
      renderChrome();
    }
  });

  // Peringatan sebelum menutup tab, refresh, menutup browser, atau mematikan perangkat
  window.addEventListener("beforeunload", (e) => {
    if (!hasUnsavedChanges()) return;
    e.preventDefault();
    e.returnValue = "";
  });

  // Pasang event listener Editor (Form Kiri)
  bindEditorEvents(dom.panelEditor, {
    getState: () => state,
    // Saat user mengetik: update ringan agar fokus kursor tidak hilang
    onTypingUpdate: () => {
      const validation = validateCVData(state.cvData, state.lang);
      updateEditorMeta(dom.panelEditor, {
        data: state.cvData,
        lang: state.lang,
        errors: validation.errors,
        showValidationErrors: state.showValidationErrors,
        activeSection: state.activeSection,
      });
      renderStatusBanner();
      previewController.render(state.cvData, state.lang);
    },
    // Saat struktur form berubah (tambah/hapus item, toggle section): render ulang
    onStructuralUpdate: () => {
      renderAll();
    },
    // Saat user berpindah fokus ke section lain
    onActiveSectionChange: (sectionId) => {
      if (state.activeSection === sectionId) return;
      state.activeSection = sectionId;
      const validation = validateCVData(state.cvData, state.lang);
      updateEditorMeta(dom.panelEditor, {
        data: state.cvData,
        lang: state.lang,
        errors: validation.errors,
        showValidationErrors: state.showValidationErrors,
        activeSection: state.activeSection,
      });
    },
  });
}

// Jalankan aplikasi!
loadSavedState();
bindGlobalEvents();
renderAll();
