import { type Job } from 'ats-jobs';
import { COMPANIES, type CompanyBoard } from './companies.js';
export { COMPANIES, type CompanyBoard };
export type ScrapedJobWithLogo = Job & {
    companyLogo: string | null;
};
export declare const SCRAPED_PROVIDERS: import("ats-jobs").Provider[];
export declare const getLogoUrl: (domain: string) => string;
/** Fetches India-located roles posted in the last 15 days across configured ATS boards. */
export declare function fetchIndiaJobsFromBoards(): Promise<ScrapedJobWithLogo[]>;
/** Returns cached India jobs from ATS boards, refreshing in-memory when stale or forced. */
export declare function getScrapedJobs(options?: {
    forceRefresh?: boolean;
}): Promise<ScrapedJobWithLogo[]>;
//# sourceMappingURL=main.d.ts.map