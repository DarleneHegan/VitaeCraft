import React from "react";
import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
  pdf,
} from "@react-pdf/renderer";
import { saveAs } from "file-saver";
import { CVData } from "@/types/cv";
import { Language, TRANSLATIONS } from "@/lib/i18n";
import {
  formatPeriodRange,
  getCombinedWorkExperiences,
  getContactParts,
  getFormattedFileName,
} from "@/data/defaultCv";
import { parseBoldSegments } from "@/lib/textFormat";

function renderPdfFormattedText(text: string): React.ReactNode {
  return parseBoldSegments(text).map((segment, index) =>
    segment.bold ? (
      <Text key={index} style={{ fontFamily: "Helvetica-Bold" }}>
        {segment.text}
      </Text>
    ) : (
      <React.Fragment key={index}>{segment.text}</React.Fragment>
    )
  );
}

const styles = StyleSheet.create({
  page: {
    paddingTop: 36,
    paddingBottom: 36,
    paddingHorizontal: 40,
    fontFamily: "Helvetica",
    fontSize: 10,
    lineHeight: 1.38,
    color: "#000000",
    backgroundColor: "#FFFFFF",
  },
  headerContainer: {
    alignItems: "center",
    marginBottom: 8,
  },
  fullName: {
    fontFamily: "Helvetica-Bold",
    fontSize: 16,
    textTransform: "uppercase",
    textAlign: "center",
    marginBottom: 4,
  },
  contactLine: {
    fontSize: 9.5,
    textAlign: "center",
    color: "#000000",
  },
  section: {
    marginTop: 10,
  },
  sectionHeading: {
    fontFamily: "Helvetica-Bold",
    fontSize: 10.5,
    textTransform: "uppercase",
    borderBottomWidth: 1,
    borderBottomColor: "#000000",
    paddingBottom: 2,
    marginBottom: 5,
  },
  entryBlock: {
    marginBottom: 6,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  leftBold: {
    fontFamily: "Helvetica-Bold",
    fontSize: 10,
    flex: 1,
    paddingRight: 8,
  },
  leftRegular: {
    fontFamily: "Helvetica",
    fontSize: 10,
    flex: 1,
    paddingRight: 8,
  },
  rightDate: {
    fontFamily: "Helvetica",
    fontSize: 9.5,
    textAlign: "right",
    flexShrink: 0,
  },
  italicSub: {
    fontFamily: "Helvetica-Oblique",
    fontSize: 9.8,
    marginTop: 1,
    marginBottom: 2,
  },
  paragraph: {
    fontSize: 9.8,
    textAlign: "justify",
  },
  bulletRow: {
    flexDirection: "row",
    marginTop: 1.5,
    paddingLeft: 6,
  },
  bulletDot: {
    width: 10,
    fontSize: 9.8,
  },
  bulletText: {
    flex: 1,
    fontSize: 9.8,
    textAlign: "justify",
  },
  skillRow: {
    marginBottom: 3,
    fontSize: 9.8,
    textAlign: "justify",
  },
  skillCategory: {
    fontFamily: "Helvetica-Bold",
  },
});

const CVPdfDocument: React.FC<{ data: CVData; lang: Language }> = ({
  data,
  lang,
}) => {
  const t = TRANSLATIONS[lang].cvTemplate;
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
    <Document
      title={getFormattedFileName(data.headline.fullName, "pdf", lang)}
      author={data.headline.fullName.trim() || t.candidateFallback}
    >
      <Page size="A4" style={styles.page}>
        {/* 1. Headline & Kontak */}
        <View style={styles.headerContainer}>
          <Text style={styles.fullName}>
            {data.headline.fullName.trim().toUpperCase()}
          </Text>
          {contactParts.length > 0 && (
            <Text style={styles.contactLine}>{contactParts.join(" | ")}</Text>
          )}
        </View>

        {/* 2. Summary (Mandatory) */}
        {Boolean(data.summary.trim()) && (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>{t.summary}</Text>
            <Text style={styles.paragraph}>
              {renderPdfFormattedText(data.summary.trim())}
            </Text>
          </View>
        )}

        {/* 3. Education */}
        {validEducation.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>{t.education}</Text>
            {validEducation.map((edu) => {
              const period = formatPeriodRange(
                edu.startDate,
                edu.endDate,
                edu.isCurrent,
                lang
              );
              return (
                <View key={edu.id} style={styles.entryBlock}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.leftBold}>
                      {edu.institutionAndMajor.trim()}
                    </Text>
                    {Boolean(period) && (
                      <Text style={styles.rightDate}>{period}</Text>
                    )}
                  </View>
                  {Boolean(edu.gpa.trim()) && (
                    <Text style={styles.italicSub}>
                      {t.gpaLabel}: {edu.gpa.trim()}
                    </Text>
                  )}
                  {Boolean(edu.relevantCoursework.trim()) && (
                    <Text style={styles.paragraph}>
                      <Text style={{ fontFamily: "Helvetica-Bold" }}>
                        {t.relevantCourseworkLabel}{" "}
                      </Text>
                      {edu.relevantCoursework.trim()}
                    </Text>
                  )}
                </View>
              );
            })}
          </View>
        )}

        {/* 4. Work Experience (+ Merged Organization) */}
        {combinedWork.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>{t.workExperience}</Text>
            {combinedWork.map((work) => {
              const period = formatPeriodRange(
                work.startDate,
                work.endDate,
                work.isCurrent,
                lang
              );
              return (
                <View key={work.id} style={styles.entryBlock}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.leftBold}>{work.company.trim()}</Text>
                    {Boolean(period) && (
                      <Text style={styles.rightDate}>{period}</Text>
                    )}
                  </View>
                  {Boolean(work.role.trim()) && (
                    <Text style={styles.italicSub}>{work.role.trim()}</Text>
                  )}
                  {work.bullets
                    .filter((b) => Boolean(b.trim()))
                    .map((bullet, idx) => (
                      <View key={idx} style={styles.bulletRow}>
                        <Text style={styles.bulletDot}>•</Text>
                        <Text style={styles.bulletText}>
                          {renderPdfFormattedText(bullet.trim())}
                        </Text>
                      </View>
                    ))}
                </View>
              );
            })}
          </View>
        )}

        {/* 5. Projects */}
        {data.config.projectsEnabled && validProjects.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>{t.projects}</Text>
            {validProjects.map((proj) => {
              const period = formatPeriodRange(
                proj.startDate,
                proj.endDate,
                proj.isCurrent,
                lang
              );
              return (
                <View key={proj.id} style={styles.entryBlock}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.leftBold}>{proj.name.trim()}</Text>
                    {Boolean(period) && (
                      <Text style={styles.rightDate}>{period}</Text>
                    )}
                  </View>
                  {proj.bullets
                    .filter((b) => Boolean(b.trim()))
                    .map((bullet, idx) => (
                      <View key={idx} style={styles.bulletRow}>
                        <Text style={styles.bulletDot}>•</Text>
                        <Text style={styles.bulletText}>
                          {renderPdfFormattedText(bullet.trim())}
                        </Text>
                      </View>
                    ))}
                </View>
              );
            })}
          </View>
        )}

        {/* 6. Organization Experience */}
        {data.config.organizationEnabled && validOrgs.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionHeading}>
                {t.organizationExperience}
              </Text>
              {validOrgs.map((org) => {
                const period = formatPeriodRange(
                  org.startDate,
                  org.endDate,
                  org.isCurrent,
                  lang
                );
                return (
                  <View key={org.id} style={styles.entryBlock}>
                    <View style={styles.rowBetween}>
                      <Text style={styles.leftBold}>
                        {org.organization.trim()}
                      </Text>
                      {Boolean(period) && (
                        <Text style={styles.rightDate}>{period}</Text>
                      )}
                    </View>
                    {Boolean(org.role.trim()) && (
                      <Text style={styles.italicSub}>{org.role.trim()}</Text>
                    )}
                    {org.bullets
                      .filter((b) => Boolean(b.trim()))
                      .map((bullet, idx) => (
                        <View key={idx} style={styles.bulletRow}>
                          <Text style={styles.bulletDot}>•</Text>
                          <Text style={styles.bulletText}>
                          {renderPdfFormattedText(bullet.trim())}
                        </Text>
                        </View>
                      ))}
                  </View>
                );
              })}
            </View>
          )}

        {/* 7. Competition Experience */}
        {data.config.competitionEnabled && validComps.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>
              {t.competitionExperience}
            </Text>
            {validComps.map((comp) => (
              <View key={comp.id} style={{ marginBottom: 3 }}>
                <View style={styles.rowBetween}>
                  <Text style={styles.leftRegular}>
                    {comp.achievementAndName.trim()}
                  </Text>
                  {Boolean(comp.year.trim()) && (
                    <Text style={styles.rightDate}>{comp.year.trim()}</Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* 8. Certification */}
        {data.config.certificationEnabled && validCerts.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>{t.certification}</Text>
            {validCerts.map((cert) => {
              const label = [cert.issuer.trim(), cert.name.trim()]
                .filter(Boolean)
                .join(" - ");
              return (
                <View key={cert.id} style={{ marginBottom: 3 }}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.leftRegular}>{label}</Text>
                    {Boolean(cert.date.trim()) && (
                      <Text style={styles.rightDate}>{cert.date.trim()}</Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* 9. Skills */}
        {data.config.skillsEnabled && validSkills.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>{t.skills}</Text>
            {validSkills.map((skill) => (
              <Text key={skill.id} style={styles.skillRow}>
                {Boolean(skill.category.trim()) && (
                  <Text style={styles.skillCategory}>
                    {skill.category.trim()}:{" "}
                  </Text>
                )}
                <Text>{skill.skills.trim()}</Text>
              </Text>
            ))}
          </View>
        )}
      </Page>
    </Document>
  );
};

export async function generateAndDownloadPdf(
  data: CVData,
  lang: Language = "id"
): Promise<void> {
  const blob = await pdf(<CVPdfDocument data={data} lang={lang} />).toBlob();
  saveAs(blob, getFormattedFileName(data.headline.fullName, "pdf", lang));
}
