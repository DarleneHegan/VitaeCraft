"use client";

import React, { useState } from "react";
import { CVData } from "@/types/cv";
import {
  formatPeriodRange,
  getCombinedWorkExperiences,
  getContactParts,
  isCVCompletelyEmpty,
} from "@/data/defaultCv";

interface A4PreviewProps {
  data: CVData;
  isHydrated: boolean;
  onLoadSample: () => void;
  onFocusFirstInput: () => void;
}

export const A4Preview: React.FC<A4PreviewProps> = ({
  data,
  isHydrated,
  onLoadSample,
  onFocusFirstInput,
}) => {
  const [zoomMode, setZoomMode] = useState<"fit" | "100">("fit");

  if (!isHydrated) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="w-full max-w-[210mm] mx-auto bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-8 text-center"
      >
        <p className="text-sm font-medium text-[var(--text-primary)]">
          Memuat draf CV dari penyimpanan lokal browser...
        </p>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          Data Anda diproses 100% di browser tanpa dikirim ke server.
        </p>
      </div>
    );
  }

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

  return (
    <div className="flex flex-col items-center w-full">
      {/* Preview Toolbar */}
      <div className="w-full max-w-[794px] flex flex-wrap items-center justify-between gap-2 mb-3 px-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Pratinjau Kertas A4 (Monokrom ATS)
          </span>
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-control)]">
            1 Kolom Standar
          </span>
        </div>
        <div
          className="inline-flex items-center rounded-lg border border-[var(--border-control)] bg-[var(--bg-surface)] p-0.5"
          role="group"
          aria-label="Pengaturan skala tampilan kertas A4"
        >
          <button
            type="button"
            onClick={() => setZoomMode("fit")}
            aria-pressed={zoomMode === "fit"}
            className={`min-h-[36px] px-3 py-1 text-xs font-medium rounded-md transition-colors ${
              zoomMode === "fit"
                ? "bg-[#1A73E8] text-white"
                : "text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            Pas Layar
          </button>
          <button
            type="button"
            onClick={() => setZoomMode("100")}
            aria-pressed={zoomMode === "100"}
            className={`min-h-[36px] px-3 py-1 text-xs font-medium rounded-md transition-colors ${
              zoomMode === "100"
                ? "bg-[#1A73E8] text-white"
                : "text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            Ukuran Penuh
          </button>
        </div>
      </div>

      {/* A4 Sheet Canvas - Always 100% Monochrome Black on Pure White per Style Guide */}
      <div
        className={`w-full ${
          zoomMode === "100" ? "max-w-[794px] overflow-x-auto" : "max-w-[794px]"
        }`}
      >
        <article
          aria-label="Kanvas pratinjau dokumen CV A4"
          className="w-full min-h-[840px] sm:min-h-[1050px] bg-white text-black border border-[#747775] shadow-sm rounded-none p-6 sm:p-10 md:p-12 font-cv selection:bg-[#E8F0FE] selection:text-black"
          style={{
            fontFamily: "Arial, Helvetica, Calibri, sans-serif",
            color: "#000000",
            backgroundColor: "#FFFFFF",
          }}
        >
          {isEmpty ? (
            <div className="h-full min-h-[520px] flex flex-col items-center justify-center text-center px-4 py-12 border border-dashed border-[#5F6368] bg-[#F8F9FA] text-[#202124]">
              <h3 className="text-base font-bold text-[#202124] mb-2">
                Kanvas Pratinjau CV Masih Kosong
              </h3>
              <p className="text-sm text-[#5F6368] max-w-md mb-6 leading-relaxed">
                Anda belum mengisi kolom apa pun di panel editor. Mulai ketik
                nama lengkap dan pengalaman Anda di panel kiri, atau muat contoh
                CV untuk melihat tata letak A4 secara langsung.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onFocusFirstInput}
                  className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] active:bg-[#174EA6] text-white text-sm font-medium transition-colors"
                >
                  Mulai Isi Nama Lengkap
                </button>
                <button
                  type="button"
                  onClick={onLoadSample}
                  className="min-h-[44px] px-5 py-2.5 rounded-full bg-white hover:bg-[#F1F3F4] active:bg-[#E8EAED] text-[#174EA6] border border-[#747775] text-sm font-medium transition-colors"
                >
                  Muat Contoh CV
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-[13px] sm:text-[13.5px] leading-[1.42] text-black">
              {/* 1. HEADLINE & KONTAK */}
              <header className="text-center pb-1">
                <h2 className="text-lg sm:text-xl font-bold uppercase tracking-tight text-black break-words">
                  {data.headline.fullName.trim() || "[NAMA LENGKAP BELUM DIISI]"}
                </h2>
                {contactParts.length > 0 && (
                  <p className="text-xs sm:text-[12.5px] text-black mt-1 break-words">
                    {contactParts.join(" | ")}
                  </p>
                )}
              </header>

              {/* 2. SUMMARY (Mandatory) */}
              {Boolean(data.summary.trim()) && (
                <section aria-label="Summary">
                  <h3 className="text-[13px] sm:text-[13.5px] font-bold uppercase border-b border-black pb-0.5 mb-1.5 text-black">
                    SUMMARY
                  </h3>
                  <p className="text-justify whitespace-pre-line break-words text-black">
                    {data.summary.trim()}
                  </p>
                </section>
              )}

              {/* 3. EDUCATION */}
              {validEducation.length > 0 && (
                <section aria-label="Education">
                  <h3 className="text-[13px] sm:text-[13.5px] font-bold uppercase border-b border-black pb-0.5 mb-1.5 text-black">
                    EDUCATION
                  </h3>
                  <div className="space-y-2.5">
                    {validEducation.map((edu) => {
                      const period = formatPeriodRange(
                        edu.startDate,
                        edu.endDate,
                        edu.isCurrent
                      );
                      return (
                        <div key={edu.id}>
                          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                            <span className="font-bold text-black break-words">
                              {edu.institutionAndMajor.trim()}
                            </span>
                            {Boolean(period) && (
                              <span className="text-xs sm:text-[12.5px] text-black shrink-0 ml-auto">
                                {period}
                              </span>
                            )}
                          </div>
                          {Boolean(edu.gpa.trim()) && (
                            <p className="italic text-black">
                              GPA / IPK: {edu.gpa.trim()}
                            </p>
                          )}
                          {Boolean(edu.relevantCoursework.trim()) && (
                            <p className="text-black break-words">
                              <strong className="font-bold">
                                Mata kuliah relevan:{" "}
                              </strong>
                              {edu.relevantCoursework.trim()}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* 4. WORK EXPERIENCE (+ Merged Organization) */}
              {combinedWork.length > 0 && (
                <section aria-label="Work Experience">
                  <h3 className="text-[13px] sm:text-[13.5px] font-bold uppercase border-b border-black pb-0.5 mb-1.5 text-black">
                    WORK EXPERIENCE
                  </h3>
                  <div className="space-y-3">
                    {combinedWork.map((work) => {
                      const period = formatPeriodRange(
                        work.startDate,
                        work.endDate,
                        work.isCurrent
                      );
                      const nonEmptyBullets = work.bullets.filter((b) =>
                        Boolean(b.trim())
                      );
                      return (
                        <div key={work.id}>
                          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                            <span className="font-bold text-black break-words">
                              {work.company.trim()}
                            </span>
                            {Boolean(period) && (
                              <span className="text-xs sm:text-[12.5px] text-black shrink-0 ml-auto">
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
                              {nonEmptyBullets.map((bullet, idx) => (
                                <li key={idx} className="break-words">
                                  {bullet.trim()}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* 5. PROJECTS */}
              {data.config.projectsEnabled && validProjects.length > 0 && (
                <section aria-label="Projects">
                  <h3 className="text-[13px] sm:text-[13.5px] font-bold uppercase border-b border-black pb-0.5 mb-1.5 text-black">
                    PROJECTS
                  </h3>
                  <div className="space-y-2.5">
                    {validProjects.map((proj) => {
                      const period = formatPeriodRange(
                        proj.startDate,
                        proj.endDate,
                        proj.isCurrent
                      );
                      const nonEmptyBullets = proj.bullets.filter((b) =>
                        Boolean(b.trim())
                      );
                      return (
                        <div key={proj.id}>
                          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                            <span className="font-bold text-black break-words">
                              {proj.name.trim()}
                            </span>
                            {Boolean(period) && (
                              <span className="text-xs sm:text-[12.5px] text-black shrink-0 ml-auto">
                                {period}
                              </span>
                            )}
                          </div>
                          {nonEmptyBullets.length > 0 && (
                            <ul className="list-disc pl-5 space-y-0.5 mt-0.5 text-black">
                              {nonEmptyBullets.map((bullet, idx) => (
                                <li key={idx} className="break-words">
                                  {bullet.trim()}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* 6. ORGANIZATION EXPERIENCE (Unmerged) */}
              {data.config.organizationEnabled &&
                !data.config.mergeOrganizationIntoWork &&
                validOrgs.length > 0 && (
                  <section aria-label="Organization Experience">
                    <h3 className="text-[13px] sm:text-[13.5px] font-bold uppercase border-b border-black pb-0.5 mb-1.5 text-black">
                      ORGANIZATION EXPERIENCE
                    </h3>
                    <div className="space-y-3">
                      {validOrgs.map((org) => {
                        const period = formatPeriodRange(
                          org.startDate,
                          org.endDate,
                          org.isCurrent
                        );
                        const nonEmptyBullets = org.bullets.filter((b) =>
                          Boolean(b.trim())
                        );
                        return (
                          <div key={org.id}>
                            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                              <span className="font-bold text-black break-words">
                                {org.organization.trim()}
                              </span>
                              {Boolean(period) && (
                                <span className="text-xs sm:text-[12.5px] text-black shrink-0 ml-auto">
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
                                {nonEmptyBullets.map((bullet, idx) => (
                                  <li key={idx} className="break-words">
                                    {bullet.trim()}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

              {/* 7. COMPETITION EXPERIENCE */}
              {data.config.competitionEnabled && validComps.length > 0 && (
                <section aria-label="Competition Experience">
                  <h3 className="text-[13px] sm:text-[13.5px] font-bold uppercase border-b border-black pb-0.5 mb-1.5 text-black">
                    COMPETITION EXPERIENCE
                  </h3>
                  <div className="space-y-1">
                    {validComps.map((comp) => (
                      <div
                        key={comp.id}
                        className="flex flex-wrap items-baseline justify-between gap-x-4"
                      >
                        <span className="text-black break-words">
                          {comp.achievementAndName.trim()}
                        </span>
                        {Boolean(comp.year.trim()) && (
                          <span className="text-xs sm:text-[12.5px] text-black shrink-0 ml-auto">
                            {comp.year.trim()}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* 8. CERTIFICATION */}
              {data.config.certificationEnabled && validCerts.length > 0 && (
                <section aria-label="Certification">
                  <h3 className="text-[13px] sm:text-[13.5px] font-bold uppercase border-b border-black pb-0.5 mb-1.5 text-black">
                    CERTIFICATION
                  </h3>
                  <div className="space-y-1">
                    {validCerts.map((cert) => {
                      const label = [cert.issuer.trim(), cert.name.trim()]
                        .filter(Boolean)
                        .join(" - ");
                      return (
                        <div
                          key={cert.id}
                          className="flex flex-wrap items-baseline justify-between gap-x-4"
                        >
                          <span className="text-black break-words">{label}</span>
                          {Boolean(cert.date.trim()) && (
                            <span className="text-xs sm:text-[12.5px] text-black shrink-0 ml-auto">
                              {cert.date.trim()}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* 9. SKILLS */}
              {data.config.skillsEnabled && validSkills.length > 0 && (
                <section aria-label="Skills">
                  <h3 className="text-[13px] sm:text-[13.5px] font-bold uppercase border-b border-black pb-0.5 mb-1.5 text-black">
                    SKILLS
                  </h3>
                  <div className="space-y-1">
                    {validSkills.map((skill) => (
                      <p key={skill.id} className="text-black break-words">
                        {Boolean(skill.category.trim()) && (
                          <strong className="font-bold">
                            {skill.category.trim()}:{" "}
                          </strong>
                        )}
                        <span>{skill.skills.trim()}</span>
                      </p>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </article>
      </div>
    </div>
  );
};
