import type { Provider } from 'ats-jobs';
export type CompanyBoard = {
    company: string;
    provider: Provider;
    slug: string;
    domain: string;
    logoUrl?: string;
};
/** Top 50 verified ATS company boards for initial India job scraping. */
export declare const COMPANIES: CompanyBoard[];
//# sourceMappingURL=companies.d.ts.map