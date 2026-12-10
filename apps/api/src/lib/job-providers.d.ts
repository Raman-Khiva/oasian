/** Free public job feeds (no API key). Attribution required per provider terms. */
export type NormalizedJob = {
    externalId: string;
    source: "remotive" | "jobicy";
    applyUrl: string;
    title: string;
    company: string;
    companyLogo: string | null;
    location: string;
    workplaceType: "remote" | "hybrid" | "onsite";
    jobType: "full_time" | "part_time" | "internship" | "contract";
    salary: string | null;
    experience: string | null;
    category: string | null;
    tags: string[];
    description: string;
    responsibilities: string[];
    requirements: string[];
    benefits: string[];
    featured: boolean;
    postedAt: Date;
};
export declare function fetchRemotiveJobs(limit?: number): Promise<NormalizedJob[]>;
export declare function fetchJobicyJobs(count?: number): Promise<NormalizedJob[]>;
export declare function fetchAllProviderJobs(): Promise<NormalizedJob[]>;
//# sourceMappingURL=job-providers.d.ts.map