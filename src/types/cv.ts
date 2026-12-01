export interface HeadlineContact {
  fullName: string;
  phone: string;
  email: string;
  linkedin: string;
  portfolio: string;
}

export interface WorkExperienceItem {
  id: string;
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  institutionAndMajor: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  gpa: string;
  relevantCoursework: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  bullets: string[];
}

export interface OrganizationItem {
  id: string;
  organization: string;
  role: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  bullets: string[];
}

export interface CompetitionItem {
  id: string;
  achievementAndName: string;
  year: string;
}

export interface CertificationItem {
  id: string;
  issuer: string;
  name: string;
  date: string;
}

export interface SkillGroupItem {
  id: string;
  category: string;
  skills: string;
}

export interface OptionalSectionsConfig {
  projectsEnabled: boolean;
  organizationEnabled: boolean;
  mergeOrganizationIntoWork: boolean;
  competitionEnabled: boolean;
  certificationEnabled: boolean;
  skillsEnabled: boolean;
}

export interface CVData {
  headline: HeadlineContact;
  summary: string;
  education: EducationItem[];
  workExperience: WorkExperienceItem[];
  projects: ProjectItem[];
  organizationExperience: OrganizationItem[];
  competitionExperience: CompetitionItem[];
  certifications: CertificationItem[];
  skills: SkillGroupItem[];
  config: OptionalSectionsConfig;
}

export interface ValidationErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  summary?: string;
  workExperience?: string;
  workItems?: Record<string, { company?: string; role?: string }>;
  education?: string;
  educationItems?: Record<string, { institutionAndMajor?: string }>;
}
