export declare const SEED_JOBS: {
    id: string;
    title: string;
    company: string;
    companyLogo: string;
    companyColor: string;
    location: string;
    workplaceType: string;
    jobType: string;
    salary: string;
    experience: string;
    category: string;
    tags: string[];
    postedDate: string;
    featured: boolean;
    department: string;
    applicantCount: number;
    description: string;
    responsibilities: string[];
    requirements: string[];
    benefits: string[];
}[];
export declare const SEED_PROFILE: {
    name: string;
    title: string;
    location: string;
    company: string;
    about: string;
    skills: string[];
    email: string;
    phone: string;
    portfolio: string;
    experience: {
        id: number;
        role: string;
        company: string;
        companyColor: string;
        dates: string;
        description: string;
    }[];
    education: {
        id: number;
        degree: string;
        school: string;
        dates: string;
    }[];
};
export declare const SEED_RESUME: {
    versionNumber: number;
    versionName: string;
    isCurrent: boolean;
    fullName: string;
    title: string;
    email: string;
    phone: string;
    location: string;
    portfolio: string;
    linkedin: string;
    github: string;
    summary: string;
    skills: string[];
    experience: {
        id: string;
        role: string;
        company: string;
        location: string;
        dates: string;
        current: boolean;
        bullets: string[];
    }[];
    education: {
        id: string;
        degree: string;
        school: string;
        location: string;
        dates: string;
        gpa: string;
    }[];
    projects: {
        id: string;
        name: string;
        description: string;
        techStack: string[];
        link: string;
    }[];
    certifications: string[];
};
export declare function main(): Promise<void>;
//# sourceMappingURL=seed.d.ts.map