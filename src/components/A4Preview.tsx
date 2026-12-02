"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CVData } from "@/types/cv";
import { Language, TRANSLATIONS } from "@/lib/i18n";
import {
  formatPeriodRange,
  getCombinedWorkExperiences,
  getContactParts,
  isCVCompletelyEmpty,
} from "@/data/defaultCv";
import { parseBoldSegments } from "@/lib/textFormat";

function renderFormattedText(text: string): React.ReactNode {
  return parseBoldSegments(text).map((segment, index) =>
    segment.bold ? (
      <strong key={index} className="font-bold">
        {segment.text}
      </strong>
    ) : (
      <React.Fragment key={index}>{segment.text}</React.Fragment>
    )
  );
}

interface A4PreviewProps {
  data: CVData;
  lang: Language;
  isHydrated: boolean;
  onLoadSample: () => void;
  onFocusFirstInput: () => void;
}

interface PreviewBlock {
  id: string;
  node: React.ReactNode;
}

// Standard A4 dimensions at 96 DPI (210mm x 297mm)
const A4_WIDTH = 794;
const A4_HEIGHT = 1123;
const PAGE_PADDING_Y = 48;
const PAGE_PADDING_X = 53;
const CONTENT_WIDTH = A4_WIDTH - PAGE_PADDING_X * 2; // 688px
const MAX_CONTENT_HEIGHT = A4_HEIGHT - PAGE_PADDING_Y * 2 - 8; // 1019px with safety buffer

export const A4Preview: React.FC<A4PreviewProps> = ({
  data,
  lang,
  isHydrated,
  onLoadSample,
  onFocusFirstInput,
}) => {
  const [zoomMode, setZoomMode] = useState<"fit" | "100">("fit");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pages, setPages] = useState<number[][]>([[]]);
  const [fitScale, setFitScale] = useState<number>(0.65);
  const [fullScale, setFullScale] = useState<number>(1);

  const viewportRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);

  const tPreview = TRANSLATIONS[lang].preview;
  const tCv = TRANSLATIONS[lang].cvTemplate;

  const isEmpty = isCVCompletelyEmpty(data);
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

  // Build atomic blocks so section headings stay attached to their first item
  // and padding-bottom is used instead of margin-bottom to prevent margin collapse.
  const blocks: PreviewBlock[] = [];
  if (isHydrated && !isEmpty) {
    // 1. HEADLINE & KONTAK
    blocks.push({
      id: "header",
      node: (
        <header className="text-center pb-3.5">
          <h2 className="text-[20px] font-bold uppercase tracking-tight text-black break-words leading-tight">
            {data.headline.fullName.trim() || tPreview.missingNamePlaceholder}
          </h2>
          {contactParts.length > 0 && (
            <p className="text-[12.5px] text-black mt-1 break-words">
              {contactParts.join(" | ")}
            </p>
          )}
        </header>
      ),
    });

    // 2. SUMMARY
    if (Boolean(data.summary.trim())) {
      blocks.push({
        id: "summary",
        node: (
          <section aria-label={tCv.summary} className="pb-3.5">
            <h3 className="text-[13.5px] font-bold uppercase border-b border-black pb-0.5 mb-1.5 text-black">
              {tCv.summary}
            </h3>
            <p className="text-justify whitespace-pre-line break-words text-black">
              {renderFormattedText(data.summary.trim())}
            </p>
          </section>
        ),
      });
    }

    // 3. EDUCATION
    validEducation.forEach((edu, idx) => {
      const period = formatPeriodRange(
        edu.startDate,
        edu.endDate,
        edu.isCurrent,
        lang
      );
      const isLast = idx === validEducation.length - 1;
      blocks.push({
        id: `edu-${edu.id}`,
        node: (
          <div className={isLast ? "pb-3.5" : "pb-2.5"}>
            {idx === 0 && (
              <h3 className="text-[13.5px] font-bold uppercase border-b border-black pb-0.5 mb-1.5 text-black">
                {tCv.education}
              </h3>
            )}
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <span className="font-bold text-black break-words">
                {edu.institutionAndMajor.trim()}
              </span>
              {Boolean(period) && (
                <span className="text-[12.5px] text-black shrink-0 ml-auto">
                  {period}
                </span>
              )}
            </div>
            {Boolean(edu.gpa.trim()) && (
              <p className="italic text-black">
                {tCv.gpaLabel}: {edu.gpa.trim()}
              </p>
            )}
            {Boolean(edu.relevantCoursework.trim()) && (
              <p className="text-justify text-black break-words">
                <strong className="font-bold">
                  {tCv.relevantCourseworkLabel}{" "}
                </strong>
                {edu.relevantCoursework.trim()}
              </p>
            )}
          </div>
        ),
      });
    });

    // 4. WORK EXPERIENCE (+ Merged Organization)
    combinedWork.forEach((work, idx) => {
      const period = formatPeriodRange(
        work.startDate,
        work.endDate,
        work.isCurrent,
        lang
      );
      const nonEmptyBullets = work.bullets.filter((b) => Boolean(b.trim()));
      const isLast = idx === combinedWork.length - 1;
      blocks.push({
        id: `work-${work.id}`,
        node: (
          <div className={isLast ? "pb-3.5" : "pb-3"}>
            {idx === 0 && (
              <h3 className="text-[13.5px] font-bold uppercase border-b border-black pb-0.5 mb-1.5 text-black">
                {tCv.workExperience}
              </h3>
            )}
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <span className="font-bold text-black break-words">
                {work.company.trim()}
              </span>
              {Boolean(period) && (
                <span className="text-[12.5px] text-black shrink-0 ml-auto">
                  {period}
                </span>
              )}
            </div>
            {Boolean(work.role.trim()) && (
              <p className="italic text-black mb-0.5 break-words">
                {work.role.trim()}
              </p>
            )}
            {nonEmptyBullets.length > 0 && (
              <ul className="list-disc pl-5 space-y-0.5 text-black">
                {nonEmptyBullets.map((bullet, bIdx) => (
                  <li key={bIdx} className="text-justify break-words">
                    {renderFormattedText(bullet.trim())}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ),
      });
    });

    // 5. PROJECTS
    if (data.config.projectsEnabled && validProjects.length > 0) {
      validProjects.forEach((proj, idx) => {
        const period = formatPeriodRange(
          proj.startDate,
          proj.endDate,
          proj.isCurrent,
          lang
        );
        const nonEmptyBullets = proj.bullets.filter((b) => Boolean(b.trim()));
        const isLast = idx === validProjects.length - 1;
        blocks.push({
          id: `proj-${proj.id}`,
          node: (
            <div className={isLast ? "pb-3.5" : "pb-2.5"}>
              {idx === 0 && (
                <h3 className="text-[13.5px] font-bold uppercase border-b border-black pb-0.5 mb-1.5 text-black">
                  {tCv.projects}
                </h3>
              )}
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <span className="font-bold text-black break-words">
                  {proj.name.trim()}
                </span>
                {Boolean(period) && (
                  <span className="text-[12.5px] text-black shrink-0 ml-auto">
                    {period}
                  </span>
                )}
              </div>
              {nonEmptyBullets.length > 0 && (
                <ul className="list-disc pl-5 space-y-0.5 mt-0.5 text-black">
                  {nonEmptyBullets.map((bullet, bIdx) => (
                    <li key={bIdx} className="text-justify break-words">
                      {renderFormattedText(bullet.trim())}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ),
        });
      });
    }

    // 6. ORGANIZATION EXPERIENCE
    if (data.config.organizationEnabled && validOrgs.length > 0) {
      validOrgs.forEach((org, idx) => {
        const period = formatPeriodRange(
          org.startDate,
          org.endDate,
          org.isCurrent,
          lang
        );
        const nonEmptyBullets = org.bullets.filter((b) => Boolean(b.trim()));
        const isLast = idx === validOrgs.length - 1;
        blocks.push({
          id: `org-${org.id}`,
          node: (
            <div className={isLast ? "pb-3.5" : "pb-3"}>
              {idx === 0 && (
                <h3 className="text-[13.5px] font-bold uppercase border-b border-black pb-0.5 mb-1.5 text-black">
                  {tCv.organizationExperience}
                </h3>
              )}
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <span className="font-bold text-black break-words">
                  {org.organization.trim()}
                </span>
                {Boolean(period) && (
                  <span className="text-[12.5px] text-black shrink-0 ml-auto">
                    {period}
                  </span>
                )}
              </div>
              {Boolean(org.role.trim()) && (
                <p className="italic text-black mb-0.5 break-words">
                  {org.role.trim()}
                </p>
              )}
              {nonEmptyBullets.length > 0 && (
                <ul className="list-disc pl-5 space-y-0.5 text-black">
                  {nonEmptyBullets.map((bullet, bIdx) => (
                    <li key={bIdx} className="text-justify break-words">
                      {renderFormattedText(bullet.trim())}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ),
        });
      });
    }

    // 7. COMPETITION EXPERIENCE
    if (data.config.competitionEnabled && validComps.length > 0) {
      validComps.forEach((comp, idx) => {
        const isLast = idx === validComps.length - 1;
        blocks.push({
          id: `comp-${comp.id}`,
          node: (
            <div className={isLast ? "pb-3.5" : "pb-1"}>
              {idx === 0 && (
                <h3 className="text-[13.5px] font-bold uppercase border-b border-black pb-0.5 mb-1.5 text-black">
                  {tCv.competitionExperience}
                </h3>
              )}
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <span className="text-black break-words">
                  {comp.achievementAndName.trim()}
                </span>
                {Boolean(comp.year.trim()) && (
                  <span className="text-[12.5px] text-black shrink-0 ml-auto">
                    {comp.year.trim()}
                  </span>
                )}
              </div>
            </div>
          ),
        });
      });
    }

    // 8. CERTIFICATION
    if (data.config.certificationEnabled && validCerts.length > 0) {
      validCerts.forEach((cert, idx) => {
        const label = [cert.issuer.trim(), cert.name.trim()]
          .filter(Boolean)
          .join(" - ");
        const isLast = idx === validCerts.length - 1;
        blocks.push({
          id: `cert-${cert.id}`,
          node: (
            <div className={isLast ? "pb-3.5" : "pb-1"}>
              {idx === 0 && (
                <h3 className="text-[13.5px] font-bold uppercase border-b border-black pb-0.5 mb-1.5 text-black">
                  {tCv.certification}
                </h3>
              )}
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <span className="text-black break-words">{label}</span>
                {Boolean(cert.date.trim()) && (
                  <span className="text-[12.5px] text-black shrink-0 ml-auto">
                    {cert.date.trim()}
                  </span>
                )}
              </div>
            </div>
          ),
        });
      });
    }

    // 9. SKILLS
    if (data.config.skillsEnabled && validSkills.length > 0) {
      validSkills.forEach((skill, idx) => {
        const isLast = idx === validSkills.length - 1;
        blocks.push({
          id: `skill-${skill.id}`,
          node: (
            <div className={isLast ? "pb-2" : "pb-1"}>
              {idx === 0 && (
                <h3 className="text-[13.5px] font-bold uppercase border-b border-black pb-0.5 mb-1.5 text-black">
                  {tCv.skills}
                </h3>
              )}
              <p className="text-justify text-black break-words">
                {Boolean(skill.category.trim()) && (
                  <strong className="font-bold">
                    {skill.category.trim()}:{" "}
                  </strong>
                )}
                <span>{skill.skills.trim()}</span>
              </p>
            </div>
          ),
        });
      });
    }
  }

  // Measure rendered block heights and split into A4 pages
  useLayoutEffect(() => {
    if (!isHydrated || isEmpty || blocks.length === 0) {
      setPages((prev) =>
        prev.length === 1 && prev[0].length === 0 ? prev : [[]]
      );
      setCurrentPage(1);
      return;
    }

    const container = measureRef.current;
    if (!container) return;

    const nextPages: number[][] = [[]];
    let currentHeight = 0;

    blocks.forEach((block, index) => {
      const el = container.querySelector(
        `[data-block-id="${block.id}"]`
      ) as HTMLElement | null;
      const h = el ? el.getBoundingClientRect().height : 0;
      const activePageBlocks = nextPages[nextPages.length - 1];

      if (
        activePageBlocks.length > 0 &&
        currentHeight + h > MAX_CONTENT_HEIGHT
      ) {
        nextPages.push([index]);
        currentHeight = h;
      } else {
        activePageBlocks.push(index);
        currentHeight += h;
      }
    });

    setPages((prev) => {
      const prevKey = JSON.stringify(prev);
      const nextKey = JSON.stringify(nextPages);
      return prevKey === nextKey ? prev : nextPages;
    });

    setCurrentPage((prev) =>
      prev > nextPages.length ? nextPages.length : prev < 1 ? 1 : prev
    );
  });

  // Compute scale for Fit mode (fits whole page) and Full Size mode (fills container width)
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const updateScale = () => {
      const clientW = el.clientWidth;
      const clientH = el.clientHeight;
      if (clientW <= 0) return;

      const availW = Math.max(clientW - 16, 200);
      const nextFitScale =
        clientH > 150
          ? Math.min(availW / A4_WIDTH, (clientH - 12) / A4_HEIGHT, 1)
          : Math.min(availW / A4_WIDTH, 1);

      setFitScale(Math.max(0.25, Number(nextFitScale.toFixed(4))));

      const nextFullScale = Math.max(1, clientW / A4_WIDTH);
      setFullScale(Number(nextFullScale.toFixed(4)));
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    window.addEventListener("resize", updateScale);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateScale);
    };
  }, [isHydrated, pages.length, zoomMode]);

  if (!isHydrated) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="w-full max-w-[210mm] mx-auto bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-8 text-center rounded-[24px]"
      >
        <p className="text-sm font-medium text-[var(--text-primary)]">
          {tPreview.loadingDraft}
        </p>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          {tPreview.localProcessing}
        </p>
      </div>
    );
  }

  const totalPages = Math.max(1, pages.length);
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const activeBlockIndices = pages[safeCurrentPage - 1] ?? [];
  const activeScale = zoomMode === "100" ? fullScale : fitScale;

  return (
    <div className="flex flex-col items-center w-full h-full min-h-0">
      {/* Preview Toolbar - Calescence Capsule Bar */}
      <div className="shrink-0 w-full flex flex-wrap items-center justify-between gap-2 mb-2.5 px-4 py-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] shadow-[0_4px_14px_rgba(17,19,23,0.04)]">
        <div className="flex items-center gap-2">
          <span
            className="w-7 h-7 rounded-full bg-[#12151C] text-[var(--accent-lime)] inline-flex items-center justify-center shrink-0"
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
          </span>
          <span className="font-display text-sm sm:text-base font-bold tracking-tight text-[var(--text-primary)]">
            {tPreview.toolbarTitle}
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[var(--accent-lime)] text-[#111317]">
            <svg
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>{tPreview.badgeOneCol}</span>
          </span>
        </div>

        <div
          className="inline-flex items-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1"
          role="group"
          aria-label={tPreview.zoomGroupLabel}
        >
          <button
            type="button"
            onClick={() => setZoomMode("fit")}
            aria-pressed={zoomMode === "fit"}
            className={`inline-flex items-center gap-1.5 min-h-[34px] px-3.5 py-1 text-sm font-semibold rounded-full transition-colors ${
              zoomMode === "fit"
                ? "bg-[var(--accent-blue)] text-white shadow-xs"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M8 3H5a2 2 0 0 0-2 2v3" />
              <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
              <path d="M3 16v3a2 2 0 0 0 2 2h3" />
              <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
            </svg>
            <span>{tPreview.fitScreen}</span>
          </button>
          <button
            type="button"
            onClick={() => setZoomMode("100")}
            aria-pressed={zoomMode === "100"}
            className={`inline-flex items-center gap-1.5 min-h-[34px] px-3.5 py-1 text-sm font-semibold rounded-full transition-colors ${
              zoomMode === "100"
                ? "bg-[var(--accent-blue)] text-white shadow-xs"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
              <line x1="11" y1="8" x2="11" y2="14" />
              <line x1="8" y1="11" x2="14" y2="11" />
            </svg>
            <span>{tPreview.fullSize}</span>
          </button>
        </div>
      </div>

      {/* Off-screen Measurement Container (exact A4 content width & typography) */}
      <div
        ref={measureRef}
        aria-hidden="true"
        className="text-[13.5px] leading-[1.42] text-black"
        style={{
          position: "fixed",
          left: "-99999px",
          top: 0,
          width: `${CONTENT_WIDTH}px`,
          visibility: "hidden",
          pointerEvents: "none",
          fontFamily: "Arial, Helvetica, Calibri, sans-serif",
        }}
      >
        {blocks.map((block) => (
          <div key={block.id} data-block-id={block.id}>
            {block.node}
          </div>
        ))}
      </div>

      {/* A4 Sheet Viewport - Fits without scroll in "fit" mode */}
      <div
        ref={viewportRef}
        className={`flex-1 min-h-0 w-full flex justify-center ${
          zoomMode === "100"
            ? "overflow-y-auto overflow-x-hidden items-start"
            : "overflow-hidden items-center"
        }`}
      >
        <div
          style={{
            width: `${A4_WIDTH * activeScale}px`,
            height: `${A4_HEIGHT * activeScale}px`,
          }}
          className="shrink-0 relative"
        >
          <article
            aria-label={`${tPreview.canvasAriaLabel} (${tPreview.pageOf(
              safeCurrentPage,
              totalPages
            )})`}
            className="bg-white text-black border border-[#9BB5DC] shadow-[0_8px_28px_rgba(17,19,23,0.09)] rounded-none overflow-hidden selection:bg-[#D0E3FF] selection:text-black"
            style={{
              width: `${A4_WIDTH}px`,
              height: `${A4_HEIGHT}px`,
              padding: `${PAGE_PADDING_Y}px ${PAGE_PADDING_X}px`,
              transform: `scale(${activeScale})`,
              transformOrigin: "top left",
              fontFamily: "Arial, Helvetica, Calibri, sans-serif",
              color: "#000000",
              backgroundColor: "#FFFFFF",
            }}
          >
            {isEmpty ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-10 py-12 rounded-[28px] border-2 border-dashed border-[#9BB5DC] bg-[#EEF4FF] text-[#111317]">
                <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-bold bg-[#C8F82A] text-[#111317] mb-3">
                  {tPreview.emptyBadge}
                </span>
                <h3 className="text-xl font-bold text-[#111317] mb-2">
                  {tPreview.emptyTitle}
                </h3>
                <p className="text-sm text-[#3B4A63] max-w-md mb-6 leading-relaxed">
                  {tPreview.emptyDesc}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={onFocusFirstInput}
                    className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#12151C] hover:bg-[#232834] text-white text-sm font-semibold transition-colors"
                  >
                    {tPreview.emptyStartBtn}
                  </button>
                  <button
                    type="button"
                    onClick={onLoadSample}
                    className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#C8F82A] hover:bg-[#B7E818] text-[#111317] text-sm font-bold transition-colors"
                  >
                    {tPreview.emptySampleBtn}
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-[13.5px] leading-[1.42] text-black">
                {activeBlockIndices.map((blockIdx) => {
                  const block = blocks[blockIdx];
                  if (!block) return null;
                  return <div key={block.id}>{block.node}</div>;
                })}
              </div>
            )}
          </article>
        </div>
      </div>

      {/* Pagination Controls (shown when CV spans 2 or more A4 pages) */}
      {!isEmpty && totalPages > 1 && (
        <nav
          aria-label={tPreview.paginationAriaLabel}
          className="shrink-0 mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] shadow-[0_4px_14px_rgba(17,19,23,0.05)]"
        >
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={safeCurrentPage <= 1}
            aria-label={tPreview.prevPage}
            className="inline-flex items-center gap-1 min-h-[32px] px-3 py-1 rounded-full text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--border-hairline)] text-[var(--text-primary)] disabled:opacity-40 transition-colors"
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
            <span className="hidden sm:inline">{tPreview.prevPage}</span>
          </button>

          <div className="flex items-center gap-1 px-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(
              (pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  aria-current={
                    pageNum === safeCurrentPage ? "page" : undefined
                  }
                  className={`min-w-[32px] h-[32px] px-2 rounded-full text-xs font-bold transition-colors ${
                    pageNum === safeCurrentPage
                      ? "bg-[var(--accent-blue)] text-white shadow-xs"
                      : "bg-transparent hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {pageNum}
                </button>
              )
            )}
          </div>

          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={safeCurrentPage >= totalPages}
            aria-label={tPreview.nextPage}
            className="inline-flex items-center gap-1 min-h-[32px] px-3 py-1 rounded-full text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--border-hairline)] text-[var(--text-primary)] disabled:opacity-40 transition-colors"
          >
            <span className="hidden sm:inline">{tPreview.nextPage}</span>
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>

          <span className="text-[11px] font-semibold text-[var(--text-secondary)] pl-1.5 pr-1 border-l border-[var(--border-hairline)]">
            {tPreview.pageOf(safeCurrentPage, totalPages)}
          </span>
        </nav>
      )}
    </div>
  );
};
