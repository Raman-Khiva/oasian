import { Job } from "../schemas.js";
import { fetchAllProviderJobs } from "./job-providers.js";
const STALE_MS = 1000 * 60 * 60 * 6; // 6 hours
export async function syncJobsFromProviders() {
    const jobs = await fetchAllProviderJobs();
    let upserted = 0;
    for (const job of jobs) {
        await Job.findOneAndUpdate({ externalId: job.externalId }, {
            ...job,
            status: "active",
        }, { upsert: true, new: true, setDefaultsOnInsert: true });
        upserted += 1;
    }
    return { fetched: jobs.length, upserted, sources: ["remotive", "jobicy"] };
}
export async function ensureJobsFresh(minCount = 8) {
    const [count, newest] = await Promise.all([
        Job.countDocuments({ status: "active" }),
        Job.findOne({ status: "active" }).sort({ updatedAt: -1 }).select({ updatedAt: 1 }).lean(),
    ]);
    const stale = !newest?.updatedAt || Date.now() - new Date(newest.updatedAt).getTime() > STALE_MS;
    if (count >= minCount && !stale) {
        return { synced: false, count };
    }
    const result = await syncJobsFromProviders();
    const nextCount = await Job.countDocuments({ status: "active" });
    return { synced: true, count: nextCount, ...result };
}
