import { Job } from "../schemas.js"
import { fetchAllProviderJobs } from "./job-providers.js"
import { logger } from "./logger.js"

const STALE_MS = 1000 * 60 * 60 * 6 // 6 hours

export async function syncJobsFromProviders() {
  const jobs = await fetchAllProviderJobs()
  let upserted = 0

  for (const job of jobs) {
    await Job.findOneAndUpdate(
      { externalId: job.externalId },
      {
        ...job,
        status: "active",
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    )
    upserted += 1
  }

  return {
    fetched: jobs.length,
    upserted,
    sources: Array.from(new Set(jobs.map((job) => job.source))),
  }
}

/** Pulls the free job feeds on startup and on an interval. */
export function startPeriodicProviderSync() {
  const minutes = Number(process.env.JOB_PROVIDER_SYNC_INTERVAL_MINUTES || 60)
  const safeMinutes = Number.isFinite(minutes) && minutes > 0 ? minutes : 60

  const run = async () => {
    try {
      const result = await syncJobsFromProviders()
      logger.info({ result }, "Provider job sync completed")
    } catch (error) {
      logger.error({ error }, "Provider job sync failed")
    }
  }

  void run()
  setInterval(() => void run(), safeMinutes * 60 * 1000)
  logger.info(
    {
      intervalMinutes: safeMinutes,
      indiaFeeds: {
        adzuna: Boolean(process.env.ADZUNA_APP_ID && process.env.ADZUNA_APP_KEY),
        jooble: Boolean(process.env.JOOBLE_API_KEY),
        careerjet: Boolean(process.env.CAREERJET_AFFID),
      },
    },
    "Provider job sync started",
  )
}

export async function ensureJobsFresh(minCount = 8) {
  const [count, newest] = await Promise.all([
    Job.countDocuments({ status: "active" }),
    Job.findOne({ status: "active" }).sort({ updatedAt: -1 }).select({ updatedAt: 1 }).lean(),
  ])

  const stale =
    !newest?.updatedAt || Date.now() - new Date(newest.updatedAt).getTime() > STALE_MS

  if (count >= minCount && !stale) {
    return { synced: false, count }
  }

  const result = await syncJobsFromProviders()
  const nextCount = await Job.countDocuments({ status: "active" })
  return { synced: true, count: nextCount, ...result }
}
