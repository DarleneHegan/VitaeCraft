"use client";

import React, { useRef, useState } from "react";
import {
  CVData,
  OptionalSectionsConfig,
  ValidationErrors,
} from "@/types/cv";
import { Language, TRANSLATIONS, Translations } from "@/lib/i18n";
import { toggleBoldMarkup } from "@/lib/textFormat";

interface CVEditorProps {
  data: CVData;
  lang: Language;
  onChange: React.Dispatch<React.SetStateAction<CVData>>;
  errors: ValidationErrors;
  showValidationErrors: boolean;
  fullNameInputRef: React.RefObject<HTMLInputElement>;
}

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const TrashIcon: React.FC = () => (
  <svg
    width="16"
    height="16"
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
);

const PlusIcon: React.FC = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const SectionIcon: React.FC<{ id: string }> = ({ id }) => {
  switch (id) {
    case "section-headline":
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      );
    case "section-summary":
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      );
    case "section-education":
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
          <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
      );
    case "section-work":
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect width="20" height="14" x="2" y="7" rx="2" ry="2" />
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
      );
    case "section-projects":
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      );
    case "section-organization":
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "section-competition":
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
          <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
          <path d="M4 22h16" />
          <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
          <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
          <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
        </svg>
      );
    case "section-certification":
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="8" r="6" />
          <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
        </svg>
      );
    default:
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
      );
  }
};

interface PeriodRangeFieldsProps {
  idPrefix: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  onStartChange: (val: string) => void;
  onEndChange: (val: string) => void;
  onCurrentChange: (checked: boolean) => void;
  inputClass: string;
  labels: Translations["editor"]["period"];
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
  labels,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
      <div className="sm:col-span-4">
        <label
          htmlFor={`${idPrefix}-start`}
          className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1"
        >
          {labels.startLabel}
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
          className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1"
        >
          {labels.endLabel}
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
          className="flex items-center gap-2.5 min-h-[40px] px-3 py-1.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-control)] text-[13px] font-semibold text-[var(--text-primary)]"
        >
          <input
            id={`${idPrefix}-current`}
            type="checkbox"
            checked={isCurrent}
            onChange={(e) => onCurrentChange(e.target.checked)}
            className="w-4 h-4 rounded accent-[var(--accent-blue)] border border-[var(--border-control)]"
          />
          <span>{labels.currentLabel}</span>
        </label>
      </div>
    </div>
  );
};

function applyBoldToElement(
  el: HTMLInputElement | HTMLTextAreaElement | null,
  currentValue: string,
  onUpdate: (nextValue: string) => void
) {
  const start = el?.selectionStart ?? currentValue.length;
  const end = el?.selectionEnd ?? currentValue.length;
  const { nextValue, nextStart, nextEnd } = toggleBoldMarkup(
    currentValue,
    start,
    end
  );
  onUpdate(nextValue);
  if (el) {
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(nextStart, nextEnd);
    });
  }
}

interface BulletInputRowProps {
  id: string;
  value: string;
  ariaLabel: string;
  placeholder: string;
  inputClass: string;
  deleteButtonClass: string;
  canDelete: boolean;
  deleteAriaLabel: string;
  deleteTitle: string;
  boldTitle: string;
  boldAriaLabel: string;
  onChangeValue: (val: string) => void;
  onDelete: () => void;
}

const BulletInputRow: React.FC<BulletInputRowProps> = ({
  id,
  value,
  ariaLabel,
  placeholder,
  inputClass,
  deleteButtonClass,
  canDelete,
  deleteAriaLabel,
  deleteTitle,
  boldTitle,
  boldAriaLabel,
  onChangeValue,
  onDelete,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex items-start gap-2">
      <label htmlFor={id} className="sr-only">
        {ariaLabel}
      </label>
      <span
        className="mt-2.5 text-[13px] font-bold text-[var(--text-secondary)] select-none"
        aria-hidden="true"
      >
        •
      </span>
      <input
        ref={inputRef}
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChangeValue(e.target.value)}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
            e.preventDefault();
            applyBoldToElement(inputRef.current, value, onChangeValue);
          }
        }}
        placeholder={placeholder}
        className={inputClass}
      />
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => applyBoldToElement(inputRef.current, value, onChangeValue)}
        aria-label={boldAriaLabel}
        title={boldTitle}
        className="inline-flex items-center justify-center w-9 h-9 rounded-full text-[13px] font-extrabold text-[var(--text-primary)] bg-[var(--bg-input)] hover:bg-[var(--bg-subtle)] active:opacity-80 border border-[var(--border-control)] transition-colors shrink-0"
      >
        B
      </button>
      {canDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label={deleteAriaLabel}
          className={deleteButtonClass}
          title={deleteTitle}
        >
          <TrashIcon />
        </button>
      )}
    </div>
  );
};

export const CVEditor: React.FC<CVEditorProps> = ({
  data,
  lang,
  onChange,
  errors,
  showValidationErrors,
  fullNameInputRef,
}) => {
  const [activeSection, setActiveSection] = useState<string>("section-headline");
  const summaryRef = useRef<HTMLTextAreaElement>(null);
  const t = TRANSLATIONS[lang].editor;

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

  // Clean Calescence widget card border & active state highlight
  const getSectionBorderClass = (
    sectionId: string,
    options?: { hasError?: boolean; isMandatoryComplete?: boolean }
  ): string => {
    if (showValidationErrors && options?.hasError) {
      return "border-[var(--status-red)] ring-2 ring-[var(--status-red)]/20";
    }
    if (activeSection === sectionId) {
      return "border-[var(--accent-blue)] ring-2 ring-[var(--accent-blue)]/20";
    }
    return "border-[var(--border-hairline)]";
  };

  const isHeadlineComplete =
    Boolean(data.headline.fullName.trim()) &&
    Boolean(data.headline.phone.trim()) &&
    Boolean(data.headline.email.trim());
  const hasHeadlineError = Boolean(
    errors.fullName || errors.phone || errors.email
  );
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
    "w-full min-h-[40px] px-3.5 py-2 rounded-xl bg-[var(--bg-input)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/75 border border-[var(--border-control)] focus:border-[var(--accent-blue)] focus:ring-2 focus:ring-[var(--accent-blue)]/20 text-sm font-medium transition-colors";

  const chipAddButtonClass =
    "inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full bg-[#12151C] text-[var(--accent-lime)] hover:bg-[#232834] active:opacity-90 text-[13px] font-bold shadow-xs transition-colors";

  const deleteButtonClass =
    "inline-flex items-center justify-center w-9 h-9 rounded-full text-[var(--status-red)] bg-[var(--bg-input)] hover:bg-[var(--status-red-soft)] active:opacity-80 border border-[var(--border-control)] transition-colors shrink-0";

  return (
    <div className="space-y-4">
      {/* 1. HEADLINE & KONTAK (Wajib - 2-Column Metadata Grid) */}
      <section
        id="section-headline"
        onFocusCapture={() => setActiveSection("section-headline")}
        className={`bg-[var(--bg-surface)] border rounded-[22px] p-4 sm:p-5 shadow-[0_6px_20px_rgba(17,19,23,0.04)] transition-all ${getSectionBorderClass(
          "section-headline",
          {
            hasError: hasHeadlineError,
            isMandatoryComplete: isHeadlineComplete,
          }
        )}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3.5 border-b border-[var(--border-hairline)]">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-full bg-[#12151C] text-[var(--accent-lime)] inline-flex items-center justify-center shrink-0 mt-0.5">
              <SectionIcon id="section-headline" />
            </span>
            <div>
              <h2 className="font-display text-base sm:text-[17px] font-bold text-[var(--text-primary)]">
                {t.headline.title}
              </h2>
              <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
                {t.headline.desc}
              </p>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-[13px] font-semibold ${
              showValidationErrors && hasHeadlineError
                ? "bg-[var(--status-red-soft)] text-[var(--status-red)] border-[var(--status-red)]"
                : isHeadlineComplete
                ? "bg-[var(--accent-lime)] text-[#111317]"
                : "bg-[var(--accent-blue-soft)] text-[var(--accent-blue-text)]"
            }`}
          >
            {showValidationErrors && hasHeadlineError
              ? t.badges.requiredIncomplete
              : isHeadlineComplete
              ? t.badges.requiredComplete
              : t.badges.required}
          </span>
        </div>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="input-fullName"
              className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1.5"
            >
              {t.headline.fullNameLabel}{" "}
              <span className="text-[var(--status-red)]">*</span>
            </label>
            <input
              ref={fullNameInputRef}
              id="input-fullName"
              type="text"
              value={data.headline.fullName}
              onChange={(e) => updateHeadline("fullName", e.target.value)}
              placeholder={t.headline.fullNamePlaceholder}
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
                className="mt-1.5 text-[13px] font-semibold text-[var(--status-red)]"
              >
                {t.warningPrefix} {errors.fullName}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="input-phone"
                className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1.5"
              >
                {t.headline.phoneLabel}{" "}
                <span className="text-[var(--status-red)]">*</span>
              </label>
              <input
                id="input-phone"
                type="tel"
                value={data.headline.phone}
                onChange={(e) => updateHeadline("phone", e.target.value)}
                placeholder={t.headline.phonePlaceholder}
                aria-required="true"
                aria-invalid={Boolean(showValidationErrors && errors.phone)}
                aria-describedby={
                  showValidationErrors && errors.phone ? "err-phone" : undefined
                }
                className={`${inputBaseClass} ${
                  showValidationErrors && errors.phone
                    ? "border-[var(--status-red)] bg-[var(--status-red-soft)]"
                    : ""
                }`}
              />
              {showValidationErrors && errors.phone && (
                <p
                  id="err-phone"
                  role="alert"
                  className="mt-1.5 text-[13px] font-semibold text-[var(--status-red)]"
                >
                  {t.warningPrefix} {errors.phone}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="input-email"
                className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1.5"
              >
                {t.headline.emailLabel}{" "}
                <span className="text-[var(--status-red)]">*</span>
              </label>
              <input
                id="input-email"
                type="email"
                value={data.headline.email}
                onChange={(e) => updateHeadline("email", e.target.value)}
                placeholder={t.headline.emailPlaceholder}
                aria-required="true"
                aria-invalid={Boolean(showValidationErrors && errors.email)}
                aria-describedby={
                  showValidationErrors && errors.email ? "err-email" : undefined
                }
                className={`${inputBaseClass} ${
                  showValidationErrors && errors.email
                    ? "border-[var(--status-red)] bg-[var(--status-red-soft)]"
                    : ""
                }`}
              />
              {showValidationErrors && errors.email && (
                <p
                  id="err-email"
                  role="alert"
                  className="mt-1.5 text-[13px] font-semibold text-[var(--status-red)]"
                >
                  {t.warningPrefix} {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="input-linkedin"
                className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1.5"
              >
                {t.headline.linkedinLabel}
              </label>
              <input
                id="input-linkedin"
                type="text"
                value={data.headline.linkedin}
                onChange={(e) => updateHeadline("linkedin", e.target.value)}
                placeholder={t.headline.linkedinPlaceholder}
                className={inputBaseClass}
              />
            </div>

            <div>
              <label
                htmlFor="input-portfolio"
                className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1.5"
              >
                {t.headline.portfolioLabel}
              </label>
              <input
                id="input-portfolio"
                type="text"
                value={data.headline.portfolio}
                onChange={(e) => updateHeadline("portfolio", e.target.value)}
                placeholder={t.headline.portfolioPlaceholder}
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
        className={`bg-[var(--bg-surface)] border rounded-[22px] p-4 sm:p-5 shadow-[0_6px_20px_rgba(17,19,23,0.04)] transition-all ${getSectionBorderClass(
          "section-summary",
          {
            hasError: Boolean(errors.summary),
            isMandatoryComplete: isSummaryComplete,
          }
        )}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3.5 border-b border-[var(--border-hairline)]">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-full bg-[#12151C] text-[var(--accent-lime)] inline-flex items-center justify-center shrink-0 mt-0.5">
              <SectionIcon id="section-summary" />
            </span>
            <div>
              <h2 className="font-display text-base sm:text-[17px] font-bold text-[var(--text-primary)]">
                {t.summary.title}
              </h2>
              <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
                {t.summary.desc}
              </p>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-[13px] font-semibold ${
              showValidationErrors && errors.summary
                ? "bg-[var(--status-red-soft)] text-[var(--status-red)] border-[var(--status-red)]"
                : isSummaryComplete
                ? "bg-[var(--accent-lime)] text-[#111317]"
                : "bg-[var(--accent-blue-soft)] text-[var(--accent-blue-text)]"
            }`}
          >
            {showValidationErrors && errors.summary
              ? t.badges.requiredIncomplete
              : isSummaryComplete
              ? t.badges.requiredComplete
              : t.badges.required}
          </span>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor="input-summary"
              className="block text-[13px] font-semibold text-[var(--text-primary)]"
            >
              {t.summary.label}{" "}
              <span className="text-[var(--status-red)]">*</span>
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  applyBoldToElement(summaryRef.current, data.summary, (next) =>
                    onChange((prev) => ({ ...prev, summary: next }))
                  )
                }
                aria-label={t.formatting.boldAria}
                title={t.formatting.boldTitle}
                className="inline-flex items-center justify-center h-7 px-2.5 rounded-full text-[13px] font-extrabold text-[var(--text-primary)] bg-[var(--bg-input)] hover:bg-[var(--bg-subtle)] active:opacity-80 border border-[var(--border-control)] transition-colors"
              >
                B
              </button>
              <span className="text-[13px] text-[var(--text-secondary)]">
                {t.summary.wordCount(summaryWordCount)}
              </span>
            </div>
          </div>
          <textarea
            ref={summaryRef}
            id="input-summary"
            rows={4}
            value={data.summary}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, summary: e.target.value }))
            }
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
                e.preventDefault();
                applyBoldToElement(summaryRef.current, data.summary, (next) =>
                  onChange((prev) => ({ ...prev, summary: next }))
                );
              }
            }}
            placeholder={t.summary.placeholder}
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
          <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
            {t.formatting.boldHint}
          </p>
          {showValidationErrors && errors.summary && (
            <p
              id="err-summary"
              role="alert"
              className="mt-1.5 text-[13px] font-semibold text-[var(--status-red)]"
            >
              {t.warningPrefix} {errors.summary}
            </p>
          )}
        </div>
      </section>

      {/* 3. EDUCATION (Wajib - Academic Timeline Blocks) */}
      <section
        id="section-education"
        onFocusCapture={() => setActiveSection("section-education")}
        className={`bg-[var(--bg-surface)] border rounded-[22px] p-4 sm:p-5 shadow-[0_6px_20px_rgba(17,19,23,0.04)] transition-all ${getSectionBorderClass(
          "section-education",
          {
            hasError: Boolean(errors.education),
            isMandatoryComplete: isEducationComplete,
          }
        )}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3.5 border-b border-[var(--border-hairline)]">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-full bg-[#12151C] text-[var(--accent-lime)] inline-flex items-center justify-center shrink-0 mt-0.5">
              <SectionIcon id="section-education" />
            </span>
            <div>
              <h2 className="font-display text-base sm:text-[17px] font-bold text-[var(--text-primary)]">
                {t.education.title}
              </h2>
              <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
                {t.education.desc}
              </p>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-[13px] font-semibold ${
              showValidationErrors && errors.education
                ? "bg-[var(--status-red-soft)] text-[var(--status-red)] border-[var(--status-red)]"
                : isEducationComplete
                ? "bg-[var(--accent-lime)] text-[#111317]"
                : "bg-[var(--accent-blue-soft)] text-[var(--accent-blue-text)]"
            }`}
          >
            {showValidationErrors && errors.education
              ? t.badges.requiredIncomplete
              : isEducationComplete
              ? t.badges.requiredComplete
              : t.badges.required}
          </span>
        </div>

        {showValidationErrors && errors.education && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-lg bg-[var(--status-red-soft)] border border-[var(--status-red)] text-[13px] font-semibold text-[var(--status-red)]"
          >
            {t.warningPrefix} {errors.education}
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
                className="p-5 rounded-[22px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[13px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    {t.education.itemTitle(index + 1)}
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
                      aria-label={t.education.deleteAria(index + 1)}
                      title={t.education.deleteAria(index + 1)}
                      className={deleteButtonClass}
                    >
                      <TrashIcon />
                    </button>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`edu-inst-${edu.id}`}
                    className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1"
                  >
                    {t.education.instLabel}{" "}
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
                    placeholder={t.education.instPlaceholder}
                    aria-required="true"
                    aria-invalid={Boolean(itemError?.institutionAndMajor)}
                    className={`${inputBaseClass} ${
                      itemError?.institutionAndMajor
                        ? "border-[var(--status-red)] bg-[var(--status-red-soft)]"
                        : ""
                    }`}
                  />
                  {itemError?.institutionAndMajor && (
                    <p className="mt-1 text-[13px] font-semibold text-[var(--status-red)]">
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
                  labels={t.period}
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
                      className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1"
                    >
                      {t.education.gpaLabel}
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
                      placeholder={t.education.gpaPlaceholder}
                      className={inputBaseClass}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor={`edu-coursework-${edu.id}`}
                      className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1"
                    >
                      {t.education.courseworkLabel}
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
                      placeholder={t.education.courseworkPlaceholder}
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
            <PlusIcon />
            <span>{t.education.addBtn}</span>
          </button>
        </div>
      </section>

      {/* 4. WORK EXPERIENCE (Wajib - Multi-entry Timeline & Dynamic Bullets) */}
      <section
        id="section-work"
        onFocusCapture={() => setActiveSection("section-work")}
        className={`bg-[var(--bg-surface)] border rounded-[22px] p-4 sm:p-5 shadow-[0_6px_20px_rgba(17,19,23,0.04)] transition-all ${getSectionBorderClass(
          "section-work",
          {
            hasError: Boolean(errors.workExperience),
            isMandatoryComplete: isWorkComplete,
          }
        )}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3.5 border-b border-[var(--border-hairline)]">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-full bg-[#12151C] text-[var(--accent-lime)] inline-flex items-center justify-center shrink-0 mt-0.5">
              <SectionIcon id="section-work" />
            </span>
            <div>
              <h2 className="font-display text-base sm:text-[17px] font-bold text-[var(--text-primary)]">
                {t.work.title}
              </h2>
              <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
                {t.work.desc}
              </p>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-[13px] font-semibold ${
              showValidationErrors && errors.workExperience
                ? "bg-[var(--status-red-soft)] text-[var(--status-red)] border-[var(--status-red)]"
                : isWorkComplete
                ? "bg-[var(--accent-lime)] text-[#111317]"
                : "bg-[var(--accent-blue-soft)] text-[var(--accent-blue-text)]"
            }`}
          >
            {showValidationErrors && errors.workExperience
              ? t.badges.requiredIncomplete
              : isWorkComplete
              ? t.badges.requiredComplete
              : t.badges.required}
          </span>
        </div>

        {showValidationErrors && errors.workExperience && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-lg bg-[var(--status-red-soft)] border border-[var(--status-red)] text-[13px] font-semibold text-[var(--status-red)]"
          >
            {t.warningPrefix} {errors.workExperience}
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
                className="p-5 rounded-[22px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[13px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    {t.work.itemTitle(index + 1)}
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
                      aria-label={t.work.deleteAria(index + 1)}
                      title={t.work.deleteAria(index + 1)}
                      className={deleteButtonClass}
                    >
                      <TrashIcon />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor={`work-company-${work.id}`}
                      className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1"
                    >
                      {t.work.companyLabel}{" "}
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
                      placeholder={t.work.companyPlaceholder}
                      aria-required="true"
                      aria-invalid={Boolean(itemError?.company)}
                      className={`${inputBaseClass} ${
                        itemError?.company
                          ? "border-[var(--status-red)] bg-[var(--status-red-soft)]"
                          : ""
                      }`}
                    />
                    {itemError?.company && (
                      <p className="mt-1 text-[13px] font-semibold text-[var(--status-red)]">
                        {itemError.company}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={`work-role-${work.id}`}
                      className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1"
                    >
                      {t.work.roleLabel}{" "}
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
                      placeholder={t.work.rolePlaceholder}
                      aria-required="true"
                      aria-invalid={Boolean(itemError?.role)}
                      className={`${inputBaseClass} ${
                        itemError?.role
                          ? "border-[var(--status-red)] bg-[var(--status-red-soft)]"
                          : ""
                      }`}
                    />
                    {itemError?.role && (
                      <p className="mt-1 text-[13px] font-semibold text-[var(--status-red)]">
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
                  labels={t.period}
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
                  <span className="block text-[13px] font-semibold text-[var(--text-primary)]">
                    {t.work.bulletsLabel}
                  </span>
                  {work.bullets.map((bullet, bIndex) => (
                    <BulletInputRow
                      key={bIndex}
                      id={`work-bullet-${work.id}-${bIndex}`}
                      value={bullet}
                      ariaLabel={t.work.bulletAria(bIndex + 1, index + 1)}
                      placeholder={t.work.bulletPlaceholder(bIndex + 1)}
                      inputClass={inputBaseClass}
                      deleteButtonClass={deleteButtonClass}
                      canDelete={work.bullets.length > 1}
                      deleteAriaLabel={t.work.deleteBulletAria(bIndex + 1)}
                      deleteTitle={t.work.deleteBulletTitle}
                      boldTitle={t.formatting.boldTitle}
                      boldAriaLabel={t.formatting.boldAria}
                      onChangeValue={(val) =>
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
                        }))
                      }
                      onDelete={() =>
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
                    />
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
                      <PlusIcon />
                      <span>{t.work.addBulletBtn}</span>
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
            <PlusIcon />
            <span>{t.work.addBtn}</span>
          </button>
        </div>
      </section>

      {/* 5. PROJECTS (Opsional) */}
      <section
        id="section-projects"
        onFocusCapture={() => setActiveSection("section-projects")}
        className={`bg-[var(--bg-surface)] border rounded-[22px] p-4 sm:p-5 shadow-[0_6px_20px_rgba(17,19,23,0.04)] transition-all ${getSectionBorderClass(
          "section-projects"
        )}`}
      >
        <div
          className={`flex flex-wrap items-center justify-between gap-2 ${
            data.config.projectsEnabled
              ? "pb-3 mb-3.5 border-b border-[var(--border-hairline)]"
              : ""
          }`}
        >
          <label
            htmlFor="toggle-projects"
            className="inline-flex items-center gap-3 min-h-[44px]"
          >
            <input
              id="toggle-projects"
              type="checkbox"
              checked={data.config.projectsEnabled}
              onChange={(e) => toggleConfig("projectsEnabled", e.target.checked)}
              className="w-5 h-5 rounded accent-[var(--accent-blue)] border border-[var(--border-control)]"
            />
            <span className="w-9 h-9 rounded-full bg-[#12151C] text-[var(--accent-lime)] inline-flex items-center justify-center shrink-0">
              <SectionIcon id="section-projects" />
            </span>
            <div>
              <h2 className="font-display text-base sm:text-[17px] font-bold text-[var(--text-primary)]">
                {t.projects.title}
              </h2>
              <p className="text-[13px] text-[var(--text-secondary)]">
                {t.projects.desc}
              </p>
            </div>
          </label>
          <span className="px-3 py-1 rounded-full text-[13px] font-bold bg-[var(--accent-blue-soft)] text-[var(--accent-blue-text)]">
            {t.badges.optional}
          </span>
        </div>

        {data.config.projectsEnabled && (
          <div className="space-y-4">
            {data.projects.map((proj, index) => (
              <div
                key={proj.id}
                className="p-5 rounded-[22px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[13px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    {t.projects.itemTitle(index + 1)}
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
                      aria-label={t.projects.deleteAria(index + 1)}
                      title={t.projects.deleteAria(index + 1)}
                      className={deleteButtonClass}
                    >
                      <TrashIcon />
                    </button>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`proj-name-${proj.id}`}
                    className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1"
                  >
                    {t.projects.nameLabel}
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
                    placeholder={t.projects.namePlaceholder}
                    className={inputBaseClass}
                  />
                </div>

                <PeriodRangeFields
                  idPrefix={`proj-${proj.id}`}
                  startDate={proj.startDate}
                  endDate={proj.endDate}
                  isCurrent={proj.isCurrent}
                  inputClass={inputBaseClass}
                  labels={t.period}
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
                  <span className="block text-[13px] font-semibold text-[var(--text-primary)]">
                    {t.projects.bulletsLabel}
                  </span>
                  {proj.bullets.map((bullet, bIndex) => (
                    <BulletInputRow
                      key={bIndex}
                      id={`proj-bullet-${proj.id}-${bIndex}`}
                      value={bullet}
                      ariaLabel={t.projects.bulletAria(bIndex + 1, index + 1)}
                      placeholder={t.projects.bulletPlaceholder(bIndex + 1)}
                      inputClass={inputBaseClass}
                      deleteButtonClass={deleteButtonClass}
                      canDelete={proj.bullets.length > 1}
                      deleteAriaLabel={t.projects.deleteBulletAria(bIndex + 1)}
                      deleteTitle={t.projects.deleteBulletTitle}
                      boldTitle={t.formatting.boldTitle}
                      boldAriaLabel={t.formatting.boldAria}
                      onChangeValue={(val) =>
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
                        }))
                      }
                      onDelete={() =>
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
                    />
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
                      <PlusIcon />
                      <span>{t.projects.addBulletBtn}</span>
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
              <PlusIcon />
              <span>{t.projects.addBtn}</span>
            </button>
          </div>
        )}
      </section>

      {/* 6. ORGANIZATION EXPERIENCE (Opsional) */}
      <section
        id="section-organization"
        onFocusCapture={() => setActiveSection("section-organization")}
        className={`bg-[var(--bg-surface)] border rounded-[22px] p-4 sm:p-5 shadow-[0_6px_20px_rgba(17,19,23,0.04)] transition-all ${getSectionBorderClass(
          "section-organization"
        )}`}
      >
        <div
          className={`flex flex-wrap items-center justify-between gap-2 ${
            data.config.organizationEnabled
              ? "pb-3 mb-3.5 border-b border-[var(--border-hairline)]"
              : ""
          }`}
        >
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
              className="w-5 h-5 rounded accent-[var(--accent-blue)] border border-[var(--border-control)]"
            />
            <span className="w-9 h-9 rounded-full bg-[#12151C] text-[var(--accent-lime)] inline-flex items-center justify-center shrink-0">
              <SectionIcon id="section-organization" />
            </span>
            <div>
              <h2 className="font-display text-base sm:text-[17px] font-bold text-[var(--text-primary)]">
                {t.organization.title}
              </h2>
              <p className="text-[13px] text-[var(--text-secondary)]">
                {t.organization.desc}
              </p>
            </div>
          </label>
          <span className="px-3 py-1 rounded-full text-[13px] font-bold bg-[var(--accent-blue-soft)] text-[var(--accent-blue-text)]">
            {t.badges.optional}
          </span>
        </div>

        {data.config.organizationEnabled && (
          <div className="space-y-4">
            {data.organizationExperience.map((org, index) => (
              <div
                key={org.id}
                className="p-5 rounded-[22px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[13px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    {t.organization.itemTitle(index + 1)}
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
                      aria-label={t.organization.deleteAria(index + 1)}
                      title={t.organization.deleteAria(index + 1)}
                      className={deleteButtonClass}
                    >
                      <TrashIcon />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor={`org-name-${org.id}`}
                      className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1"
                    >
                      {t.organization.nameLabel}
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
                      placeholder={t.organization.namePlaceholder}
                      className={inputBaseClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`org-role-${org.id}`}
                      className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1"
                    >
                      {t.organization.roleLabel}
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
                      placeholder={t.organization.rolePlaceholder}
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
                  labels={t.period}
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
                  <span className="block text-[13px] font-semibold text-[var(--text-primary)]">
                    {t.organization.bulletsLabel}
                  </span>
                  {org.bullets.map((bullet, bIndex) => (
                    <BulletInputRow
                      key={bIndex}
                      id={`org-bullet-${org.id}-${bIndex}`}
                      value={bullet}
                      ariaLabel={t.organization.bulletAria(
                        bIndex + 1,
                        index + 1
                      )}
                      placeholder={t.organization.bulletPlaceholder(bIndex + 1)}
                      inputClass={inputBaseClass}
                      deleteButtonClass={deleteButtonClass}
                      canDelete={org.bullets.length > 1}
                      deleteAriaLabel={t.organization.deleteBulletAria(
                        bIndex + 1
                      )}
                      deleteTitle={t.organization.deleteBulletTitle}
                      boldTitle={t.formatting.boldTitle}
                      boldAriaLabel={t.formatting.boldAria}
                      onChangeValue={(val) =>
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
                        }))
                      }
                      onDelete={() =>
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
                    />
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
                      <PlusIcon />
                      <span>{t.organization.addBulletBtn}</span>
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
              <PlusIcon />
              <span>{t.organization.addBtn}</span>
            </button>
          </div>
        )}
      </section>

      {/* 7. COMPETITION EXPERIENCE (Opsional - Compact Two-Column Ledger Layout) */}
      <section
        id="section-competition"
        onFocusCapture={() => setActiveSection("section-competition")}
        className={`bg-[var(--bg-surface)] border rounded-[22px] p-4 sm:p-5 shadow-[0_6px_20px_rgba(17,19,23,0.04)] transition-all ${getSectionBorderClass(
          "section-competition"
        )}`}
      >
        <div
          className={`flex flex-wrap items-center justify-between gap-2 ${
            data.config.competitionEnabled
              ? "pb-3 mb-3.5 border-b border-[var(--border-hairline)]"
              : ""
          }`}
        >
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
              className="w-5 h-5 rounded accent-[var(--accent-blue)] border border-[var(--border-control)]"
            />
            <span className="w-9 h-9 rounded-full bg-[#12151C] text-[var(--accent-lime)] inline-flex items-center justify-center shrink-0">
              <SectionIcon id="section-competition" />
            </span>
            <div>
              <h2 className="font-display text-base sm:text-[17px] font-bold text-[var(--text-primary)]">
                {t.competition.title}
              </h2>
              <p className="text-[13px] text-[var(--text-secondary)]">
                {t.competition.desc}
              </p>
            </div>
          </label>
          <span className="px-3 py-1 rounded-full text-[13px] font-bold bg-[var(--accent-blue-soft)] text-[var(--accent-blue-text)]">
            {t.badges.optional}
          </span>
        </div>

        {data.config.competitionEnabled && (
          <div className="space-y-3">
            {data.competitionExperience.map((comp, index) => (
              <div
                key={comp.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end p-4 rounded-[22px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
              >
                <div className="sm:col-span-7">
                  <label
                    htmlFor={`comp-name-${comp.id}`}
                    className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1"
                  >
                    {t.competition.nameLabel(index + 1)}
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
                    placeholder={t.competition.namePlaceholder}
                    className={inputBaseClass}
                  />
                </div>

                <div className="sm:col-span-3">
                  <label
                    htmlFor={`comp-year-${comp.id}`}
                    className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1"
                  >
                    {t.competition.yearLabel}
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
                    placeholder={t.competition.yearPlaceholder}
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
                      aria-label={t.competition.deleteAria(index + 1)}
                      className={deleteButtonClass}
                      title={t.competition.deleteTitle}
                    >
                      <TrashIcon />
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
              <PlusIcon />
              <span>{t.competition.addBtn}</span>
            </button>
          </div>
        )}
      </section>

      {/* 8. CERTIFICATION (Opsional - Compact Two-Column Ledger Layout) */}
      <section
        id="section-certification"
        onFocusCapture={() => setActiveSection("section-certification")}
        className={`bg-[var(--bg-surface)] border rounded-[22px] p-4 sm:p-5 shadow-[0_6px_20px_rgba(17,19,23,0.04)] transition-all ${getSectionBorderClass(
          "section-certification"
        )}`}
      >
        <div
          className={`flex flex-wrap items-center justify-between gap-2 ${
            data.config.certificationEnabled
              ? "pb-3 mb-3.5 border-b border-[var(--border-hairline)]"
              : ""
          }`}
        >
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
              className="w-5 h-5 rounded accent-[var(--accent-blue)] border border-[var(--border-control)]"
            />
            <span className="w-9 h-9 rounded-full bg-[#12151C] text-[var(--accent-lime)] inline-flex items-center justify-center shrink-0">
              <SectionIcon id="section-certification" />
            </span>
            <div>
              <h2 className="font-display text-base sm:text-[17px] font-bold text-[var(--text-primary)]">
                {t.certification.title}
              </h2>
              <p className="text-[13px] text-[var(--text-secondary)]">
                {t.certification.desc}
              </p>
            </div>
          </label>
          <span className="px-3 py-1 rounded-full text-[13px] font-bold bg-[var(--accent-blue-soft)] text-[var(--accent-blue-text)]">
            {t.badges.optional}
          </span>
        </div>

        {data.config.certificationEnabled && (
          <div className="space-y-3">
            {data.certifications.map((cert, index) => (
              <div
                key={cert.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end p-4 rounded-[22px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
              >
                <div className="sm:col-span-3">
                  <label
                    htmlFor={`cert-issuer-${cert.id}`}
                    className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1"
                  >
                    {t.certification.issuerLabel(index + 1)}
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
                    placeholder={t.certification.issuerPlaceholder}
                    className={inputBaseClass}
                  />
                </div>

                <div className="sm:col-span-4">
                  <label
                    htmlFor={`cert-name-${cert.id}`}
                    className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1"
                  >
                    {t.certification.nameLabel(index + 1)}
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
                    placeholder={t.certification.namePlaceholder}
                    className={inputBaseClass}
                  />
                </div>

                <div className="sm:col-span-3">
                  <label
                    htmlFor={`cert-date-${cert.id}`}
                    className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1"
                  >
                    {t.certification.dateLabel}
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
                    placeholder={t.certification.datePlaceholder}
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
                      aria-label={t.certification.deleteAria(index + 1)}
                      className={deleteButtonClass}
                      title={t.certification.deleteTitle}
                    >
                      <TrashIcon />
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
              <PlusIcon />
              <span>{t.certification.addBtn}</span>
            </button>
          </div>
        )}
      </section>

      {/* 9. SKILLS (Opsional - Grouped Tech Stack Matrix) */}
      <section
        id="section-skills"
        onFocusCapture={() => setActiveSection("section-skills")}
        className={`bg-[var(--bg-surface)] border rounded-[22px] p-4 sm:p-5 shadow-[0_6px_20px_rgba(17,19,23,0.04)] transition-all ${getSectionBorderClass(
          "section-skills"
        )}`}
      >
        <div
          className={`flex flex-wrap items-center justify-between gap-2 ${
            data.config.skillsEnabled
              ? "pb-3 mb-3.5 border-b border-[var(--border-hairline)]"
              : ""
          }`}
        >
          <label
            htmlFor="toggle-skills"
            className="inline-flex items-center gap-3 min-h-[44px]"
          >
            <input
              id="toggle-skills"
              type="checkbox"
              checked={data.config.skillsEnabled}
              onChange={(e) => toggleConfig("skillsEnabled", e.target.checked)}
              className="w-5 h-5 rounded accent-[var(--accent-blue)] border border-[var(--border-control)]"
            />
            <span className="w-9 h-9 rounded-full bg-[#12151C] text-[var(--accent-lime)] inline-flex items-center justify-center shrink-0">
              <SectionIcon id="section-skills" />
            </span>
            <div>
              <h2 className="font-display text-base sm:text-[17px] font-bold text-[var(--text-primary)]">
                {t.skills.title}
              </h2>
              <p className="text-[13px] text-[var(--text-secondary)]">
                {t.skills.descPrefix}
                <strong>{t.skills.descBold}</strong>
                {t.skills.descSuffix}
              </p>
            </div>
          </label>
          <span className="px-3 py-1 rounded-full text-[13px] font-bold bg-[var(--accent-blue-soft)] text-[var(--accent-blue-text)]">
            {t.badges.optional}
          </span>
        </div>

        {data.config.skillsEnabled && (
          <div className="space-y-3">
            {data.skills.map((skill, index) => (
              <div
                key={skill.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end p-4 rounded-[22px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
              >
                <div className="sm:col-span-4">
                  <label
                    htmlFor={`skill-cat-${skill.id}`}
                    className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1"
                  >
                    {t.skills.categoryLabel(index + 1)}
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
                    placeholder={t.skills.categoryPlaceholder}
                    className={inputBaseClass}
                  />
                </div>

                <div className="sm:col-span-6">
                  <label
                    htmlFor={`skill-list-${skill.id}`}
                    className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1"
                  >
                    {t.skills.listLabel}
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
                    placeholder={t.skills.listPlaceholder}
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
                      aria-label={t.skills.deleteAria(index + 1)}
                      className={deleteButtonClass}
                      title={t.skills.deleteTitle}
                    >
                      <TrashIcon />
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
              <PlusIcon />
              <span>{t.skills.addBtn}</span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
