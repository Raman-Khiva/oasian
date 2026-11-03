import express, { Request, Response } from "express"
import cors from "cors"
import mongoose from "mongoose"
import { logger } from "./lib/logger.js"
import { pinoHttp } from "pino-http"
import {
  User,
  Profile,
  ResumeAnalysis,
  Job,
  Application,
} from "./schemas.js"
import { requireUserId } from "./middleware/auth.js"
import { analyzeResumeText } from "./lib/resume-analyzer.js"
import { ensureJobsFresh, syncJobsFromProviders } from "./lib/job-sync.js"
import {
  GetMeResponse,
  ClerkWebhookBody,
  ClerkWebhookResponse,
  GetProfileResponse,
  UpsertProfileBody,
  UpsertProfileResponse,
  PatchProfileBody,
  PatchProfileResponse,
  ListAnalysesResponse,
  AnalyzeResumeBody,
  AnalyzeResumeResponse,
  GetAnalysisParams,
  GetAnalysisResponse,
  ListJobsQueryParams,
  ListJobsResponse,
  GetJobParams,
  GetJobResponse,
  GetRecommendationsResponse,
  ListApplicationsQueryParams,
  ListApplicationsResponse,
  CreateApplicationBody,
  CreateApplicationResponse,
  UpdateApplicationParams,
  UpdateApplicationBody,
  UpdateApplicationResponse,
  DeleteApplicationParams,
} from "@oasian/api-contract/generated/zod"

const app = express()
app.use(cors({ origin: true, credentials: true }))
app.use(express.json({ limit: "2mb" }))
app.use(pinoHttp({ logger }))

function iso(d: Date | string | undefined | null) {
  if (!d) return new Date().toISOString()
  return new Date(d).toISOString()
}

function mapUser(doc: any) {
  return {
    id: String(doc._id),
    clerkId: doc.clerkId,
    email: doc.email,
    name: doc.name ?? null,
    imageUrl: doc.imageUrl ?? null,
    createdAt: iso(doc.createdAt),
    updatedAt: iso(doc.updatedAt),
  }
}

function mapSubdocs(items: any[] | undefined) {
  return (items || []).map((item) => ({
    ...item,
    id: item.id ? String(item.id) : item._id ? String(item._id) : undefined,
  }))
}

function mapProfile(doc: any) {
  return {
    id: String(doc._id),
    userId: String(doc.userId),
    fullName: doc.fullName,
    headline: doc.headline ?? null,
    about: doc.about ?? null,
    email: doc.email ?? null,
    phone: doc.phone ?? null,
    location: doc.location ?? null,
    links: doc.links || {},
    skills: doc.skills || [],
    education: mapSubdocs(doc.education),
    experience: mapSubdocs(doc.experience),
    projects: mapSubdocs(doc.projects),
    createdAt: iso(doc.createdAt),
    updatedAt: iso(doc.updatedAt),
  }
}

function mapAnalysis(doc: any) {
  return {
    id: String(doc._id),
    userId: String(doc.userId),
    source: doc.source,
    fileName: doc.fileName ?? null,
    overallScore: doc.overallScore,
    atsScore: doc.atsScore,
    impactScore: doc.impactScore,
    brevityScore: doc.brevityScore,
    skillsScore: doc.skillsScore,
    summary: doc.summary,
    insights: mapSubdocs(doc.insights),
    extracted: doc.extracted || undefined,
    createdAt: iso(doc.createdAt),
  }
}

function mapJob(doc: any) {
  return {
    id: String(doc._id),
    title: doc.title,
    company: doc.company,
    companyLogo: doc.companyLogo ?? null,
    location: doc.location,
    workplaceType: doc.workplaceType,
    jobType: doc.jobType,
    salary: doc.salary ?? null,
    experience: doc.experience ?? null,
    category: doc.category ?? null,
    tags: doc.tags || [],
    description: doc.description,
    responsibilities: doc.responsibilities || [],
    requirements: doc.requirements || [],
    benefits: doc.benefits || [],
    featured: doc.featured ?? false,
    status: doc.status,
    source: doc.source ?? null,
    applyUrl: doc.applyUrl ?? null,
    postedAt: iso(doc.postedAt),
    createdAt: iso(doc.createdAt),
    updatedAt: iso(doc.updatedAt),
  }
}

function mapApplication(doc: any) {
  const job = doc.jobId && typeof doc.jobId === "object" && doc.jobId._id
    ? mapJob(doc.jobId)
    : undefined
  return {
    id: String(doc._id),
    userId: String(doc.userId),
    jobId: String(doc.jobId?._id || doc.jobId),
    job,
    status: doc.status,
    notes: doc.notes ?? null,
    appliedAt: iso(doc.appliedAt),
    createdAt: iso(doc.createdAt),
    updatedAt: iso(doc.updatedAt),
  }
}

// health route
app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ health: 100, message: "server health is full." })
})

// auth routes

// sync clerk user → mongo (returns mongo user id for the client)
app.post("/v1/auth/sync", async (req: Request, res: Response) => {
  try {
    const clerkId = String(req.body?.clerkId || "")
    const email = String(req.body?.email || "")
    if (!clerkId || !email) {
      return res.status(400).json({ error: "validation_error", message: "clerkId and email required" })
    }
    const doc = await User.findOneAndUpdate(
      { clerkId },
      {
        clerkId,
        email,
        name: req.body?.name ?? null,
        imageUrl: req.body?.imageUrl ?? null,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).lean()
    return res.status(200).json(mapUser(doc))
  } catch (err: any) {
    return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" })
  }
})

// get me route
app.get("/v1/me", requireUserId, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!
    const doc = await User.findById(userId).lean()
    if (!doc) {
      return res.status(404).json({ error: "not_found", message: "User not found" })
    }
    const data = GetMeResponse.parse(mapUser(doc))
    return res.status(200).json(data)
  } catch (err: any) {
    if (err?.name === "ZodError") {
      return res.status(400).json({ error: "validation_error", message: err.message })
    }
    return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" })
  }
})

// clerk webhook route
app.post("/v1/webhooks/clerk", async (req: Request, res: Response) => {
  try {
    const body = ClerkWebhookBody.parse(req.body)
    const eventType = String((body as any).type || "")
    const data = (body.data || body) as any
    const clerkId = String(data.id || data.clerkId || "")

    if (eventType === "user.deleted") {
      if (!clerkId) {
        return res.status(400).json({ error: "validation_error", message: "clerkId required" })
      }
      await User.deleteOne({ clerkId })
      const dataOut = ClerkWebhookResponse.parse({ ok: true as const })
      return res.status(200).json(dataOut)
    }

    const email =
      data.email_addresses?.[0]?.email_address ||
      data.email ||
      ""
    if (!clerkId || !email) {
      return res.status(400).json({ error: "validation_error", message: "clerkId and email required" })
    }
    await User.findOneAndUpdate(
      { clerkId },
      {
        clerkId,
        email,
        name: data.first_name
          ? `${data.first_name}${data.last_name ? ` ${data.last_name}` : ""}`
          : data.name ?? null,
        imageUrl: data.image_url || data.imageUrl || null,
      },
      { upsert: true, new: true },
    )
    const dataOut = ClerkWebhookResponse.parse({ ok: true as const })
    return res.status(200).json(dataOut)
  } catch (err: any) {
    if (err?.name === "ZodError") {
      return res.status(400).json({ error: "validation_error", message: err.message })
    }
    return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" })
  }
})

// profile routes

// get profile route
app.get("/v1/profile", requireUserId, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!
    const doc = await Profile.findOne({ userId: userId }).lean()
    if (!doc) {
      return res.status(404).json({ error: "not_found", message: "Profile not found" })
    }
    const data = GetProfileResponse.parse(mapProfile(doc))
    return res.status(200).json(data)
  } catch (err: any) {
    if (err?.name === "ZodError") {
      return res.status(400).json({ error: "validation_error", message: err.message })
    }
    return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" })
  }
})

// put profile route
app.put("/v1/profile", requireUserId, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!
    const body = UpsertProfileBody.parse(req.body)
    if (!body.fullName) {
      return res.status(400).json({ error: "validation_error", message: "fullName is required" })
    }
    const doc = await Profile.findOneAndUpdate(
      { userId: userId },
      { userId: userId, ...body },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).lean()
    const data = UpsertProfileResponse.parse(mapProfile(doc))
    return res.status(200).json(data)
  } catch (err: any) {
    if (err?.name === "ZodError") {
      return res.status(400).json({ error: "validation_error", message: err.message })
    }
    return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" })
  }
})

// patch profile route
app.patch("/v1/profile", requireUserId, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!
    const body = PatchProfileBody.parse(req.body)
    const doc = await Profile.findOneAndUpdate(
      { userId: userId },
      { $set: body },
      { new: true },
    ).lean()
    if (!doc) {
      return res.status(404).json({ error: "not_found", message: "Profile not found" })
    }
    const data = PatchProfileResponse.parse(mapProfile(doc))
    return res.status(200).json(data)
  } catch (err: any) {
    if (err?.name === "ZodError") {
      return res.status(400).json({ error: "validation_error", message: err.message })
    }
    return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" })
  }
})

// analyser routes

// list analyses route
app.get("/v1/analyses", requireUserId, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!
    const docs = await ResumeAnalysis.find({ userId: userId })
      .sort({ createdAt: -1 })
      .lean()
    const data = ListAnalysesResponse.parse({ items: docs.map(mapAnalysis) })
    return res.status(200).json(data)
  } catch (err: any) {
    if (err?.name === "ZodError") {
      return res.status(400).json({ error: "validation_error", message: err.message })
    }
    return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" })
  }
})

// analyze resume route
app.post("/v1/analyses", requireUserId, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!
    const body = AnalyzeResumeBody.parse(req.body)
    const analysis = analyzeResumeText(body.text)
    const created = await ResumeAnalysis.create({
      userId: userId,
      source: "text",
      fileName: null,
      overallScore: analysis.overallScore,
      atsScore: analysis.atsScore,
      impactScore: analysis.impactScore,
      brevityScore: analysis.brevityScore,
      skillsScore: analysis.skillsScore,
      summary: analysis.summary,
      insights: analysis.insights,
      extracted: analysis.extracted,
    })
    const data = AnalyzeResumeResponse.parse(mapAnalysis(created.toObject()))
    return res.status(201).json(data)
  } catch (err: any) {
    if (err?.name === "ZodError") {
      return res.status(400).json({ error: "validation_error", message: err.message })
    }
    return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" })
  }
})

// get analysis route
app.get("/v1/analyses/:analysisId", requireUserId, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!
    const params = GetAnalysisParams.parse(req.params)
    const doc = await ResumeAnalysis.findOne({
      _id: params.analysisId,
      userId: userId,
    }).lean()
    if (!doc) {
      return res.status(404).json({ error: "not_found", message: "Analysis not found" })
    }
    const data = GetAnalysisResponse.parse(mapAnalysis(doc))
    return res.status(200).json(data)
  } catch (err: any) {
    if (err?.name === "ZodError") {
      return res.status(400).json({ error: "validation_error", message: err.message })
    }
    return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" })
  }
})

// jobs routes

// sync jobs from free providers (Remotive + Jobicy)
app.post("/v1/jobs/sync", async (_req: Request, res: Response) => {
  try {
    const result = await syncJobsFromProviders()
    return res.status(200).json({ ok: true as const, ...result })
  } catch (err: any) {
    return res.status(500).json({ error: "internal_error", message: err?.message || "Sync failed" })
  }
})

// list jobs route
app.get("/v1/jobs", async (req: Request, res: Response) => {
  try {
    await ensureJobsFresh().catch((err) => {
      console.warn("[jobs] auto-sync warning:", err?.message || err)
    })
    const raw = {
      q: typeof req.query.q === "string" ? req.query.q : undefined,
      location: typeof req.query.location === "string" ? req.query.location : undefined,
      category: typeof req.query.category === "string" ? req.query.category : undefined,
      workplaceType: req.query.workplaceType
        ? ([] as string[]).concat(req.query.workplaceType as any)
        : undefined,
      jobType: req.query.jobType
        ? ([] as string[]).concat(req.query.jobType as any)
        : undefined,
      page: req.query.page ? Number(req.query.page) : 1,
      pageSize: req.query.pageSize ? Number(req.query.pageSize) : 20,
    }
    const query = ListJobsQueryParams.parse(raw)
    const filter: any = { status: "active" }
    if (query.q) {
      filter.$or = [
        { title: { $regex: query.q, $options: "i" } },
        { company: { $regex: query.q, $options: "i" } },
        { description: { $regex: query.q, $options: "i" } },
      ]
    }
    if (query.location) filter.location = { $regex: query.location, $options: "i" }
    if (query.category) filter.category = query.category
    if (query.workplaceType?.length) filter.workplaceType = { $in: query.workplaceType }
    if (query.jobType?.length) filter.jobType = { $in: query.jobType }

    const skip = (query.page - 1) * query.pageSize
    const [docs, total] = await Promise.all([
      Job.find(filter).sort({ postedAt: -1 }).skip(skip).limit(query.pageSize).lean(),
      Job.countDocuments(filter),
    ])
    const data = ListJobsResponse.parse({
      items: docs.map(mapJob),
      total,
      page: query.page,
      pageSize: query.pageSize,
    })
    return res.status(200).json(data)
  } catch (err: any) {
    if (err?.name === "ZodError") {
      return res.status(400).json({ error: "validation_error", message: err.message })
    }
    return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" })
  }
})

// get job route
app.get("/v1/jobs/:jobId", async (req: Request, res: Response) => {
  try {
    const params = GetJobParams.parse(req.params)
    const doc = await Job.findById(params.jobId).lean()
    if (!doc) {
      return res.status(404).json({ error: "not_found", message: "Job not found" })
    }
    const data = GetJobResponse.parse(mapJob(doc))
    return res.status(200).json(data)
  } catch (err: any) {
    if (err?.name === "ZodError") {
      return res.status(400).json({ error: "validation_error", message: err.message })
    }
    return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" })
  }
})

// get recommendations route
app.get("/v1/recommendations", requireUserId, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!
    await ensureJobsFresh().catch(() => {})
    const [profile, latestAnalysis, jobs] = await Promise.all([
      Profile.findOne({ userId }).lean(),
      ResumeAnalysis.findOne({ userId }).sort({ createdAt: -1 }).lean(),
      Job.find({ status: "active" }).sort({ postedAt: -1 }).limit(40).lean(),
    ])
    const skillSet = new Set(
      [
        ...(profile?.skills || []),
        ...(latestAnalysis?.extracted?.skills || []),
      ].map((s) => String(s).toLowerCase()),
    )
    const ranked = jobs
      .map((job) => {
        const hay = `${job.title} ${job.category || ""} ${(job.tags || []).join(" ")} ${job.description}`
          .toLowerCase()
        let hits = 0
        for (const skill of skillSet) {
          if (skill.length > 1 && hay.includes(skill)) hits += 1
        }
        const matchScore = Math.min(98, hits === 0 ? 35 : 45 + hits * 8)
        return { job, matchScore }
      })
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 4)

    const data = GetRecommendationsResponse.parse({
      items: ranked.map(({ job, matchScore }) => ({ ...mapJob(job), matchScore })),
    })
    return res.status(200).json(data)
  } catch (err: any) {
    if (err?.name === "ZodError") {
      return res.status(400).json({ error: "validation_error", message: err.message })
    }
    return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" })
  }
})

// applications routes

// list applications route
app.get("/v1/applications", requireUserId, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!
    const statusRaw = req.query.status
      ? ([] as string[]).concat(req.query.status as any)
      : undefined
    const query = ListApplicationsQueryParams.parse({ status: statusRaw })
    const filter: any = { userId: userId }
    if (query.status?.length) filter.status = { $in: query.status }
    const docs = await Application.find(filter)
      .populate("jobId")
      .sort({ updatedAt: -1 })
      .lean()
    const items = docs.map(mapApplication)
    const countsByStatus: Record<string, number> = {}
    for (const item of items) {
      countsByStatus[item.status] = (countsByStatus[item.status] || 0) + 1
    }
    const data = ListApplicationsResponse.parse({ items, countsByStatus })
    return res.status(200).json(data)
  } catch (err: any) {
    if (err?.name === "ZodError") {
      return res.status(400).json({ error: "validation_error", message: err.message })
    }
    return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" })
  }
})

// create application route
app.post("/v1/applications", requireUserId, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!
    const body = CreateApplicationBody.parse(req.body)
    const job = await Job.findById(body.jobId).lean()
    if (!job) {
      return res.status(404).json({ error: "not_found", message: "Job not found" })
    }
    const created = await Application.findOneAndUpdate(
      { userId: userId, jobId: body.jobId },
      {
        userId: userId,
        jobId: body.jobId,
        status: body.status || "applied",
        notes: body.notes ?? null,
        appliedAt: new Date(),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).lean()
    const data = CreateApplicationResponse.parse({
      ...mapApplication(created),
      job: mapJob(job),
    })
    return res.status(201).json(data)
  } catch (err: any) {
    if (err?.name === "ZodError") {
      return res.status(400).json({ error: "validation_error", message: err.message })
    }
    if (err?.code === 11000) {
      return res.status(409).json({ error: "conflict", message: "Application already exists" })
    }
    return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" })
  }
})

// update application route
app.patch("/v1/applications/:applicationId", requireUserId, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!
    const params = UpdateApplicationParams.parse(req.params)
    const body = UpdateApplicationBody.parse(req.body)
    const doc = await Application.findOneAndUpdate(
      { _id: params.applicationId, userId: userId },
      { $set: body },
      { new: true },
    )
      .populate("jobId")
      .lean()
    if (!doc) {
      return res.status(404).json({ error: "not_found", message: "Application not found" })
    }
    const data = UpdateApplicationResponse.parse(mapApplication(doc))
    return res.status(200).json(data)
  } catch (err: any) {
    if (err?.name === "ZodError") {
      return res.status(400).json({ error: "validation_error", message: err.message })
    }
    return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" })
  }
})

// delete application route
app.delete("/v1/applications/:applicationId", requireUserId, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!
    const params = DeleteApplicationParams.parse(req.params)
    const doc = await Application.findOneAndDelete({
      _id: params.applicationId,
      userId: userId,
    }).lean()
    if (!doc) {
      return res.status(404).json({ error: "not_found", message: "Application not found" })
    }
    return res.status(204).send()
  } catch (err: any) {
    if (err?.name === "ZodError") {
      return res.status(400).json({ error: "validation_error", message: err.message })
    }
    return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" })
  }
})

const port = Number(process.env.PORT || 4001)
const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URL || "mongodb+srv://ramandeep01167_db_user:g4EVM0pDvS2RcHIB@main.lqe7oyq.mongodb.net/";






mongoose
  .connect(mongoUri)
  .then(() => {
    console.log("DB connected successfully!");
    app.listen(port, () => {
      console.log(`app started successfully at port ${port}`);
    })
  })
  .catch((err) => {
    console.error("mongodb connection failed", err);
    process.exit(1);
  })
