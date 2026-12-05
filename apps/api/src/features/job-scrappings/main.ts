import { pathToFileURL } from 'node:url';
import { getJobs, type Job } from 'ats-jobs';
import { COMPANIES, type CompanyBoard } from './companies.js';

export { COMPANIES, type CompanyBoard };

export type ScrapedJobWithLogo = Job & {
    companyLogo: string | null;
};

export const SCRAPED_PROVIDERS = Array.from(new Set(COMPANIES.map((c) => c.provider)));

export const getLogoUrl = (domain: string) =>
    `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;

const INDIA_LOCATION = /\b(india|bengaluru|bangalore|hyderabad|pune|mumbai|delhi|ncr|gurugram|gurgaon|noida|chennai|kolkata)\b/i;
const MAX_AGE_DAYS = 15;
const MAX_AGE_MS = 1000 * 60 * 60 * 24 * MAX_AGE_DAYS;
const SCRAPE_BATCH_SIZE = 10;
const BOARD_TIMEOUT_MS = 15000;

const CACHE_TTL_MS = 1000 * 60 * 15; // 15 minutes
let cachedJobs: ScrapedJobWithLogo[] | null = null;
let cachedAt = 0;
let inFlightScrape: Promise<ScrapedJobWithLogo[]> | null = null;

function isIndiaLocation(location: string | null | undefined): boolean {
    const value = location || '';
    return INDIA_LOCATION.test(value) || /,\s*IN\b/.test(value);
}

function isWithinLastDays(publishedAt: string, nowMs: number, maxAgeMs = MAX_AGE_MS): boolean {
    const ts = new Date(publishedAt).getTime();
    return !Number.isNaN(ts) && nowMs - ts <= maxAgeMs;
}

/** Fetches India-located roles posted in the last 15 days across configured ATS boards. */
export async function fetchIndiaJobsFromBoards(): Promise<ScrapedJobWithLogo[]> {
    const collected: ScrapedJobWithLogo[] = [];

    for (let i = 0; i < COMPANIES.length; i += SCRAPE_BATCH_SIZE) {
        const batch = COMPANIES.slice(i, i + SCRAPE_BATCH_SIZE);
        const settled = await Promise.allSettled(
            batch.map(async ({ company, provider, slug, domain, logoUrl }) => {
                const jobs = await getJobs(provider, slug, { company, timeoutMs: BOARD_TIMEOUT_MS });
                const companyLogo = logoUrl ?? (domain ? getLogoUrl(domain) : null);
                return jobs.map((job) => ({ ...job, companyLogo }));
            })
        );

        for (const res of settled) {
            if (res.status === 'fulfilled') {
                collected.push(...res.value);
            }
        }
    }

    const nowMs = Date.now();
    return collected
        .filter((job) => isIndiaLocation(job.location) && isWithinLastDays(job.publishedAt, nowMs))
        .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
}

/** Returns cached India jobs from ATS boards, refreshing in-memory when stale or forced. */
export async function getScrapedJobs(options?: { forceRefresh?: boolean }): Promise<ScrapedJobWithLogo[]> {
    const now = Date.now();
    const fresh = cachedJobs !== null && now - cachedAt < CACHE_TTL_MS;
    if (!options?.forceRefresh && fresh) {
        return cachedJobs!;
    }

    if (!inFlightScrape) {
        inFlightScrape = fetchIndiaJobsFromBoards()
            .then((jobs) => {
                if (jobs.length > 0) {
                    cachedJobs = jobs;
                    cachedAt = Date.now();
                    return jobs;
                }
                return cachedJobs ?? jobs;
            })
            .finally(() => {
                inFlightScrape = null;
            });
    }

    return inFlightScrape;
}

const isDirectRun =
    Boolean(process.argv[1]) &&
    import.meta.url === pathToFileURL(process.argv[1]!).href;

if (isDirectRun) {
    const indiaJobs = await fetchIndiaJobsFromBoards();
    console.log(`Total India roles: ${indiaJobs.length}`);
    console.table(
        indiaJobs.map(({ company, companyLogo, title, location, applyUrl, jobUrl }) => ({
            company,
            companyLogo,
            title,
            location,
            url: applyUrl || jobUrl,
        }))
    );
}
