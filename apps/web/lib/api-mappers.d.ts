import type { AnalysisFeedback, Job, ResumeData } from "@/lib/resume-types";
import type { ProfileData } from "@/lib/storage";
export type ApiUser = {
    id: string;
    clerkId: string;
    email: string;
    name?: string | null;
    imageUrl?: string | null;
    isPremium?: boolean;
};
export type ApiProfile = {
    id: string;
    userId: string;
    fullName: string;
    headline?: string | null;
    about?: string | null;
    email?: string | null;
    phone?: string | null;
    location?: string | null;
    links?: {
        github?: string | null;
        linkedin?: string | null;
        portfolio?: string | null;
        website?: string | null;
    };
    skills?: string[];
    education?: Array<{
        id?: string;
        institution: string;
        degree: string;
        fieldOfStudy?: string | null;
        startDate?: string | null;
        endDate?: string | null;
        isCurrent?: boolean;
        description?: string | null;
    }>;
    experience?: Array<{
        id?: string;
        company: string;
        title: string;
        location?: string | null;
        startDate?: string | null;
        endDate?: string | null;
        isCurrent?: boolean;
        description?: string | null;
    }>;
    projects?: Array<{
        id?: string;
        name: string;
        description?: string | null;
        url?: string | null;
        skills?: string[];
        startDate?: string | null;
        endDate?: string | null;
    }>;
};
export type ApiJob = {
    id: string;
    title: string;
    company: string;
    companyLogo?: string | null;
    location: string;
    workplaceType: string;
    jobType: string;
    salary?: string | null;
    experience?: string | null;
    category?: string | null;
    tags?: string[];
    description: string;
    responsibilities?: string[];
    requirements?: string[];
    benefits?: string[];
    featured?: boolean;
    source?: string | null;
    applyUrl?: string | null;
    postedAt: string;
    createdAt?: string;
    matchScore?: number;
};
export type ApiAnalysis = {
    id: string;
    overallScore: number;
    atsScore: number;
    impactScore: number;
    brevityScore: number;
    skillsScore: number;
    summary: string;
    insights?: Array<{
        category: string;
        title: string;
        detail: string;
        severity?: string;
    }>;
    extracted?: {
        fullName?: string | null;
        title?: string | null;
        skills?: string[];
    };
    createdAt: string;
};
export type ApiApplication = {
    id: string;
    userId: string;
    jobId: string;
    status: string;
    notes?: string | null;
    appliedAt?: string;
    job?: ApiJob;
};
export declare function mapApiAnalysisToFeedback(doc: ApiAnalysis): AnalysisFeedback;
export declare function resumeToAnalysisText(resume: ResumeData, rawText?: string): string;
export declare function mapApiJob(job: ApiJob): Job;
export declare function mapApiProfile(doc: ApiProfile): ProfileData;
export declare function toApiProfileBody(profile: ProfileData, userId: string): {
    userId: string;
    fullName: any;
    headline: any;
    about: any;
    email: any;
    phone: any;
    location: any;
    links: {
        github: any;
        linkedin: any;
        portfolio: any;
        website: null;
    };
    skills: any;
    education: any;
    experience: {
        company: any;
        title: any;
        location: any;
        startDate: null;
        endDate: null;
        isCurrent: boolean;
        description: any;
    }[];
    projects: any;
};
//# sourceMappingURL=api-mappers.d.ts.map