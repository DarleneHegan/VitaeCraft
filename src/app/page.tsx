"use client";

import React, { useEffect, useRef, useState } from "react";
import { CVData } from "@/types/cv";
import {
  createEmptyCVData,
  SAMPLE_CV_DATA,
  validateCVData,
} from "@/data/defaultCv";
import { CVEditor } from "@/components/CVEditor";
import { A4Preview } from "@/components/A4Preview";

const STORAGE_KEY = "ats_cv_generator_draft_v1";
const THEME_KEY = "ats_cv_generator_theme_v1";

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
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [lastSavedAt, setLastSavedAt] = useState<string>("");

  const fullNameInputRef = useRef<HTMLInputElement>(null);
  const resetCancelBtnRef = useRef<HTMLButtonElement>(null);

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
        now.toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    } catch {
      // Quota or private browsing restriction
    }
  }, [cvData, isHydrated]);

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

  const validation = validateCVData(cvData);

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
    const check = validateCVData(cvData);
    if (!check.isValid) {
      setShowValidationErrors(true);
      setExportStatus({
        type: "error",
        message: `Lengkapi kolom wajib berikut sebelum mengunduh: ${check.missingMessages.join(
          ", "
        )}.`,
      });
      handleFocusFirstInvalidOrInput();
      return;
    }

    setShowValidationErrors(false);
    setExportStatus({
      type: format === "pdf" ? "loading-pdf" : "loading-docx",
      message: `Sedang menyusun dokumen ${format.toUpperCase()} A4 di browser...`,
    });

    try {
      if (format === "pdf") {
        const { generateAndDownloadPdf } = await import("@/lib/exportPdf");
        await generateAndDownloadPdf(cvData);
      } else {
        const { generateAndDownloadDocx } = await import("@/lib/exportDocx");
        await generateAndDownloadDocx(cvData);
      }
      setExportStatus({
        type: "success",
        message: `Berhasil mengunduh CV dalam format ${format.toUpperCase()}.`,
      });
    } catch (err) {
      const detail =
        err instanceof Error ? err.message : "Terjadi kendala saat membuat file.";
      setExportStatus({
        type: "error",
        message: `Gagal membuat file ${format.toUpperCase()}: ${detail}`,
      });
    }
  };

  const handleLoadSample = () => {
    setCvData(SAMPLE_CV_DATA);
    setShowValidationErrors(false);
    setExportStatus({
      type: "success",
      message:
        "Contoh data CV (Darlene Hegan Prawira) berhasil dimuat ke dalam form.",
    });
  };

  const handleConfirmReset = () => {
    const empty = createEmptyCVData();
    setCvData(empty);
    setShowValidationErrors(false);
    setIsResetModalOpen(false);
    setExportStatus({
      type: "idle",
      message: "Semua kolom form telah dikosongkan.",
    });
    window.localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)]">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Brand Title & GDG 4-Pill Identity Motif */}
          <div className="flex items-center gap-3">
            <div
              className="flex items-center gap-1"
              aria-hidden="true"
              title="Google Developer Groups Palette Motif"
            >
              <span className="w-2.5 h-5 rounded-full bg-[#4285F4]" />
              <span className="w-2.5 h-5 rounded-full bg-[#EA4335]" />
              <span className="w-2.5 h-5 rounded-full bg-[#FBBC04]" />
              <span className="w-2.5 h-5 rounded-full bg-[#34A853]" />
            </div>
            <div>
              <h1 className="font-display text-base sm:text-lg font-bold tracking-tight text-[var(--text-primary)]">
                ATS CV Generator
              </h1>
              <p className="text-xs text-[var(--text-secondary)] hidden sm:block">
                Template 1 Kolom Standar ATS • Tersimpan Otomatis di Browser
                {lastSavedAt ? ` (${lastSavedAt})` : ""}
              </p>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                isDarkMode
                  ? "Ubah tampilan editor ke mode terang"
                  : "Ubah tampilan editor ke mode gelap"
              }
              className="min-h-[44px] px-3.5 py-2 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-control)] text-xs font-medium transition-colors"
            >
              {isDarkMode ? "Mode Terang" : "Mode Gelap"}
            </button>

            <button
              type="button"
              onClick={handleLoadSample}
              className="min-h-[44px] px-3.5 py-2 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-control)] text-xs font-medium transition-colors"
            >
              Muat Contoh CV
            </button>

            <button
              type="button"
              onClick={() => setIsResetModalOpen(true)}
              className="min-h-[44px] px-3.5 py-2 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--status-red-soft)] text-[var(--status-red)] border border-[var(--border-control)] text-xs font-medium transition-colors"
            >
              Kosongkan Form
            </button>

            <button
              type="button"
              onClick={() => handleDownload("docx")}
              disabled={
                exportStatus.type === "loading-pdf" ||
                exportStatus.type === "loading-docx"
              }
              className="min-h-[44px] px-4 py-2 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--accent-blue)] border border-[var(--border-control)] text-xs sm:text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {exportStatus.type === "loading-docx"
                ? "Menyusun DOCX..."
                : "Download DOCX"}
            </button>

            <button
              type="button"
              onClick={() => handleDownload("pdf")}
              disabled={
                exportStatus.type === "loading-pdf" ||
                exportStatus.type === "loading-docx"
              }
              className="min-h-[44px] px-5 py-2 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] active:bg-[#174EA6] text-white text-xs sm:text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {exportStatus.type === "loading-pdf"
                ? "Menyusun PDF..."
                : "Download PDF"}
            </button>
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
            className={`border-t px-4 sm:px-6 py-2.5 text-xs font-medium flex flex-wrap items-center justify-between gap-2 ${
              exportStatus.type === "error" ||
              (showValidationErrors && !validation.isValid)
                ? "bg-[var(--status-red-soft)] text-[var(--status-red)] border-[var(--status-red)]"
                : exportStatus.type === "success"
                ? "bg-[var(--status-green-soft)] text-[var(--status-green)] border-[var(--border-control)]"
                : "bg-[var(--accent-blue-soft)] text-[var(--accent-blue-text)] border-[var(--border-control)]"
            }`}
          >
            <div>
              {showValidationErrors && !validation.isValid ? (
                <span>
                  <strong>Validasi Unduhan Gagal:</strong> Mohon lengkapi{" "}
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
                  className="min-h-[36px] px-3 py-1 rounded-md bg-[var(--bg-surface)] text-[var(--status-red)] border border-[var(--status-red)] font-semibold"
                >
                  Lompat ke Kolom Kosong
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setExportStatus({ type: "idle" });
                  setShowValidationErrors(false);
                }}
                aria-label="Tutup pesan status"
                className="min-h-[36px] px-2.5 py-1 rounded-md border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Split-Screen Workspace */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-6 pb-28 lg:pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Panel: Editor Form (50% on Desktop) */}
          <div
            id="panel-editor"
            className={`lg:col-span-6 ${
              activeMobileTab === "preview" ? "hidden lg:block" : "block"
            }`}
          >
            <CVEditor
              data={cvData}
              onChange={setCvData}
              errors={validation.errors}
              showValidationErrors={showValidationErrors}
              fullNameInputRef={fullNameInputRef}
            />
          </div>

          {/* Right Panel: Live A4 Preview (50% on Desktop, sticky) */}
          <div
            id="panel-preview"
            className={`lg:col-span-6 lg:sticky lg:top-20 ${
              activeMobileTab === "editor" ? "hidden lg:block" : "block"
            }`}
          >
            <A4Preview
              data={cvData}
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
        aria-label="Pengalih tampilan Editor Form dan Pratinjau CV pada layar seluler"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--bg-surface)] border-t border-[var(--border-control)] px-4 py-2 flex items-center gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeMobileTab === "editor"}
          aria-controls="panel-editor"
          onClick={() => setActiveMobileTab("editor")}
          className={`flex-1 min-h-[44px] py-2 px-4 rounded-full text-xs sm:text-sm font-semibold border transition-colors ${
            activeMobileTab === "editor"
              ? "bg-[#1A73E8] text-white border-[#1A73E8]"
              : "bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-control)]"
          }`}
        >
          Edit Form CV
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeMobileTab === "preview"}
          aria-controls="panel-preview"
          onClick={() => setActiveMobileTab("preview")}
          className={`flex-1 min-h-[44px] py-2 px-4 rounded-full text-xs sm:text-sm font-semibold border transition-colors ${
            activeMobileTab === "preview"
              ? "bg-[#1A73E8] text-white border-[#1A73E8]"
              : "bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-control)]"
          }`}
        >
          Preview CV A4
        </button>
      </div>

      {/* Footer */}
      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] py-4 px-4 sm:px-6 text-xs text-[var(--text-secondary)]">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <p>
            ATS CV Generator • Berjalan 100% di sisi klien (browser) tanpa
            penyimpanan server.
          </p>
          <p>Format keluaran: A4 PDF & Microsoft Word (.docx)</p>
        </div>
      </footer>

      {/* Reset Form Confirmation Modal (Closable with Escape - R-26, R-32) */}
      {isResetModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-reset-title"
          aria-describedby="modal-reset-desc"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsResetModalOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded-xl bg-[var(--bg-surface)] border border-[var(--border-control)] p-6 shadow-md">
            <h2
              id="modal-reset-title"
              className="font-display text-lg font-bold text-[var(--text-primary)] mb-2"
            >
              Kosongkan Semua Kolom Form?
            </h2>
            <p
              id="modal-reset-desc"
              className="text-sm text-[var(--text-secondary)] mb-6 leading-relaxed"
            >
              Tindakan ini akan menghapus seluruh isian CV yang tersimpan di
              browser Anda saat ini. Anda tetap dapat memuat contoh data kembali
              kapan saja.
            </p>
            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                ref={resetCancelBtnRef}
                type="button"
                onClick={() => setIsResetModalOpen(false)}
                className="min-h-[44px] px-5 py-2 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-control)] text-sm font-medium"
              >
                Batal (Esc)
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="min-h-[44px] px-5 py-2 rounded-full bg-[#C5221F] hover:opacity-90 text-white text-sm font-semibold"
              >
                Ya, Kosongkan Form
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
