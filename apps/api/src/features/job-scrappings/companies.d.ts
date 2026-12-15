import type { Provider } from 'ats-jobs';
export type CompanyBoard = {
    company: string;
    provider: Provider;
    slug: string;
    domain?: string;
    logoUrl?: string;
};
/** Verified ATS company boards targeted for India job scraping. */
export declare const COMPANIES: CompanyBoard[];
//# sourceMappingURL=companies.d.ts.map