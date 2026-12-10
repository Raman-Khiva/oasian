import { ResumeData } from "./resume-types";
export interface ProfileExperience {
    id: number | string;
    role: string;
    company: string;
    companyColor?: string;
    location?: string;
    dates: string;
    description: string;
    isInternship?: boolean;
}
export interface ProfileEducation {
    id: number | string;
    degree: string;
    school: string;
    stream?: string;
    dates: string;
    performance?: string;
}
export interface ProfileProject {
    id: number | string;
    name: string;
    techStack: string[];
    link?: string;
    dates?: string;
    description: string;
}
export interface ProfileTraining {
    id: number | string;
    program: string;
    organization: string;
    dates?: string;
    credentialUrl?: string;
    description?: string;
}
export interface ProfileResponsibility {
    id: number | string;
    title: string;
    organization?: string;
    description: string;
}
export interface ProfileAccomplishment {
    id: number | string;
    title: string;
    description: string;
}
export interface ProfileSkillItem {
    id?: string;
    name: string;
    level: "Beginner" | "Intermediate" | "Advanced";
}
export interface ProfileData {
    name: string;
    title: string;
    location: string;
    company: string;
    about: string;
    experience: ProfileExperience[];
    internships: ProfileExperience[];
    education: ProfileEducation[];
    projects: ProfileProject[];
    trainings: ProfileTraining[];
    responsibilities: ProfileResponsibility[];
    accomplishments: ProfileAccomplishment[];
    skillsList: ProfileSkillItem[];
    personal: {
        email: string;
        phone: string;
        portfolio: string;
        github?: string;
        linkedin?: string;
        city?: string;
    };
    skills: string;
    syncedWithResumeId?: string;
    lastSyncedAt?: string;
}
export declare const EMPTY_PROFILE: ProfileData;
export declare const DEFAULT_PROFILE: ProfileData;
export interface ProfileCompletenessResult {
    score: number;
    isComplete: boolean;
    hasName: boolean;
    missingItems: Array<{
        id: string;
        label: string;
        actionModal?: string;
    }>;
}
export declare function calculateProfileCompleteness(profile: ProfileData): ProfileCompletenessResult;
export declare function getStoredProfile(): ProfileData;
export declare function saveStoredProfile(profile: ProfileData): void;
export declare function getStoredResume(): ResumeData | null;
export declare function saveStoredResume(resume: ResumeData): void;
export declare function getStoredResumeVersions(): ResumeData[];
export declare function saveStoredResumeVersions(versions: ResumeData[]): void;
/**
 * Synchronize resume into the Profile Section
 */
export declare function syncResumeToProfile(resume: ResumeData): ProfileData;
/**
 * Synchronize profile into a ResumeData object
 */
export declare function syncProfileToResume(profile: ProfileData): ResumeData;
export declare function getSavedJobIds(): string[];
export declare function toggleSaveJobId(jobId: string): string[];
export interface JobApplication {
    jobId: string;
    jobTitle: string;
    company: string;
    resumeVersion: string;
    appliedAt: string;
}
export declare function getJobApplications(): JobApplication[];
export declare function removeJobApplication(jobId: string): JobApplication[];
export declare function addJobApplication(app: JobApplication): JobApplication[];
//# sourceMappingURL=storage.d.ts.map