import { createHash } from "node:crypto";
import { Job } from "../schemas.js";
import { getScrapedJobs, SCRAPED_PROVIDERS, } from "../features/job-scrappings/main.js";
import { logger } from "./logger.js";
function makeExternalId(job) {
    const fallback = `${job.source}:${job.jobId || ""}:${job.applyUrl || job.jobUrl || ""}`;
    const raw = `${job.source}:${job.jobId || ""}`;
    if (job.source && job.jobId)
        return `ats:${raw}`;
    return `ats:hash:${createHash("sha256").update(fallback).digest("hex")}`;
}
function inferWorkplaceType(job) {
    const loc = job.location || "";
    if (job.remote || /\bremote\b/i.test(loc))
        return "remote";
    if (/\bhybrid\b/i.test(loc))
        return "hybrid";
    return "onsite";
}
function inferJobType(job) {
    const text = `${job.employmentType || ""} ${job.title || ""}`;
    if (/\bintern/i.test(text))
        return "internship";
    if (/\bpart[\s_-]*time\b/i.test(text))
        return "part_time";
    if (/\b(contract|temp|freelance)\b/i.test(text))
        return "contract";
    return "full_time";
}
function inferCategory(job) {
    const hay = `${job.department || ""} ${job.team || ""} ${job.title || ""}`;
    if (/full[\s-]?stack/i.test(hay))
        return "Full Stack";
    if (/front[\s-]?end|react|next\.?js|\bui\b/i.test(hay))
        return "Frontend";
    if (/back[\s-]?end|distributed|systems|platform/i.test(hay))
        return "Backend";
    if (/devops|cloud|\bsre\b|infra|kubernetes|security/i.test(hay))
        return "DevOps/Cloud";
    if (/mobile|\bios\b|android/i.test(hay))
        return "Mobile";
    if (/design|product|\bux\b/i.test(hay))
        return "Design/Product";
    if (/\bai\b|\bml\b|machine learning|\bdata\b|\bllm\b/i.test(hay))
        return "AI/ML";
    return job.department || job.team || null;
}
function toJobInsert(job) {
    const location = job.location || "India";
    const tags = Array.from(new Set([job.department, job.team, job.source]
        .filter((v) => Boolean(v && v.trim()))
        .map((v) => v.trim())));
    const postedAt = new Date(job.publishedAt);
    const resolvedPostedAt = Number.isNaN(postedAt.getTime()) ? new Date() : postedAt;
    return {
        externalId: makeExternalId(job),
        source: job.source || null,
        applyUrl: job.applyUrl || job.jobUrl || null,
        title: job.title,
        company: job.company,
        companyLogo: job.companyLogo || null,
        location,
        workplaceType: inferWorkplaceType(job),
        jobType: inferJobType(job),
        salary: job.compensationSummary || null,
        experience: null,
        category: inferCategory(job),
        tags,
        description: (job.description || "").trim() ||
            `${job.title} at ${job.company} (${location}).`,
        responsibilities: [],
        requirements: [],
        benefits: [`Source: ${job.source}`],
        featured: false,
        status: "active",
        postedAt: resolvedPostedAt,
    };
}
let inFlightSync = null;
export async function syncAtsJobsToDatabase(options) {
    if (!inFlightSync) {
        inFlightSync = (async () => {
            const scraped = await getScrapedJobs({ forceRefresh: options?.forceRefresh ?? true });
            let inserted = 0;
            for (const job of scraped) {
                const toInsert = toJobInsert(job);
                const result = await Job.updateOne({ externalId: toInsert.externalId }, { $setOnInsert: toInsert }, { upsert: true });
                if (result.upsertedCount > 0)
                    inserted += 1;
            }
            return {
                fetched: scraped.length,
                inserted,
                sources: [...SCRAPED_PROVIDERS],
            };
        })().finally(() => {
            inFlightSync = null;
        });
    }
    return inFlightSync;
}
export function startPeriodicAtsJobSync() {
    const intervalMinutes = Number(process.env.JOB_SCRAPE_INTERVAL_MINUTES || 30);
    const safeIntervalMinutes = Number.isFinite(intervalMinutes) && intervalMinutes > 0
        ? intervalMinutes
        : 30;
    const intervalMs = safeIntervalMinutes * 60 * 1000;
    const run = async () => {
        try {
            const result = await syncAtsJobsToDatabase({ forceRefresh: true });
            logger.info({ result }, "ATS periodic sync completed");
        }
        catch (error) {
            logger.error({ error }, "ATS periodic sync failed");
        }
    };
    setInterval(() => {
        void run();
    }, intervalMs);
    logger.info({ intervalMinutes: safeIntervalMinutes }, "ATS periodic sync started");
}
