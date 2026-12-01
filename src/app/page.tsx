"use client";

import React, { useEffect, useRef, useState } from "react";
import { CVData } from "@/types/cv";
import {
  createEmptyCVData,
  getSampleCVData,
  validateCVData,
} from "@/data/defaultCv";
import { Language, TRANSLATIONS } from "@/lib/i18n";
import { CVEditor } from "@/components/CVEditor";
import { A4Preview } from "@/components/A4Preview";

const STORAGE_KEY = "ats_cv_generator_draft_v1";
const THEME_KEY = "ats_cv_generator_theme_v1";
const LANG_KEY = "ats_cv_generator_lang_v1";

export default function HomePage() {
  const [cvData, setCvData] = useState<CVData>(() => createEmptyCVData());
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const [activeMobileTab, setActiveMobileTab] = useState<"editor" | "preview">(
    "editor"
  );
  const [showValidationErrors, setShowValidationErrors] =
    useState<boolean>(false);
  const [exportStatus, setExportStatus] = useState<{
    type: "idle" | "loading-pdf" | "loading-docx" | "error" | "success";
    message?: string;
  }>({ type: "idle" });
  const [isResetModalOpen, setIsResetModalOpen] = useState<boolean>(false);
  const [isDownloadMenuOpen, setIsDownloadMenuOpen] = useState<boolean>(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [lang, setLang] = useState<Language>("id");
  const [lastSavedAt, setLastSavedAt] = useState<string>("");

  const fullNameInputRef = useRef<HTMLInputElement>(null);
  const resetCancelBtnRef = useRef<HTMLButtonElement>(null);
  const downloadMenuRef = useRef<HTMLDivElement>(null);

  // Hydrate draft & theme from localStorage on client mount
  useEffect(() => {
    try {
      const savedDraft = window.localStorage.getItem(STORAGE_KEY);
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft) as CVData;
        if (parsed && parsed.headline && parsed.config) {
          const empty = createEmptyCVData();
          setCvData({
            ...empty,
            ...parsed,
            education: (parsed.education || empty.education).map((e) => ({
              ...e,
              startDate: e.startDate ?? "",
              endDate: e.endDate ?? "",
              isCurrent: Boolean(e.isCurrent),
              relevantCoursework: e.relevantCoursework ?? "",
            })),
            workExperience: (parsed.workExperience || empty.workExperience).map(
              (w) => ({
                ...w,
                startDate: w.startDate ?? "",
                endDate: w.endDate ?? "",
                isCurrent: Boolean(w.isCurrent),
              })
            ),
            projects: (parsed.projects || empty.projects).map((p) => ({
              ...p,
              startDate: p.startDate ?? "",
              endDate: p.endDate ?? "",
              isCurrent: Boolean(p.isCurrent),
            })),
            organizationExperience: (
              parsed.organizationExperience || empty.organizationExperience
            ).map((o) => ({
              ...o,
              startDate: o.startDate ?? "",
              endDate: o.endDate ?? "",
              isCurrent: Boolean(o.isCurrent),
            })),
            certifications: (
              parsed.certifications || empty.certifications
            ).map((c) => ({
              ...c,
              issuer: c.issuer ?? "",
              name: c.name ?? "",
            })),
          });
        }
      }
      const savedTheme = window.localStorage.getItem(THEME_KEY);
      if (savedTheme === "dark") {
        setIsDarkMode(true);
        document.documentElement.classList.add("dark");
      }
      const savedLang = window.localStorage.getItem(LANG_KEY);
      if (savedLang === "id" || savedLang === "en") {
        setLang(savedLang);
        document.documentElement.lang = savedLang;
      }
    } catch {
      // Ignore malformed localStorage state and keep clean empty form
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Auto-save to localStorage whenever cvData changes after hydration
  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cvData));
      const now = new Date();
      setLastSavedAt(
        now.toLocaleTimeString(lang === "id" ? "id-ID" : "en-US", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    } catch {
      // Quota or private browsing restriction
    }
  }, [cvData, isHydrated, lang]);

  // Close reset confirmation dialog on Escape key (R-26, R-32)
  useEffect(() => {
    if (!isResetModalOpen) return;
    resetCancelBtnRef.current?.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsResetModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isResetModalOpen]);

  // Close download format dropdown on outside click or Escape key
  useEffect(() => {
    if (!isDownloadMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        downloadMenuRef.current &&
        !downloadMenuRef.current.contains(e.target as Node)
      ) {
        setIsDownloadMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsDownloadMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDownloadMenuOpen]);

  const toggleTheme = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add("dark");
        window.localStorage.setItem(THEME_KEY, "dark");
      } else {
        document.documentElement.classList.remove("dark");
        window.localStorage.setItem(THEME_KEY, "light");
      }
      return next;
    });
  };

  const handleLanguageChange = (nextLang: Language) => {
    setLang(nextLang);
    document.documentElement.lang = nextLang;
    try {
      window.localStorage.setItem(LANG_KEY, nextLang);
    } catch {
      // Ignore localStorage error
    }
    setExportStatus({ type: "idle" });
  };

  const t = TRANSLATIONS[lang];
  const validation = validateCVData(cvData, lang);

  const handleFocusFirstInvalidOrInput = () => {
    setActiveMobileTab("editor");
    setTimeout(() => {
      if (!cvData.headline.fullName.trim()) {
        fullNameInputRef.current?.focus();
        fullNameInputRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        return;
      }
      if (!cvData.headline.phone.trim()) {
        const el = document.getElementById("input-phone");
        el?.focus();
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      if (!cvData.headline.email.trim()) {
        const el = document.getElementById("input-email");
        el?.focus();
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      if (!cvData.summary.trim()) {
        const el = document.getElementById("input-summary");
        el?.focus();
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      const firstEduValid = cvData.education.some((e) =>
        Boolean(e.institutionAndMajor.trim())
      );
      if (!firstEduValid && cvData.education[0]) {
        const el = document.getElementById(
          `edu-inst-${cvData.education[0].id}`
        );
        el?.focus();
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      const firstWorkValid = cvData.workExperience.some(
        (w) => Boolean(w.company.trim()) && Boolean(w.role.trim())
      );
      if (!firstWorkValid && cvData.workExperience[0]) {
        const el = document.getElementById(
          `work-company-${cvData.workExperience[0].id}`
        );
        el?.focus();
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 60);
  };

  const handleDownload = async (format: "pdf" | "docx") => {
    const check = validateCVData(cvData, lang);
    if (!check.isValid) {
      setShowValidationErrors(true);
      setExportStatus({
        type: "error",
        message: `${t.status.missingBeforeDownload}: ${check.missingMessages.join(
          ", "
        )}.`,
      });
      handleFocusFirstInvalidOrInput();
      return;
    }

    setShowValidationErrors(false);
    setExportStatus({
      type: format === "pdf" ? "loading-pdf" : "loading-docx",
      message: t.status.generatingDoc(format.toUpperCase()),
    });

    try {
      if (format === "pdf") {
        const { generateAndDownloadPdf } = await import("@/lib/exportPdf");
        await generateAndDownloadPdf(cvData, lang);
      } else {
        const { generateAndDownloadDocx } = await import("@/lib/exportDocx");
        await generateAndDownloadDocx(cvData, lang);
      }
      setExportStatus({
        type: "success",
        message: t.status.downloadSuccess(format.toUpperCase()),
      });
    } catch (err) {
      const detail =
        err instanceof Error ? err.message : t.status.downloadErrorFallback;
      setExportStatus({
        type: "error",
        message: t.status.downloadError(format.toUpperCase(), detail),
      });
    }
  };

  const handleLoadSample = () => {
    setCvData(getSampleCVData(lang));
    setShowValidationErrors(false);
    setExportStatus({
      type: "success",
      message: t.status.sampleLoaded,
    });
  };

  const handleConfirmReset = () => {
    const empty = createEmptyCVData();
    setCvData(empty);
    setShowValidationErrors(false);
    setIsResetModalOpen(false);
    setExportStatus({
      type: "idle",
      message: t.status.formCleared,
    });
    window.localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)]">
      {/* Top Navbar */}
      {/* Top Floating Capsule Navbar (Calescence Style) */}
      <header className="sticky top-0 lg:static shrink-0 z-30 pt-3 sm:pt-4 px-3 sm:px-6 bg-[var(--bg-app)]/85 backdrop-blur-md">
        <div className="max-w-[1600px] mx-auto bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[28px] sm:rounded-full px-4 sm:px-6 py-2.5 shadow-[0_8px_24px_rgba(17,19,23,0.05)] flex flex-wrap items-center justify-between gap-3">
          {/* Brand Title & Calescence Chartreuse Squircle Mark */}
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl bg-[var(--accent-lime)] text-[#111317] flex items-center justify-center shrink-0 shadow-sm"
              aria-hidden="true"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="8" y1="13" x2="16" y2="13" />
                <line x1="8" y1="17" x2="13" y2="17" />
              </svg>
            </div>
            <div>
              <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)]">
                VitaeGo
              </h1>
              <p className="text-xs font-medium text-[var(--text-secondary)] hidden sm:block">
                {t.header.subtitle}
                {lastSavedAt ? ` (${lastSavedAt})` : ""}
              </p>
            </div>
          </div>

          {/* Action Toolbar - Capsule Pill Buttons with Modern Icons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Language Switcher (ID / EN) - Sliding Pill */}
            <div
              role="group"
              aria-label={t.header.languageLabel}
              className="relative inline-grid grid-cols-2 items-center min-h-[42px] p-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-hairline)] shrink-0"
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute top-1 bottom-1 left-1 w-10 rounded-full bg-[var(--accent-blue)] shadow-xs transition-transform duration-200 ease-out ${
                  lang === "en" ? "translate-x-10" : "translate-x-0"
                }`}
              />
              <button
                type="button"
                onClick={() => handleLanguageChange("id")}
                aria-pressed={lang === "id"}
                className={`relative z-10 inline-flex items-center justify-center w-10 min-h-[32px] rounded-full text-xs font-bold transition-colors ${
                  lang === "id"
                    ? "text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => handleLanguageChange("en")}
                aria-pressed={lang === "en"}
                className={`relative z-10 inline-flex items-center justify-center w-10 min-h-[32px] rounded-full text-xs font-bold transition-colors ${
                  lang === "en"
                    ? "text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                isDarkMode
                  ? t.header.switchToLight
                  : t.header.switchToDark
              }
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 sm:px-3 sm:w-[136px] py-2 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--border-hairline)] text-[var(--text-primary)] border border-[var(--border-hairline)] text-xs font-semibold whitespace-nowrap transition-colors"
            >
              {isDarkMode ? (
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2" />
                  <path d="M12 20v2" />
                  <path d="m4.93 4.93 1.41 1.41" />
                  <path d="m17.66 17.66 1.41 1.41" />
                  <path d="M2 12h2" />
                  <path d="M20 12h2" />
                  <path d="m6.34 17.66-1.41 1.41" />
                  <path d="m19.07 4.93-1.41 1.41" />
                </svg>
              ) : (
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
              )}
              <span>{isDarkMode ? t.header.lightMode : t.header.darkMode}</span>
            </button>

            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 sm:px-3 sm:w-[158px] py-2 rounded-full bg-[var(--bg-input)] hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-control)] text-xs font-semibold whitespace-nowrap transition-colors"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="12" y1="18" x2="12" y2="12" />
                <line x1="9" y1="15" x2="15" y2="15" />
              </svg>
              <span>{t.header.loadSample}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsResetModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 sm:px-3 sm:w-[154px] py-2 rounded-full bg-[var(--bg-input)] hover:bg-[var(--status-red-soft)] text-[var(--status-red)] border border-[var(--border-control)] text-xs font-semibold whitespace-nowrap transition-colors"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 6h18" />
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                <line x1="10" y1="11" x2="10" y2="17" />
                <line x1="14" y1="11" x2="14" y2="17" />
              </svg>
              <span>{t.header.resetForm}</span>
            </button>

            {/* Unified Download Dropdown Button (PDF & DOCX with Logos) */}
            <div ref={downloadMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setIsDownloadMenuOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={isDownloadMenuOpen}
                disabled={
                  exportStatus.type === "loading-pdf" ||
                  exportStatus.type === "loading-docx"
                }
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 sm:px-4 sm:w-[168px] py-2 rounded-full bg-[var(--accent-lime)] hover:bg-[var(--accent-lime-hover)] text-[#111317] text-xs sm:text-sm font-bold shadow-sm whitespace-nowrap transition-colors disabled:opacity-60"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span>
                  {exportStatus.type === "loading-pdf"
                    ? t.header.generatingPdf
                    : exportStatus.type === "loading-docx"
                      ? t.header.generatingDocx
                      : t.header.downloadCv}
                </span>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className={`transition-transform duration-150 ${isDownloadMenuOpen ? "rotate-180" : ""
                    }`}
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {isDownloadMenuOpen && (
                <div
                  role="menu"
                  aria-label={t.header.downloadMenuLabel}
                  className="absolute right-0 mt-2.5 w-64 rounded-[24px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-2 shadow-2xl z-50 space-y-1.5"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsDownloadMenuOpen(false);
                      handleDownload("pdf");
                    }}
                    className="w-full flex items-center gap-3 p-2.5 rounded-2xl hover:bg-[var(--bg-subtle)] text-left transition-colors group"
                  >
                    {/* PDF Logo Emblem */}
                    <span
                      className="w-10 h-10 rounded-xl bg-[#FFE4E6] text-[#E11D48] border border-[#FDA4AF] flex flex-col items-center justify-center shrink-0 shadow-2xs"
                      aria-hidden="true"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                      </svg>
                      <span className="text-[9px] font-extrabold leading-none tracking-tighter mt-0.5">
                        PDF
                      </span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="block font-display text-xs sm:text-sm font-bold text-[var(--text-primary)]">
                        {t.header.downloadPdfTitle}
                      </span>
                      <span className="block text-[11px] text-[var(--text-secondary)]">
                        {t.header.downloadPdfDesc}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsDownloadMenuOpen(false);
                      handleDownload("docx");
                    }}
                    className="w-full flex items-center gap-3 p-2.5 rounded-2xl hover:bg-[var(--bg-subtle)] text-left transition-colors group"
                  >
                    {/* DOCX Word Logo Emblem */}
                    <span
                      className="w-10 h-10 rounded-xl bg-[#D0E3FF] text-[#1D4ED8] border border-[#93C5FD] flex flex-col items-center justify-center shrink-0 shadow-2xs"
                      aria-hidden="true"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                      </svg>
                      <span className="text-[8.5px] font-extrabold leading-none tracking-tighter mt-0.5">
                        DOCX
                      </span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="block font-display text-xs sm:text-sm font-bold text-[var(--text-primary)]">
                        {t.header.downloadDocxTitle}
                      </span>
                      <span className="block text-[11px] text-[var(--text-secondary)]">
                        {t.header.downloadDocxDesc}
                      </span>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Status / Validation Feedback Banner (R-27) */}
        {(exportStatus.message ||
          (showValidationErrors && !validation.isValid)) && (
            <div
              role={
                exportStatus.type === "error" ||
                  (showValidationErrors && !validation.isValid)
                  ? "alert"
                  : "status"
              }
              className={`max-w-[1600px] mx-auto mt-2.5 rounded-full border px-5 py-2.5 text-xs font-semibold flex flex-wrap items-center justify-between gap-2 shadow-sm ${exportStatus.type === "error" ||
                  (showValidationErrors && !validation.isValid)
                  ? "bg-[var(--status-red-soft)] text-[var(--status-red)] border-[var(--status-red)]"
                  : exportStatus.type === "success"
                    ? "bg-[var(--accent-lime)] text-[#111317] border-[#A3D900]"
                    : "bg-[var(--accent-blue-soft)] text-[var(--accent-blue-text)] border-[var(--accent-blue)]"
                }`}
            >
              <div>
                {showValidationErrors && !validation.isValid ? (
                  <span>
                    <strong>{t.status.validationFailedTitle}</strong>{" "}
                    {t.status.validationMissingPrefix}{" "}
                    {validation.missingMessages.join(", ")}.
                  </span>
                ) : (
                  <span>{exportStatus.message}</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {showValidationErrors && !validation.isValid && (
                  <button
                    type="button"
                    onClick={handleFocusFirstInvalidOrInput}
                    className="min-h-[34px] px-3.5 py-1 rounded-full bg-[#12151C] text-white font-semibold"
                  >
                    {t.status.jumpToEmpty}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setExportStatus({ type: "idle" });
                    setShowValidationErrors(false);
                  }}
                  aria-label={t.status.closeStatus}
                  className="min-h-[34px] px-3.5 py-1 rounded-full border border-current/30 bg-white/60 text-[#111317] font-semibold"
                >
                  {t.status.close}
                </button>
              </div>
            </div>
          )}
      </header>

      {/* Main Split-Screen Workspace */}
      <main className="flex-1 min-h-0 lg:overflow-hidden max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-4 lg:py-5 pb-28 lg:pb-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start lg:items-stretch lg:h-full">
          {/* Left Panel: Editor Form (50% on Desktop, independently scrollable) */}
          <div
            id="panel-editor"
            className={`lg:col-span-6 lg:h-full lg:overflow-y-auto lg:pr-2 ${activeMobileTab === "preview" ? "hidden lg:block" : "block"
              }`}
          >
            <CVEditor
              data={cvData}
              lang={lang}
              onChange={setCvData}
              errors={validation.errors}
              showValidationErrors={showValidationErrors}
              fullNameInputRef={fullNameInputRef}
            />
          </div>

          {/* Right Panel: Live A4 Preview (50% on Desktop, fits viewport without scrolling) */}
          <div
            id="panel-preview"
            className={`lg:col-span-6 lg:h-full lg:overflow-hidden ${activeMobileTab === "editor" ? "hidden lg:flex lg:flex-col" : "flex flex-col"
              }`}
          >
            <A4Preview
              data={cvData}
              lang={lang}
              isHydrated={isHydrated}
              onLoadSample={handleLoadSample}
              onFocusFirstInput={() => {
                setActiveMobileTab("editor");
                setTimeout(() => {
                  fullNameInputRef.current?.focus();
                }, 60);
              }}
            />
          </div>
        </div>
      </main>

      {/* Mobile & Tablet Bottom Mode Switcher (< 1024px) */}
      <div
        role="tablist"
        aria-label={t.mobileTabs.ariaLabel}
        className="lg:hidden fixed bottom-3 inset-x-4 z-30 bg-[#12151C] border border-[#2B3952] rounded-full p-1.5 shadow-xl flex items-center gap-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeMobileTab === "editor"}
          aria-controls="panel-editor"
          onClick={() => setActiveMobileTab("editor")}
          className={`flex-1 inline-flex items-center justify-center gap-2 min-h-[42px] py-2 px-4 rounded-full text-xs sm:text-sm font-bold transition-colors ${activeMobileTab === "editor"
              ? "bg-[var(--accent-lime)] text-[#111317]"
              : "bg-transparent text-white/80 hover:text-white"
            }`}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
          <span>{t.mobileTabs.editForm}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeMobileTab === "preview"}
          aria-controls="panel-preview"
          onClick={() => setActiveMobileTab("preview")}
          className={`flex-1 inline-flex items-center justify-center gap-2 min-h-[42px] py-2 px-4 rounded-full text-xs sm:text-sm font-bold transition-colors ${activeMobileTab === "preview"
              ? "bg-[var(--accent-lime)] text-[#111317]"
              : "bg-transparent text-white/80 hover:text-white"
            }`}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          <span>{t.mobileTabs.previewA4}</span>
        </button>
      </div>

      {/* Footer */}
      <footer className="shrink-0 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] py-3 px-4 sm:px-6 text-xs font-medium text-[var(--text-secondary)]">
        <div className="max-w-[1600px] mx-auto flex items-center justify-center">
          <p className="inline-flex items-center gap-1.5">
            <span>Author:</span>
            <span className="font-semibold text-[var(--text-primary)]">
              Darlene Hegan Prawira
            </span>
          </p>
        </div>
      </footer>

      {/* Reset Form Confirmation Modal (Closable with Escape - R-26, R-32) */}
      {isResetModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-reset-title"
          aria-describedby="modal-reset-desc"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsResetModalOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded-[28px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-7 shadow-2xl">
            <h2
              id="modal-reset-title"
              className="font-display text-xl font-bold text-[var(--text-primary)] mb-2"
            >
              {t.resetModal.title}
            </h2>
            <p
              id="modal-reset-desc"
              className="text-sm text-[var(--text-secondary)] mb-6 leading-relaxed"
            >
              {t.resetModal.description}
            </p>
            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                ref={resetCancelBtnRef}
                type="button"
                onClick={() => setIsResetModalOpen(false)}
                className="min-h-[42px] px-5 py-2 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--border-hairline)] text-[var(--text-primary)] text-sm font-semibold transition-colors"
              >
                {t.resetModal.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="min-h-[42px] px-5 py-2 rounded-full bg-[var(--status-red)] hover:opacity-90 text-white text-sm font-semibold transition-opacity"
              >
                {t.resetModal.confirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
