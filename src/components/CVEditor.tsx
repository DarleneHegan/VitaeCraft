"use client";

import React, { useState } from "react";
import {
  CVData,
  OptionalSectionsConfig,
  ValidationErrors,
} from "@/types/cv";

interface CVEditorProps {
  data: CVData;
  onChange: React.Dispatch<React.SetStateAction<CVData>>;
  errors: ValidationErrors;
  showValidationErrors: boolean;
  fullNameInputRef: React.RefObject<HTMLInputElement>;
}

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

interface PeriodRangeFieldsProps {
  idPrefix: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  onStartChange: (val: string) => void;
  onEndChange: (val: string) => void;
  onCurrentChange: (checked: boolean) => void;
  inputClass: string;
}

const PeriodRangeFields: React.FC<PeriodRangeFieldsProps> = ({
  idPrefix,
  startDate,
  endDate,
  isCurrent,
  onStartChange,
  onEndChange,
  onCurrentChange,
  inputClass,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
      <div className="sm:col-span-4">
        <label
          htmlFor={`${idPrefix}-start`}
          className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
        >
          Bulan & Tahun Mulai
        </label>
        <input
          id={`${idPrefix}-start`}
          type="month"
          value={startDate}
          onChange={(e) => onStartChange(e.target.value)}
          className={inputClass}
        />
      </div>

      <div className="sm:col-span-4">
        <label
          htmlFor={`${idPrefix}-end`}
          className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
        >
          Bulan & Tahun Selesai
        </label>
        <input
          id={`${idPrefix}-end`}
          type="month"
          value={isCurrent ? "" : endDate}
          disabled={isCurrent}
          onChange={(e) => onEndChange(e.target.value)}
          aria-disabled={isCurrent}
          className={`${inputClass} ${
            isCurrent ? "opacity-60 bg-[var(--bg-subtle)]" : ""
          }`}
        />
      </div>

      <div className="sm:col-span-4">
        <label
          htmlFor={`${idPrefix}-current`}
          className="flex items-center gap-2.5 min-h-[44px] px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-control)] text-xs font-medium text-[var(--text-primary)]"
        >
          <input
            id={`${idPrefix}-current`}
            type="checkbox"
            checked={isCurrent}
            onChange={(e) => onCurrentChange(e.target.checked)}
            className="w-4 h-4 rounded accent-[#1A73E8] border border-[var(--border-control)]"
          />
          <span>Masih berlangsung (Present)</span>
        </label>
      </div>
    </div>
  );
};

export const CVEditor: React.FC<CVEditorProps> = ({
  data,
  onChange,
  errors,
  showValidationErrors,
  fullNameInputRef,
}) => {
  const [activeSection, setActiveSection] = useState<string>("section-headline");

  const updateHeadline = (field: keyof CVData["headline"], value: string) => {
    onChange((prev) => ({
      ...prev,
      headline: {
        ...prev.headline,
        [field]: value,
      },
    }));
  };

  const toggleConfig = (
    field: keyof OptionalSectionsConfig,
    checked: boolean
  ) => {
    onChange((prev) => ({
      ...prev,
      config: {
        ...prev.config,
        [field]: checked,
      },
    }));
  };

  // Status edge logic (R-01, R-31, R-37): left 4px stripe marks real state only
  const getSectionBorderClass = (
    sectionId: string,
    options?: { hasError?: boolean; isMandatoryComplete?: boolean }
  ): string => {
    if (showValidationErrors && options?.hasError) {
      return "border-l-4 border-l-[var(--status-red)]";
    }
    if (activeSection === sectionId) {
      return "border-l-4 border-l-[var(--accent-blue)]";
    }
    if (options?.isMandatoryComplete) {
      return "border-l-4 border-l-[var(--status-green)]";
    }
    return "";
  };

  const isHeadlineComplete = Boolean(data.headline.fullName.trim());
  const isSummaryComplete = Boolean(data.summary.trim());
  const isEducationComplete = data.education.some((e) =>
    Boolean(e.institutionAndMajor.trim())
  );
  const isWorkComplete = data.workExperience.some(
    (w) => Boolean(w.company.trim()) && Boolean(w.role.trim())
  );

  const summaryWordCount = data.summary.trim()
    ? data.summary.trim().split(/\s+/).length
    : 0;

  const inputBaseClass =
    "w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-control)] focus:border-[var(--accent-blue)] focus:ring-1 focus:ring-[var(--accent-blue)] text-sm transition-colors";

  const chipAddButtonClass =
    "inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-[var(--accent-blue-soft)] text-[var(--accent-blue-text)] hover:opacity-90 active:opacity-80 text-xs font-semibold border border-[var(--border-control)] transition-opacity";

  const deleteButtonClass =
    "inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-3 py-2 rounded-lg text-[var(--status-red)] bg-[var(--bg-surface)] hover:bg-[var(--status-red-soft)] active:opacity-80 border border-[var(--border-control)] text-xs font-medium transition-colors";

  return (
    <div className="space-y-6">
      {/* Quick Jump Section Navigation */}
      <nav
        aria-label="Navigasi cepat bagian form CV"
        className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-3"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">
            Urutan Standar Bagian CV
          </span>
          <span className="text-xs text-[var(--text-secondary)]">
            4 Wajib, 5 Opsional
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            {
              id: "section-headline",
              label: "1. Headline",
              mandatory: true,
              done: isHeadlineComplete,
              err: Boolean(errors.fullName),
            },
            {
              id: "section-summary",
              label: "2. Summary",
              mandatory: true,
              done: isSummaryComplete,
              err: Boolean(errors.summary),
            },
            {
              id: "section-education",
              label: "3. Education",
              mandatory: true,
              done: isEducationComplete,
              err: Boolean(errors.education),
            },
            {
              id: "section-work",
              label: "4. Work Exp",
              mandatory: true,
              done: isWorkComplete,
              err: Boolean(errors.workExperience),
            },
            {
              id: "section-projects",
              label: "5. Projects",
              mandatory: false,
              enabled: data.config.projectsEnabled,
            },
            {
              id: "section-organization",
              label: "6. Organization",
              mandatory: false,
              enabled: data.config.organizationEnabled,
            },
            {
              id: "section-competition",
              label: "7. Competition",
              mandatory: false,
              enabled: data.config.competitionEnabled,
            },
            {
              id: "section-certification",
              label: "8. Certification",
              mandatory: false,
              enabled: data.config.certificationEnabled,
            },
            {
              id: "section-skills",
              label: "9. Skills",
              mandatory: false,
              enabled: data.config.skillsEnabled,
            },
          ].map((item) => {
            const hasErr = showValidationErrors && item.err;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setActiveSection(item.id)}
                className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  hasErr
                    ? "bg-[var(--status-red-soft)] text-[var(--status-red)] border-[var(--status-red)]"
                    : item.mandatory && item.done
                    ? "bg-[var(--status-green-soft)] text-[var(--status-green)] border-[var(--border-control)]"
                    : "bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-control)] hover:bg-[var(--accent-blue-soft)] hover:text-[var(--accent-blue-text)]"
                }`}
              >
                <span>{item.label}</span>
                {hasErr && (
                  <span className="font-bold" aria-label="Belum lengkap">
                    !
                  </span>
                )}
                {!hasErr && item.mandatory && item.done && (
                  <span className="font-bold" aria-label="Sudah terisi">
                    ✓
                  </span>
                )}
              </a>
            );
          })}
        </div>
      </nav>

      {/* 1. HEADLINE & KONTAK (Wajib - 2-Column Metadata Grid) */}
      <section
        id="section-headline"
        onFocusCapture={() => setActiveSection("section-headline")}
        className={`bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-5 sm:p-6 transition-colors ${getSectionBorderClass(
          "section-headline",
          {
            hasError: Boolean(errors.fullName),
            isMandatoryComplete: isHeadlineComplete,
          }
        )}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-[var(--border-hairline)]">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
              1. Headline & Kontak
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Nama dirender rata tengah huruf kapital tebal. Hanya kontak yang
              diisi yang akan ditampilkan dengan pemisah garis vertikal.
            </p>
          </div>
          <span
            className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${
              showValidationErrors && errors.fullName
                ? "bg-[var(--status-red-soft)] text-[var(--status-red)] border-[var(--status-red)]"
                : isHeadlineComplete
                ? "bg-[var(--status-green-soft)] text-[var(--status-green)] border-[var(--border-control)]"
                : "bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-control)]"
            }`}
          >
            {showValidationErrors && errors.fullName
              ? "Wajib: Belum Lengkap"
              : isHeadlineComplete
              ? "Wajib: Lengkap"
              : "Wajib"}
          </span>
        </div>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="input-fullName"
              className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5"
            >
              Nama Lengkap <span className="text-[var(--status-red)]">*</span>
            </label>
            <input
              ref={fullNameInputRef}
              id="input-fullName"
              type="text"
              value={data.headline.fullName}
              onChange={(e) => updateHeadline("fullName", e.target.value)}
              placeholder="Contoh: Darlene Hegan Prawira"
              aria-required="true"
              aria-invalid={Boolean(showValidationErrors && errors.fullName)}
              aria-describedby={
                showValidationErrors && errors.fullName
                  ? "err-fullName"
                  : undefined
              }
              className={`${inputBaseClass} ${
                showValidationErrors && errors.fullName
                  ? "border-[var(--status-red)] bg-[var(--status-red-soft)]"
                  : ""
              }`}
            />
            {showValidationErrors && errors.fullName && (
              <p
                id="err-fullName"
                role="alert"
                className="mt-1.5 text-xs font-semibold text-[var(--status-red)]"
              >
                Peringatan: {errors.fullName}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="input-phone"
                className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5"
              >
                No. HP / WhatsApp (Opsional)
              </label>
              <input
                id="input-phone"
                type="tel"
                value={data.headline.phone}
                onChange={(e) => updateHeadline("phone", e.target.value)}
                placeholder="Contoh: +62 813-8000-0000"
                className={inputBaseClass}
              />
            </div>

            <div>
              <label
                htmlFor="input-email"
                className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5"
              >
                Alamat Email (Opsional)
              </label>
              <input
                id="input-email"
                type="email"
                value={data.headline.email}
                onChange={(e) => updateHeadline("email", e.target.value)}
                placeholder="Contoh: nama@email.com"
                className={inputBaseClass}
              />
            </div>

            <div>
              <label
                htmlFor="input-linkedin"
                className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5"
              >
                URL LinkedIn (Opsional)
              </label>
              <input
                id="input-linkedin"
                type="text"
                value={data.headline.linkedin}
                onChange={(e) => updateHeadline("linkedin", e.target.value)}
                placeholder="Contoh: linkedin.com/in/username"
                className={inputBaseClass}
              />
            </div>

            <div>
              <label
                htmlFor="input-portfolio"
                className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5"
              >
                Portfolio / GitHub / Website (Opsional)
              </label>
              <input
                id="input-portfolio"
                type="text"
                value={data.headline.portfolio}
                onChange={(e) => updateHeadline("portfolio", e.target.value)}
                placeholder="Contoh: github.com/username"
                className={inputBaseClass}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. SUMMARY (Wajib - Full-Width Prose Block with Word Counter) */}
      <section
        id="section-summary"
        onFocusCapture={() => setActiveSection("section-summary")}
        className={`bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-5 sm:p-6 transition-colors ${getSectionBorderClass(
          "section-summary",
          {
            hasError: Boolean(errors.summary),
            isMandatoryComplete: isSummaryComplete,
          }
        )}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-[var(--border-hairline)]">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
              2. Summary
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Ringkasan profil profesional wajib diisi dalam satu paragraf padat.
            </p>
          </div>
          <span
            className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${
              showValidationErrors && errors.summary
                ? "bg-[var(--status-red-soft)] text-[var(--status-red)] border-[var(--status-red)]"
                : isSummaryComplete
                ? "bg-[var(--status-green-soft)] text-[var(--status-green)] border-[var(--border-control)]"
                : "bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-control)]"
            }`}
          >
            {showValidationErrors && errors.summary
              ? "Wajib: Belum Lengkap"
              : isSummaryComplete
              ? "Wajib: Lengkap"
              : "Wajib"}
          </span>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="input-summary"
              className="block text-xs font-semibold text-[var(--text-primary)]"
            >
              Ringkasan Profil Profesional{" "}
              <span className="text-[var(--status-red)]">*</span>
            </label>
            <span className="text-xs text-[var(--text-secondary)]">
              {summaryWordCount} kata (disarankan 30-70 kata)
            </span>
          </div>
          <textarea
            id="input-summary"
            rows={4}
            value={data.summary}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, summary: e.target.value }))
            }
            placeholder="Tuliskan latar belakang pendidikan atau bidang keahlian utama, fokus peran yang dilamar, serta perangkat atau metode yang Anda kuasai..."
            aria-required="true"
            aria-invalid={Boolean(showValidationErrors && errors.summary)}
            aria-describedby={
              showValidationErrors && errors.summary ? "err-summary" : undefined
            }
            className={`${inputBaseClass} py-2.5 ${
              showValidationErrors && errors.summary
                ? "border-[var(--status-red)] bg-[var(--status-red-soft)]"
                : ""
            }`}
          />
          {showValidationErrors && errors.summary && (
            <p
              id="err-summary"
              role="alert"
              className="mt-1.5 text-xs font-semibold text-[var(--status-red)]"
            >
              Peringatan: {errors.summary}
            </p>
          )}
        </div>
      </section>

      {/* 3. EDUCATION (Wajib - Academic Timeline Blocks) */}
      <section
        id="section-education"
        onFocusCapture={() => setActiveSection("section-education")}
        className={`bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-5 sm:p-6 transition-colors ${getSectionBorderClass(
          "section-education",
          {
            hasError: Boolean(errors.education),
            isMandatoryComplete: isEducationComplete,
          }
        )}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-[var(--border-hairline)]">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
              3. Education
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Riwayat pendidikan formal. Minimal 1 institusi dan jurusan wajib
              diisi.
            </p>
          </div>
          <span
            className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${
              showValidationErrors && errors.education
                ? "bg-[var(--status-red-soft)] text-[var(--status-red)] border-[var(--status-red)]"
                : isEducationComplete
                ? "bg-[var(--status-green-soft)] text-[var(--status-green)] border-[var(--border-control)]"
                : "bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-control)]"
            }`}
          >
            {showValidationErrors && errors.education
              ? "Wajib: Belum Lengkap"
              : isEducationComplete
              ? "Wajib: Lengkap"
              : "Wajib"}
          </span>
        </div>

        {showValidationErrors && errors.education && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-lg bg-[var(--status-red-soft)] border border-[var(--status-red)] text-xs font-semibold text-[var(--status-red)]"
          >
            Peringatan: {errors.education}
          </div>
        )}

        <div className="space-y-4">
          {data.education.map((edu, index) => {
            const itemError = showValidationErrors
              ? errors.educationItems?.[edu.id]
              : undefined;
            return (
              <div
                key={edu.id}
                className="p-4 rounded-xl bg-[var(--bg-app)] border border-[var(--border-hairline)] space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    Pendidikan #{index + 1}
                  </h3>
                  {data.education.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          education: prev.education.filter(
                            (item) => item.id !== edu.id
                          ),
                        }))
                      }
                      aria-label={`Hapus Pendidikan #${index + 1}`}
                      className={deleteButtonClass}
                    >
                      Hapus Pendidikan
                    </button>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`edu-inst-${edu.id}`}
                    className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                  >
                    Nama Institusi & Jurusan{" "}
                    <span className="text-[var(--status-red)]">*</span>
                  </label>
                  <input
                    id={`edu-inst-${edu.id}`}
                    type="text"
                    value={edu.institutionAndMajor}
                    onChange={(e) => {
                      const val = e.target.value;
                      onChange((prev) => ({
                        ...prev,
                        education: prev.education.map((item) =>
                          item.id === edu.id
                            ? { ...item, institutionAndMajor: val }
                            : item
                        ),
                      }));
                    }}
                    placeholder="Contoh: Binus University - S1 Computer Science"
                    aria-required="true"
                    aria-invalid={Boolean(itemError?.institutionAndMajor)}
                    className={`${inputBaseClass} ${
                      itemError?.institutionAndMajor
                        ? "border-[var(--status-red)] bg-[var(--status-red-soft)]"
                        : ""
                    }`}
                  />
                  {itemError?.institutionAndMajor && (
                    <p className="mt-1 text-xs font-semibold text-[var(--status-red)]">
                      {itemError.institutionAndMajor}
                    </p>
                  )}
                </div>

                <PeriodRangeFields
                  idPrefix={`edu-${edu.id}`}
                  startDate={edu.startDate}
                  endDate={edu.endDate}
                  isCurrent={edu.isCurrent}
                  inputClass={inputBaseClass}
                  onStartChange={(val) =>
                    onChange((prev) => ({
                      ...prev,
                      education: prev.education.map((item) =>
                        item.id === edu.id ? { ...item, startDate: val } : item
                      ),
                    }))
                  }
                  onEndChange={(val) =>
                    onChange((prev) => ({
                      ...prev,
                      education: prev.education.map((item) =>
                        item.id === edu.id ? { ...item, endDate: val } : item
                      ),
                    }))
                  }
                  onCurrentChange={(checked) =>
                    onChange((prev) => ({
                      ...prev,
                      education: prev.education.map((item) =>
                        item.id === edu.id
                          ? { ...item, isCurrent: checked }
                          : item
                      ),
                    }))
                  }
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label
                      htmlFor={`edu-gpa-${edu.id}`}
                      className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                    >
                      IPK / GPA (Opsional)
                    </label>
                    <input
                      id={`edu-gpa-${edu.id}`}
                      type="text"
                      value={edu.gpa}
                      onChange={(e) => {
                        const val = e.target.value;
                        onChange((prev) => ({
                          ...prev,
                          education: prev.education.map((item) =>
                            item.id === edu.id ? { ...item, gpa: val } : item
                          ),
                        }));
                      }}
                      placeholder="Contoh: 3.88 / 4.00"
                      className={inputBaseClass}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor={`edu-coursework-${edu.id}`}
                      className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                    >
                      Mata Kuliah Relevan (Opsional)
                    </label>
                    <input
                      id={`edu-coursework-${edu.id}`}
                      type="text"
                      value={edu.relevantCoursework}
                      onChange={(e) => {
                        const val = e.target.value;
                        onChange((prev) => ({
                          ...prev,
                          education: prev.education.map((item) =>
                            item.id === edu.id
                              ? { ...item, relevantCoursework: val }
                              : item
                          ),
                        }));
                      }}
                      placeholder="Contoh: Struktur Data, Sistem Basis Data, Rekayasa Perangkat Lunak"
                      className={inputBaseClass}
                    />
                  </div>
                </div>
              </div>
            );
          })}

          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                education: [
                  ...prev.education,
                  {
                    id: createId("edu"),
                    institutionAndMajor: "",
                    startDate: "",
                    endDate: "",
                    isCurrent: false,
                    gpa: "",
                    relevantCoursework: "",
                  },
                ],
              }))
            }
            className={chipAddButtonClass}
          >
            <span>+ Tambah Pendidikan</span>
          </button>
        </div>
      </section>

      {/* 4. WORK EXPERIENCE (Wajib - Multi-entry Timeline & Dynamic Bullets) */}
      <section
        id="section-work"
        onFocusCapture={() => setActiveSection("section-work")}
        className={`bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-5 sm:p-6 transition-colors ${getSectionBorderClass(
          "section-work",
          {
            hasError: Boolean(errors.workExperience),
            isMandatoryComplete: isWorkComplete,
          }
        )}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-[var(--border-hairline)]">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
              4. Work Experience
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Pengalaman kerja, magang, atau paruh waktu. Minimal 1 pengalaman
              kerja wajib diisi.
            </p>
          </div>
          <span
            className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${
              showValidationErrors && errors.workExperience
                ? "bg-[var(--status-red-soft)] text-[var(--status-red)] border-[var(--status-red)]"
                : isWorkComplete
                ? "bg-[var(--status-green-soft)] text-[var(--status-green)] border-[var(--border-control)]"
                : "bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-control)]"
            }`}
          >
            {showValidationErrors && errors.workExperience
              ? "Wajib: Belum Lengkap"
              : isWorkComplete
              ? "Wajib: Lengkap"
              : "Wajib"}
          </span>
        </div>

        {showValidationErrors && errors.workExperience && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-lg bg-[var(--status-red-soft)] border border-[var(--status-red)] text-xs font-semibold text-[var(--status-red)]"
          >
            Peringatan: {errors.workExperience}
          </div>
        )}

        <div className="space-y-4">
          {data.workExperience.map((work, index) => {
            const itemError = showValidationErrors
              ? errors.workItems?.[work.id]
              : undefined;
            return (
              <div
                key={work.id}
                className="p-4 rounded-xl bg-[var(--bg-app)] border border-[var(--border-hairline)] space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    Pengalaman Kerja #{index + 1}
                  </h3>
                  {data.workExperience.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          workExperience: prev.workExperience.filter(
                            (item) => item.id !== work.id
                          ),
                        }))
                      }
                      aria-label={`Hapus Pengalaman Kerja #${index + 1}`}
                      className={deleteButtonClass}
                    >
                      Hapus Pengalaman
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor={`work-company-${work.id}`}
                      className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                    >
                      Nama Perusahaan / Instansi{" "}
                      <span className="text-[var(--status-red)]">*</span>
                    </label>
                    <input
                      id={`work-company-${work.id}`}
                      type="text"
                      value={work.company}
                      onChange={(e) => {
                        const val = e.target.value;
                        onChange((prev) => ({
                          ...prev,
                          workExperience: prev.workExperience.map((item) =>
                            item.id === work.id
                              ? { ...item, company: val }
                              : item
                          ),
                        }));
                      }}
                      placeholder="Contoh: PT Bank CIMB Niaga Tbk"
                      aria-required="true"
                      aria-invalid={Boolean(itemError?.company)}
                      className={`${inputBaseClass} ${
                        itemError?.company
                          ? "border-[var(--status-red)] bg-[var(--status-red-soft)]"
                          : ""
                      }`}
                    />
                    {itemError?.company && (
                      <p className="mt-1 text-xs font-semibold text-[var(--status-red)]">
                        {itemError.company}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={`work-role-${work.id}`}
                      className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                    >
                      Jabatan / Role (Dirender Miring){" "}
                      <span className="text-[var(--status-red)]">*</span>
                    </label>
                    <input
                      id={`work-role-${work.id}`}
                      type="text"
                      value={work.role}
                      onChange={(e) => {
                        const val = e.target.value;
                        onChange((prev) => ({
                          ...prev,
                          workExperience: prev.workExperience.map((item) =>
                            item.id === work.id ? { ...item, role: val } : item
                          ),
                        }));
                      }}
                      placeholder="Contoh: Operational & Data Analytics Intern"
                      aria-required="true"
                      aria-invalid={Boolean(itemError?.role)}
                      className={`${inputBaseClass} ${
                        itemError?.role
                          ? "border-[var(--status-red)] bg-[var(--status-red-soft)]"
                          : ""
                      }`}
                    />
                    {itemError?.role && (
                      <p className="mt-1 text-xs font-semibold text-[var(--status-red)]">
                        {itemError.role}
                      </p>
                    )}
                  </div>
                </div>

                <PeriodRangeFields
                  idPrefix={`work-${work.id}`}
                  startDate={work.startDate}
                  endDate={work.endDate}
                  isCurrent={work.isCurrent}
                  inputClass={inputBaseClass}
                  onStartChange={(val) =>
                    onChange((prev) => ({
                      ...prev,
                      workExperience: prev.workExperience.map((item) =>
                        item.id === work.id ? { ...item, startDate: val } : item
                      ),
                    }))
                  }
                  onEndChange={(val) =>
                    onChange((prev) => ({
                      ...prev,
                      workExperience: prev.workExperience.map((item) =>
                        item.id === work.id ? { ...item, endDate: val } : item
                      ),
                    }))
                  }
                  onCurrentChange={(checked) =>
                    onChange((prev) => ({
                      ...prev,
                      workExperience: prev.workExperience.map((item) =>
                        item.id === work.id
                          ? { ...item, isCurrent: checked }
                          : item
                      ),
                    }))
                  }
                />

                {/* Bullet Points */}
                <div className="space-y-2 pt-1">
                  <span className="block text-xs font-semibold text-[var(--text-primary)]">
                    Daftar Poin Jobdesk & Pencapaian
                  </span>
                  {work.bullets.map((bullet, bIndex) => (
                    <div key={bIndex} className="flex items-start gap-2">
                      <label
                        htmlFor={`work-bullet-${work.id}-${bIndex}`}
                        className="sr-only"
                      >
                        Poin Jobdesk #{bIndex + 1} untuk Pengalaman #{index + 1}
                      </label>
                      <span
                        className="mt-2.5 text-sm font-bold text-[var(--text-secondary)] select-none"
                        aria-hidden="true"
                      >
                        •
                      </span>
                      <input
                        id={`work-bullet-${work.id}-${bIndex}`}
                        type="text"
                        value={bullet}
                        onChange={(e) => {
                          const val = e.target.value;
                          onChange((prev) => ({
                            ...prev,
                            workExperience: prev.workExperience.map((item) =>
                              item.id === work.id
                                ? {
                                    ...item,
                                    bullets: item.bullets.map((b, i) =>
                                      i === bIndex ? val : b
                                    ),
                                  }
                                : item
                            ),
                          }));
                        }}
                        placeholder={`Poin jobdesk atau dampak terukur #${
                          bIndex + 1
                        }...`}
                        className={inputBaseClass}
                      />
                      {work.bullets.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            onChange((prev) => ({
                              ...prev,
                              workExperience: prev.workExperience.map((item) =>
                                item.id === work.id
                                  ? {
                                      ...item,
                                      bullets: item.bullets.filter(
                                        (_, i) => i !== bIndex
                                      ),
                                    }
                                  : item
                              ),
                            }))
                          }
                          aria-label={`Hapus poin jobdesk #${bIndex + 1}`}
                          className={deleteButtonClass}
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                  ))}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          workExperience: prev.workExperience.map((item) =>
                            item.id === work.id
                              ? { ...item, bullets: [...item.bullets, ""] }
                              : item
                          ),
                        }))
                      }
                      className={chipAddButtonClass}
                    >
                      <span>+ Tambah Poin Jobdesk</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                workExperience: [
                  ...prev.workExperience,
                  {
                    id: createId("work"),
                    company: "",
                    role: "",
                    startDate: "",
                    endDate: "",
                    isCurrent: false,
                    bullets: [""],
                  },
                ],
              }))
            }
            className={chipAddButtonClass}
          >
            <span>+ Tambah Pengalaman Kerja</span>
          </button>
        </div>
      </section>

      {/* 5. PROJECTS (Opsional) */}
      <section
        id="section-projects"
        onFocusCapture={() => setActiveSection("section-projects")}
        className={`bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-5 sm:p-6 transition-colors ${getSectionBorderClass(
          "section-projects"
        )}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-[var(--border-hairline)]">
          <label
            htmlFor="toggle-projects"
            className="inline-flex items-center gap-3 min-h-[44px]"
          >
            <input
              id="toggle-projects"
              type="checkbox"
              checked={data.config.projectsEnabled}
              onChange={(e) => toggleConfig("projectsEnabled", e.target.checked)}
              className="w-5 h-5 rounded accent-[#1A73E8] border border-[var(--border-control)]"
            />
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
                5. Projects
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Daftar proyek portofolio, akademik, atau inisiatif mandiri.
              </p>
            </div>
          </label>
          <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--status-amber-soft)] text-[var(--status-amber)] border border-[var(--border-control)]">
            Opsional
          </span>
        </div>

        {data.config.projectsEnabled ? (
          <div className="space-y-4">
            {data.projects.map((proj, index) => (
              <div
                key={proj.id}
                className="p-4 rounded-xl bg-[var(--bg-app)] border border-[var(--border-hairline)] space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    Proyek #{index + 1}
                  </h3>
                  {data.projects.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          projects: prev.projects.filter(
                            (item) => item.id !== proj.id
                          ),
                        }))
                      }
                      aria-label={`Hapus Proyek #${index + 1}`}
                      className={deleteButtonClass}
                    >
                      Hapus Proyek
                    </button>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`proj-name-${proj.id}`}
                    className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                  >
                    Nama Proyek
                  </label>
                  <input
                    id={`proj-name-${proj.id}`}
                    type="text"
                    value={proj.name}
                    onChange={(e) => {
                      const val = e.target.value;
                      onChange((prev) => ({
                        ...prev,
                        projects: prev.projects.map((item) =>
                          item.id === proj.id ? { ...item, name: val } : item
                        ),
                      }));
                    }}
                    placeholder="Contoh: Sistem Klasifikasi Keluhan Nasabah Berbasis NLP"
                    className={inputBaseClass}
                  />
                </div>

                <PeriodRangeFields
                  idPrefix={`proj-${proj.id}`}
                  startDate={proj.startDate}
                  endDate={proj.endDate}
                  isCurrent={proj.isCurrent}
                  inputClass={inputBaseClass}
                  onStartChange={(val) =>
                    onChange((prev) => ({
                      ...prev,
                      projects: prev.projects.map((item) =>
                        item.id === proj.id ? { ...item, startDate: val } : item
                      ),
                    }))
                  }
                  onEndChange={(val) =>
                    onChange((prev) => ({
                      ...prev,
                      projects: prev.projects.map((item) =>
                        item.id === proj.id ? { ...item, endDate: val } : item
                      ),
                    }))
                  }
                  onCurrentChange={(checked) =>
                    onChange((prev) => ({
                      ...prev,
                      projects: prev.projects.map((item) =>
                        item.id === proj.id
                          ? { ...item, isCurrent: checked }
                          : item
                      ),
                    }))
                  }
                />

                <div className="space-y-2 pt-1">
                  <span className="block text-xs font-semibold text-[var(--text-primary)]">
                    Deskripsi & Hasil Proyek
                  </span>
                  {proj.bullets.map((bullet, bIndex) => (
                    <div key={bIndex} className="flex items-start gap-2">
                      <label
                        htmlFor={`proj-bullet-${proj.id}-${bIndex}`}
                        className="sr-only"
                      >
                        Poin Proyek #{bIndex + 1} untuk Proyek #{index + 1}
                      </label>
                      <span
                        className="mt-2.5 text-sm font-bold text-[var(--text-secondary)] select-none"
                        aria-hidden="true"
                      >
                        •
                      </span>
                      <input
                        id={`proj-bullet-${proj.id}-${bIndex}`}
                        type="text"
                        value={bullet}
                        onChange={(e) => {
                          const val = e.target.value;
                          onChange((prev) => ({
                            ...prev,
                            projects: prev.projects.map((item) =>
                              item.id === proj.id
                                ? {
                                    ...item,
                                    bullets: item.bullets.map((b, i) =>
                                      i === bIndex ? val : b
                                    ),
                                  }
                                : item
                            ),
                          }));
                        }}
                        placeholder={`Deskripsi teknis atau hasil proyek #${
                          bIndex + 1
                        }...`}
                        className={inputBaseClass}
                      />
                      {proj.bullets.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            onChange((prev) => ({
                              ...prev,
                              projects: prev.projects.map((item) =>
                                item.id === proj.id
                                  ? {
                                      ...item,
                                      bullets: item.bullets.filter(
                                        (_, i) => i !== bIndex
                                      ),
                                    }
                                  : item
                              ),
                            }))
                          }
                          aria-label={`Hapus poin proyek #${bIndex + 1}`}
                          className={deleteButtonClass}
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                  ))}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          projects: prev.projects.map((item) =>
                            item.id === proj.id
                              ? { ...item, bullets: [...item.bullets, ""] }
                              : item
                          ),
                        }))
                      }
                      className={chipAddButtonClass}
                    >
                      <span>+ Tambah Poin Proyek</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                onChange((prev) => ({
                  ...prev,
                  projects: [
                    ...prev.projects,
                    {
                      id: createId("proj"),
                      name: "",
                      startDate: "",
                      endDate: "",
                      isCurrent: false,
                      bullets: [""],
                    },
                  ],
                }))
              }
              className={chipAddButtonClass}
            >
              <span>+ Tambah Proyek</span>
            </button>
          </div>
        ) : (
          <p className="text-xs text-[var(--text-secondary)] italic">
            Bagian Projects dinonaktifkan. Centang kotak di atas untuk
            menambahkan daftar proyek ke CV Anda.
          </p>
        )}
      </section>

      {/* 6. ORGANIZATION EXPERIENCE (Opsional + Merge Toggle) */}
      <section
        id="section-organization"
        onFocusCapture={() => setActiveSection("section-organization")}
        className={`bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-5 sm:p-6 transition-colors ${getSectionBorderClass(
          "section-organization"
        )}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-[var(--border-hairline)]">
          <label
            htmlFor="toggle-organization"
            className="inline-flex items-center gap-3 min-h-[44px]"
          >
            <input
              id="toggle-organization"
              type="checkbox"
              checked={data.config.organizationEnabled}
              onChange={(e) =>
                toggleConfig("organizationEnabled", e.target.checked)
              }
              className="w-5 h-5 rounded accent-[#1A73E8] border border-[var(--border-control)]"
            />
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
                6. Organization Experience
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Pengalaman organisasi kemahasiswaan, komunitas, atau kepanitiaan.
              </p>
            </div>
          </label>
          <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--status-amber-soft)] text-[var(--status-amber)] border border-[var(--border-control)]">
            Opsional
          </span>
        </div>

        {data.config.organizationEnabled ? (
          <div className="space-y-4">
            {/* Merge into Work Experience Toggle Banner */}
            <div className="p-3.5 rounded-lg bg-[var(--accent-blue-soft)] border border-[var(--border-control)]">
              <label
                htmlFor="toggle-merge-org"
                className="flex items-start sm:items-center gap-3 min-h-[36px]"
              >
                <input
                  id="toggle-merge-org"
                  type="checkbox"
                  checked={data.config.mergeOrganizationIntoWork}
                  onChange={(e) =>
                    toggleConfig("mergeOrganizationIntoWork", e.target.checked)
                  }
                  className="w-5 h-5 mt-0.5 sm:mt-0 rounded accent-[#1A73E8] border border-[var(--border-control)]"
                />
                <div className="text-xs text-[var(--accent-blue-text)]">
                  <span className="font-bold block">
                    Gabungkan ke dalam Work Experience
                  </span>
                  <span>
                    Jika dicentang, judul bagian ORGANIZATION EXPERIENCE
                    disembunyikan dan seluruh entrinya otomatis digabung di
                    bawah bagian WORK EXPERIENCE.
                  </span>
                </div>
              </label>
            </div>

            {data.organizationExperience.map((org, index) => (
              <div
                key={org.id}
                className="p-4 rounded-xl bg-[var(--bg-app)] border border-[var(--border-hairline)] space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    Organisasi #{index + 1}
                  </h3>
                  {data.organizationExperience.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          organizationExperience:
                            prev.organizationExperience.filter(
                              (item) => item.id !== org.id
                            ),
                        }))
                      }
                      aria-label={`Hapus Organisasi #${index + 1}`}
                      className={deleteButtonClass}
                    >
                      Hapus Organisasi
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor={`org-name-${org.id}`}
                      className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                    >
                      Nama Organisasi / Komunitas
                    </label>
                    <input
                      id={`org-name-${org.id}`}
                      type="text"
                      value={org.organization}
                      onChange={(e) => {
                        const val = e.target.value;
                        onChange((prev) => ({
                          ...prev,
                          organizationExperience:
                            prev.organizationExperience.map((item) =>
                              item.id === org.id
                                ? { ...item, organization: val }
                                : item
                            ),
                        }));
                      }}
                      placeholder="Contoh: Google Developer Groups on Campus (GDGoC) Binus"
                      className={inputBaseClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`org-role-${org.id}`}
                      className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                    >
                      Jabatan / Posisi (Dirender Miring)
                    </label>
                    <input
                      id={`org-role-${org.id}`}
                      type="text"
                      value={org.role}
                      onChange={(e) => {
                        const val = e.target.value;
                        onChange((prev) => ({
                          ...prev,
                          organizationExperience:
                            prev.organizationExperience.map((item) =>
                              item.id === org.id ? { ...item, role: val } : item
                            ),
                        }));
                      }}
                      placeholder="Contoh: Core Team - Data & Machine Learning Track"
                      className={inputBaseClass}
                    />
                  </div>
                </div>

                <PeriodRangeFields
                  idPrefix={`org-${org.id}`}
                  startDate={org.startDate}
                  endDate={org.endDate}
                  isCurrent={org.isCurrent}
                  inputClass={inputBaseClass}
                  onStartChange={(val) =>
                    onChange((prev) => ({
                      ...prev,
                      organizationExperience: prev.organizationExperience.map(
                        (item) =>
                          item.id === org.id
                            ? { ...item, startDate: val }
                            : item
                      ),
                    }))
                  }
                  onEndChange={(val) =>
                    onChange((prev) => ({
                      ...prev,
                      organizationExperience: prev.organizationExperience.map(
                        (item) =>
                          item.id === org.id ? { ...item, endDate: val } : item
                      ),
                    }))
                  }
                  onCurrentChange={(checked) =>
                    onChange((prev) => ({
                      ...prev,
                      organizationExperience: prev.organizationExperience.map(
                        (item) =>
                          item.id === org.id
                            ? { ...item, isCurrent: checked }
                            : item
                      ),
                    }))
                  }
                />

                <div className="space-y-2 pt-1">
                  <span className="block text-xs font-semibold text-[var(--text-primary)]">
                    Poin Kontribusi & Kegiatan
                  </span>
                  {org.bullets.map((bullet, bIndex) => (
                    <div key={bIndex} className="flex items-start gap-2">
                      <label
                        htmlFor={`org-bullet-${org.id}-${bIndex}`}
                        className="sr-only"
                      >
                        Poin Organisasi #{bIndex + 1} untuk Organisasi #
                        {index + 1}
                      </label>
                      <span
                        className="mt-2.5 text-sm font-bold text-[var(--text-secondary)] select-none"
                        aria-hidden="true"
                      >
                        •
                      </span>
                      <input
                        id={`org-bullet-${org.id}-${bIndex}`}
                        type="text"
                        value={bullet}
                        onChange={(e) => {
                          const val = e.target.value;
                          onChange((prev) => ({
                            ...prev,
                            organizationExperience:
                              prev.organizationExperience.map((item) =>
                                item.id === org.id
                                  ? {
                                      ...item,
                                      bullets: item.bullets.map((b, i) =>
                                        i === bIndex ? val : b
                                      ),
                                    }
                                  : item
                              ),
                          }));
                        }}
                        placeholder={`Poin kontribusi organisasi #${
                          bIndex + 1
                        }...`}
                        className={inputBaseClass}
                      />
                      {org.bullets.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            onChange((prev) => ({
                              ...prev,
                              organizationExperience:
                                prev.organizationExperience.map((item) =>
                                  item.id === org.id
                                    ? {
                                        ...item,
                                        bullets: item.bullets.filter(
                                          (_, i) => i !== bIndex
                                        ),
                                      }
                                    : item
                                ),
                            }))
                          }
                          aria-label={`Hapus poin organisasi #${bIndex + 1}`}
                          className={deleteButtonClass}
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                  ))}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          organizationExperience:
                            prev.organizationExperience.map((item) =>
                              item.id === org.id
                                ? { ...item, bullets: [...item.bullets, ""] }
                                : item
                            ),
                        }))
                      }
                      className={chipAddButtonClass}
                    >
                      <span>+ Tambah Poin Organisasi</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                onChange((prev) => ({
                  ...prev,
                  organizationExperience: [
                    ...prev.organizationExperience,
                    {
                      id: createId("org"),
                      organization: "",
                      role: "",
                      startDate: "",
                      endDate: "",
                      isCurrent: false,
                      bullets: [""],
                    },
                  ],
                }))
              }
              className={chipAddButtonClass}
            >
              <span>+ Tambah Pengalaman Organisasi</span>
            </button>
          </div>
        ) : (
          <p className="text-xs text-[var(--text-secondary)] italic">
            Bagian Organization Experience dinonaktifkan. Centang kotak di atas
            untuk menyertakan riwayat organisasi.
          </p>
        )}
      </section>

      {/* 7. COMPETITION EXPERIENCE (Opsional - Compact Two-Column Ledger Layout) */}
      <section
        id="section-competition"
        onFocusCapture={() => setActiveSection("section-competition")}
        className={`bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-5 sm:p-6 transition-colors ${getSectionBorderClass(
          "section-competition"
        )}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-[var(--border-hairline)]">
          <label
            htmlFor="toggle-competition"
            className="inline-flex items-center gap-3 min-h-[44px]"
          >
            <input
              id="toggle-competition"
              type="checkbox"
              checked={data.config.competitionEnabled}
              onChange={(e) =>
                toggleConfig("competitionEnabled", e.target.checked)
              }
              className="w-5 h-5 rounded accent-[#1A73E8] border border-[var(--border-control)]"
            />
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
                7. Competition Experience
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Format baris ringkas: Pencapaian & Nama Kompetisi di kiri, Tahun
                di kanan.
              </p>
            </div>
          </label>
          <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--status-amber-soft)] text-[var(--status-amber)] border border-[var(--border-control)]">
            Opsional
          </span>
        </div>

        {data.config.competitionEnabled ? (
          <div className="space-y-3">
            {data.competitionExperience.map((comp, index) => (
              <div
                key={comp.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end p-3 rounded-lg bg-[var(--bg-app)] border border-[var(--border-hairline)]"
              >
                <div className="sm:col-span-7">
                  <label
                    htmlFor={`comp-name-${comp.id}`}
                    className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                  >
                    Pencapaian & Nama Kompetisi #{index + 1}
                  </label>
                  <input
                    id={`comp-name-${comp.id}`}
                    type="text"
                    value={comp.achievementAndName}
                    onChange={(e) => {
                      const val = e.target.value;
                      onChange((prev) => ({
                        ...prev,
                        competitionExperience: prev.competitionExperience.map(
                          (item) =>
                            item.id === comp.id
                              ? { ...item, achievementAndName: val }
                              : item
                        ),
                      }));
                    }}
                    placeholder="Contoh: Finalis 10 Besar Nasional - Gemastik Analitik Data"
                    className={inputBaseClass}
                  />
                </div>

                <div className="sm:col-span-3">
                  <label
                    htmlFor={`comp-year-${comp.id}`}
                    className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                  >
                    Tahun (Rata Kanan)
                  </label>
                  <input
                    id={`comp-year-${comp.id}`}
                    type="text"
                    value={comp.year}
                    onChange={(e) => {
                      const val = e.target.value;
                      onChange((prev) => ({
                        ...prev,
                        competitionExperience: prev.competitionExperience.map(
                          (item) =>
                            item.id === comp.id ? { ...item, year: val } : item
                        ),
                      }));
                    }}
                    placeholder="Contoh: 2025"
                    className={inputBaseClass}
                  />
                </div>

                <div className="sm:col-span-2 flex justify-end">
                  {data.competitionExperience.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          competitionExperience:
                            prev.competitionExperience.filter(
                              (item) => item.id !== comp.id
                            ),
                        }))
                      }
                      aria-label={`Hapus Kompetisi #${index + 1}`}
                      className={`${deleteButtonClass} w-full`}
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                onChange((prev) => ({
                  ...prev,
                  competitionExperience: [
                    ...prev.competitionExperience,
                    {
                      id: createId("comp"),
                      achievementAndName: "",
                      year: "",
                    },
                  ],
                }))
              }
              className={chipAddButtonClass}
            >
              <span>+ Tambah Kompetisi</span>
            </button>
          </div>
        ) : (
          <p className="text-xs text-[var(--text-secondary)] italic">
            Bagian Competition Experience dinonaktifkan. Centang kotak di atas
            untuk menampilkan daftar prestasi lomba.
          </p>
        )}
      </section>

      {/* 8. CERTIFICATION (Opsional - Compact Two-Column Ledger Layout) */}
      <section
        id="section-certification"
        onFocusCapture={() => setActiveSection("section-certification")}
        className={`bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-5 sm:p-6 transition-colors ${getSectionBorderClass(
          "section-certification"
        )}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-[var(--border-hairline)]">
          <label
            htmlFor="toggle-certification"
            className="inline-flex items-center gap-3 min-h-[44px]"
          >
            <input
              id="toggle-certification"
              type="checkbox"
              checked={data.config.certificationEnabled}
              onChange={(e) =>
                toggleConfig("certificationEnabled", e.target.checked)
              }
              className="w-5 h-5 rounded accent-[#1A73E8] border border-[var(--border-control)]"
            />
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
                8. Certification
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Format baris ringkas: Penerbit & Nama Sertifikat di kiri,
                Bulan/Tahun di kanan.
              </p>
            </div>
          </label>
          <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--status-amber-soft)] text-[var(--status-amber)] border border-[var(--border-control)]">
            Opsional
          </span>
        </div>

        {data.config.certificationEnabled ? (
          <div className="space-y-3">
            {data.certifications.map((cert, index) => (
              <div
                key={cert.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end p-3 rounded-lg bg-[var(--bg-app)] border border-[var(--border-hairline)]"
              >
                <div className="sm:col-span-3">
                  <label
                    htmlFor={`cert-issuer-${cert.id}`}
                    className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                  >
                    Penerbit #{index + 1}
                  </label>
                  <input
                    id={`cert-issuer-${cert.id}`}
                    type="text"
                    value={cert.issuer}
                    onChange={(e) => {
                      const val = e.target.value;
                      onChange((prev) => ({
                        ...prev,
                        certifications: prev.certifications.map((item) =>
                          item.id === cert.id ? { ...item, issuer: val } : item
                        ),
                      }));
                    }}
                    placeholder="Contoh: Google Cloud"
                    className={inputBaseClass}
                  />
                </div>

                <div className="sm:col-span-4">
                  <label
                    htmlFor={`cert-name-${cert.id}`}
                    className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                  >
                    Nama Sertifikat #{index + 1}
                  </label>
                  <input
                    id={`cert-name-${cert.id}`}
                    type="text"
                    value={cert.name}
                    onChange={(e) => {
                      const val = e.target.value;
                      onChange((prev) => ({
                        ...prev,
                        certifications: prev.certifications.map((item) =>
                          item.id === cert.id ? { ...item, name: val } : item
                        ),
                      }));
                    }}
                    placeholder="Contoh: Associate Cloud Engineer"
                    className={inputBaseClass}
                  />
                </div>

                <div className="sm:col-span-3">
                  <label
                    htmlFor={`cert-date-${cert.id}`}
                    className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                  >
                    Bulan / Tahun
                  </label>
                  <input
                    id={`cert-date-${cert.id}`}
                    type="text"
                    value={cert.date}
                    onChange={(e) => {
                      const val = e.target.value;
                      onChange((prev) => ({
                        ...prev,
                        certifications: prev.certifications.map((item) =>
                          item.id === cert.id ? { ...item, date: val } : item
                        ),
                      }));
                    }}
                    placeholder="Contoh: Nov 2025"
                    className={inputBaseClass}
                  />
                </div>

                <div className="sm:col-span-2 flex justify-end">
                  {data.certifications.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          certifications: prev.certifications.filter(
                            (item) => item.id !== cert.id
                          ),
                        }))
                      }
                      aria-label={`Hapus Sertifikat #${index + 1}`}
                      className={`${deleteButtonClass} w-full`}
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                onChange((prev) => ({
                  ...prev,
                  certifications: [
                    ...prev.certifications,
                    {
                      id: createId("cert"),
                      issuer: "",
                      name: "",
                      date: "",
                    },
                  ],
                }))
              }
              className={chipAddButtonClass}
            >
              <span>+ Tambah Sertifikasi</span>
            </button>
          </div>
        ) : (
          <p className="text-xs text-[var(--text-secondary)] italic">
            Bagian Certification dinonaktifkan. Centang kotak di atas untuk
            menambahkan daftar sertifikasi resmi.
          </p>
        )}
      </section>

      {/* 9. SKILLS (Opsional - Grouped Tech Stack Matrix) */}
      <section
        id="section-skills"
        onFocusCapture={() => setActiveSection("section-skills")}
        className={`bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-5 sm:p-6 transition-colors ${getSectionBorderClass(
          "section-skills"
        )}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-[var(--border-hairline)]">
          <label
            htmlFor="toggle-skills"
            className="inline-flex items-center gap-3 min-h-[44px]"
          >
            <input
              id="toggle-skills"
              type="checkbox"
              checked={data.config.skillsEnabled}
              onChange={(e) => toggleConfig("skillsEnabled", e.target.checked)}
              className="w-5 h-5 rounded accent-[#1A73E8] border border-[var(--border-control)]"
            />
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
                9. Skills (Grouped Tech Stack)
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Dirender dalam format: <strong>Nama Kategori:</strong> Skill 1,
                Skill 2, Skill 3
              </p>
            </div>
          </label>
          <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--status-amber-soft)] text-[var(--status-amber)] border border-[var(--border-control)]">
            Opsional
          </span>
        </div>

        {data.config.skillsEnabled ? (
          <div className="space-y-3">
            {data.skills.map((skill, index) => (
              <div
                key={skill.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end p-3.5 rounded-lg bg-[var(--bg-app)] border border-[var(--border-hairline)]"
              >
                <div className="sm:col-span-4">
                  <label
                    htmlFor={`skill-cat-${skill.id}`}
                    className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                  >
                    Nama Kategori #{index + 1}
                  </label>
                  <input
                    id={`skill-cat-${skill.id}`}
                    type="text"
                    value={skill.category}
                    onChange={(e) => {
                      const val = e.target.value;
                      onChange((prev) => ({
                        ...prev,
                        skills: prev.skills.map((item) =>
                          item.id === skill.id
                            ? { ...item, category: val }
                            : item
                        ),
                      }));
                    }}
                    placeholder="Contoh: Data Analysis"
                    className={inputBaseClass}
                  />
                </div>

                <div className="sm:col-span-6">
                  <label
                    htmlFor={`skill-list-${skill.id}`}
                    className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                  >
                    Daftar Skill (Pisahkan dengan koma)
                  </label>
                  <input
                    id={`skill-list-${skill.id}`}
                    type="text"
                    value={skill.skills}
                    onChange={(e) => {
                      const val = e.target.value;
                      onChange((prev) => ({
                        ...prev,
                        skills: prev.skills.map((item) =>
                          item.id === skill.id ? { ...item, skills: val } : item
                        ),
                      }));
                    }}
                    placeholder="Contoh: SQL, Microsoft Excel, Power BI, Python"
                    className={inputBaseClass}
                  />
                </div>

                <div className="sm:col-span-2 flex justify-end">
                  {data.skills.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          skills: prev.skills.filter(
                            (item) => item.id !== skill.id
                          ),
                        }))
                      }
                      aria-label={`Hapus Kategori Skill #${index + 1}`}
                      className={`${deleteButtonClass} w-full`}
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                onChange((prev) => ({
                  ...prev,
                  skills: [
                    ...prev.skills,
                    {
                      id: createId("skill"),
                      category: "",
                      skills: "",
                    },
                  ],
                }))
              }
              className={chipAddButtonClass}
            >
              <span>+ Tambah Kategori Skill</span>
            </button>
          </div>
        ) : (
          <p className="text-xs text-[var(--text-secondary)] italic">
            Bagian Skills dinonaktifkan. Centang kotak di atas untuk
            menampilkan pengelompokan keahlian teknis maupun non-teknis.
          </p>
        )}
      </section>
    </div>
  );
};
