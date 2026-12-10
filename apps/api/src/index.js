import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { createHmac, timingSafeEqual } from "node:crypto";
import { logger } from "./lib/logger.js";
import { pinoHttp } from "pino-http";
import { User, Profile, ResumeAnalysis, Job, Application, Payment, } from "./schemas.js";
import { requireUserId } from "./middleware/auth.js";
import { analyzeResumeText } from "./lib/resume-analyzer.js";
import { syncAtsJobsToDatabase, startPeriodicAtsJobSync } from "./lib/ats-job-sync.js";
import { GetMeResponse, ClerkWebhookBody, ClerkWebhookResponse, GetProfileResponse, UpsertProfileBody, UpsertProfileResponse, PatchProfileBody, PatchProfileResponse, ListAnalysesResponse, AnalyzeResumeBody, AnalyzeResumeResponse, GetAnalysisParams, GetAnalysisResponse, ListJobsQueryParams, ListJobsResponse, GetJobParams, GetJobResponse, GetRecommendationsResponse, ListApplicationsQueryParams, ListApplicationsResponse, CreateApplicationBody, CreateApplicationResponse, UpdateApplicationParams, UpdateApplicationBody, UpdateApplicationResponse, DeleteApplicationParams, } from "@oasian/api-contract/generated/zod";
// Load apps/api/.env when present (credentials may also come from Doppler/host env)
try {
    process.loadEnvFile();
}
catch {
    /* no .env file — rely on process environment */
}
const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({
    limit: "2mb",
    // Keep the raw body for webhook signature verification (Razorpay)
    verify: (req, _res, buf) => {
        ;
        req.rawBody = buf;
    },
}));
app.use(pinoHttp({ logger }));
function iso(d) {
    if (!d)
        return new Date().toISOString();
    const parsed = new Date(d);
    return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}
function mapUser(doc) {
    return {
        id: String(doc._id),
        clerkId: doc.clerkId,
        email: doc.email,
        name: doc.name ?? null,
        imageUrl: doc.imageUrl ?? null,
        isPremium: Boolean(doc.isPremium),
        createdAt: iso(doc.createdAt),
        updatedAt: iso(doc.updatedAt),
    };
}
function mapSubdocs(items) {
    return (items || []).map((item) => ({
        ...item,
        id: item.id ? String(item.id) : item._id ? String(item._id) : undefined,
    }));
}
function mapProfile(doc) {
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
    };
}
function mapAnalysis(doc) {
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
    };
}
function parseQueryArray(value) {
    if (!value)
        return undefined;
    const parts = []
        .concat(value)
        .flatMap((v) => String(v).split(","))
        .map((v) => v.trim())
        .filter(Boolean);
    return parts.length ? parts : undefined;
}
function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function mapJob(doc) {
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
    };
}
function mapApplication(doc) {
    const job = doc.jobId && typeof doc.jobId === "object" && doc.jobId._id
        ? mapJob(doc.jobId)
        : undefined;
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
    };
}
// health route
app.get("/health", (_req, res) => {
    res.status(200).json({ health: 100, message: "server health is full." });
});
// auth routes
// sync clerk user → mongo (returns mongo user id for the client)
app.post("/v1/auth/sync", async (req, res) => {
    try {
        const clerkId = String(req.body?.clerkId || "");
        const email = String(req.body?.email || "");
        if (!clerkId || !email) {
            return res.status(400).json({ error: "validation_error", message: "clerkId and email required" });
        }
        const doc = await User.findOneAndUpdate({ clerkId }, {
            clerkId,
            email,
            name: req.body?.name ?? null,
            imageUrl: req.body?.imageUrl ?? null,
        }, { upsert: true, new: true, setDefaultsOnInsert: true }).lean();
        return res.status(200).json(mapUser(doc));
    }
    catch (err) {
        return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" });
    }
});
// get me route
app.get("/v1/me", requireUserId, async (req, res) => {
    try {
        const userId = req.userId;
        const doc = await User.findById(userId).lean();
        if (!doc) {
            return res.status(404).json({ error: "not_found", message: "User not found" });
        }
        const data = GetMeResponse.parse(mapUser(doc));
        return res.status(200).json({ ...data, isPremium: Boolean(doc.isPremium) });
    }
    catch (err) {
        if (err?.name === "ZodError") {
            return res.status(400).json({ error: "validation_error", message: err.message });
        }
        return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" });
    }
});
// clerk webhook route
app.post("/v1/webhooks/clerk", async (req, res) => {
    try {
        const body = ClerkWebhookBody.parse(req.body);
        const eventType = String(body.type || "");
        const data = (body.data || body);
        const clerkId = String(data.id || data.clerkId || "");
        if (eventType === "user.deleted") {
            if (!clerkId) {
                return res.status(400).json({ error: "validation_error", message: "clerkId required" });
            }
            await User.deleteOne({ clerkId });
            const dataOut = ClerkWebhookResponse.parse({ ok: true });
            return res.status(200).json(dataOut);
        }
        const email = data.email_addresses?.[0]?.email_address ||
            data.email ||
            "";
        if (!clerkId || !email) {
            return res.status(400).json({ error: "validation_error", message: "clerkId and email required" });
        }
        await User.findOneAndUpdate({ clerkId }, {
            clerkId,
            email,
            name: data.first_name
                ? `${data.first_name}${data.last_name ? ` ${data.last_name}` : ""}`
                : data.name ?? null,
            imageUrl: data.image_url || data.imageUrl || null,
        }, { upsert: true, new: true });
        const dataOut = ClerkWebhookResponse.parse({ ok: true });
        return res.status(200).json(dataOut);
    }
    catch (err) {
        if (err?.name === "ZodError") {
            return res.status(400).json({ error: "validation_error", message: err.message });
        }
        return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" });
    }
});
// profile routes
// get profile route
app.get("/v1/profile", requireUserId, async (req, res) => {
    try {
        const userId = req.userId;
        const doc = await Profile.findOne({ userId: userId }).lean();
        if (!doc) {
            return res.status(404).json({ error: "not_found", message: "Profile not found" });
        }
        const data = GetProfileResponse.parse(mapProfile(doc));
        return res.status(200).json(data);
    }
    catch (err) {
        if (err?.name === "ZodError") {
            return res.status(400).json({ error: "validation_error", message: err.message });
        }
        return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" });
    }
});
// put profile route
app.put("/v1/profile", requireUserId, async (req, res) => {
    try {
        const userId = req.userId;
        const body = UpsertProfileBody.parse(req.body);
        if (!body.fullName) {
            return res.status(400).json({ error: "validation_error", message: "fullName is required" });
        }
        const doc = await Profile.findOneAndUpdate({ userId: userId }, { userId: userId, ...body }, { upsert: true, new: true, setDefaultsOnInsert: true }).lean();
        const data = UpsertProfileResponse.parse(mapProfile(doc));
        return res.status(200).json(data);
    }
    catch (err) {
        if (err?.name === "ZodError") {
            return res.status(400).json({ error: "validation_error", message: err.message });
        }
        return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" });
    }
});
// patch profile route
app.patch("/v1/profile", requireUserId, async (req, res) => {
    try {
        const userId = req.userId;
        const body = PatchProfileBody.parse(req.body);
        const doc = await Profile.findOneAndUpdate({ userId: userId }, { $set: body }, { new: true }).lean();
        if (!doc) {
            return res.status(404).json({ error: "not_found", message: "Profile not found" });
        }
        const data = PatchProfileResponse.parse(mapProfile(doc));
        return res.status(200).json(data);
    }
    catch (err) {
        if (err?.name === "ZodError") {
            return res.status(400).json({ error: "validation_error", message: err.message });
        }
        return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" });
    }
});
// analyser routes
// list analyses route
app.get("/v1/analyses", requireUserId, async (req, res) => {
    try {
        const userId = req.userId;
        const docs = await ResumeAnalysis.find({ userId: userId })
            .sort({ createdAt: -1 })
            .lean();
        const data = ListAnalysesResponse.parse({ items: docs.map(mapAnalysis) });
        return res.status(200).json(data);
    }
    catch (err) {
        if (err?.name === "ZodError") {
            return res.status(400).json({ error: "validation_error", message: err.message });
        }
        return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" });
    }
});
// analyze resume route
app.post("/v1/analyses", requireUserId, async (req, res) => {
    try {
        const userId = req.userId;
        const body = AnalyzeResumeBody.parse(req.body);
        const analysis = analyzeResumeText(body.text);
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
        });
        const data = AnalyzeResumeResponse.parse(mapAnalysis(created.toObject()));
        return res.status(201).json(data);
    }
    catch (err) {
        if (err?.name === "ZodError") {
            return res.status(400).json({ error: "validation_error", message: err.message });
        }
        return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" });
    }
});
// get analysis route
app.get("/v1/analyses/:analysisId", requireUserId, async (req, res) => {
    try {
        const userId = req.userId;
        const params = GetAnalysisParams.parse(req.params);
        const doc = await ResumeAnalysis.findOne({
            _id: params.analysisId,
            userId: userId,
        }).lean();
        if (!doc) {
            return res.status(404).json({ error: "not_found", message: "Analysis not found" });
        }
        const data = GetAnalysisResponse.parse(mapAnalysis(doc));
        return res.status(200).json(data);
    }
    catch (err) {
        if (err?.name === "ZodError") {
            return res.status(400).json({ error: "validation_error", message: err.message });
        }
        return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" });
    }
});
// jobs routes (backed by MongoDB, periodically synced from ATS sources)
// trigger ATS sync manually
app.post("/v1/jobs/sync", async (_req, res) => {
    try {
        const result = await syncAtsJobsToDatabase({ forceRefresh: true });
        return res.status(200).json({
            ok: true,
            fetched: result.fetched,
            upserted: result.inserted,
            sources: result.sources,
        });
    }
    catch (err) {
        return res.status(500).json({ error: "internal_error", message: err?.message || "Sync failed" });
    }
});
// list jobs route
app.get("/v1/jobs", async (req, res) => {
    try {
        const raw = {
            q: typeof req.query.q === "string" && req.query.q.trim() ? req.query.q.trim() : undefined,
            location: typeof req.query.location === "string" && req.query.location.trim()
                ? req.query.location.trim()
                : undefined,
            category: typeof req.query.category === "string" && req.query.category.trim()
                ? req.query.category.trim()
                : undefined,
            workplaceType: parseQueryArray(req.query.workplaceType ?? req.query["workplaceType[]"]),
            jobType: parseQueryArray(req.query.jobType ?? req.query["jobType[]"]),
            page: req.query.page ? Number(req.query.page) : 1,
            pageSize: req.query.pageSize ? Number(req.query.pageSize) : 20,
        };
        const query = ListJobsQueryParams.parse(raw);
        const filter = { status: "active" };
        if (query.q) {
            const regex = new RegExp(escapeRegex(query.q), "i");
            filter.$or = [
                { title: regex },
                { company: regex },
                { description: regex },
                { location: regex },
                { tags: regex },
            ];
        }
        if (query.location) {
            filter.location = new RegExp(escapeRegex(query.location), "i");
        }
        if (query.category) {
            filter.category = new RegExp(`^${escapeRegex(query.category)}$`, "i");
        }
        if (query.workplaceType?.length) {
            filter.workplaceType = { $in: query.workplaceType };
        }
        if (query.jobType?.length) {
            filter.jobType = { $in: query.jobType };
        }
        const skip = (query.page - 1) * query.pageSize;
        const [docs, total] = await Promise.all([
            Job.find(filter)
                .sort({ postedAt: -1 })
                .skip(skip)
                .limit(query.pageSize)
                .lean(),
            Job.countDocuments(filter),
        ]);
        const data = ListJobsResponse.parse({
            items: docs.map(mapJob),
            total,
            page: query.page,
            pageSize: query.pageSize,
        });
        return res.status(200).json(data);
    }
    catch (err) {
        if (err?.name === "ZodError") {
            return res.status(400).json({ error: "validation_error", message: err.message });
        }
        return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" });
    }
});
// get job route
app.get("/v1/jobs/:jobId", async (req, res) => {
    try {
        const params = GetJobParams.parse(req.params);
        const doc = await Job.findOne({ _id: params.jobId, status: "active" }).lean();
        if (!doc) {
            return res.status(404).json({ error: "not_found", message: "Job not found" });
        }
        const data = GetJobResponse.parse(mapJob(doc));
        return res.status(200).json(data);
    }
    catch (err) {
        if (err?.name === "ZodError") {
            return res.status(400).json({ error: "validation_error", message: err.message });
        }
        return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" });
    }
});
// get recommendations route
app.get("/v1/recommendations", requireUserId, async (req, res) => {
    try {
        const userId = req.userId;
        const validId = mongoose.isValidObjectId(userId);
        const [profile, latestAnalysis, jobs] = await Promise.all([
            validId ? Profile.findOne({ userId }).lean() : Promise.resolve(null),
            validId ? ResumeAnalysis.findOne({ userId }).sort({ createdAt: -1 }).lean() : Promise.resolve(null),
            Job.find({ status: "active" }).sort({ postedAt: -1 }).limit(200).lean(),
        ]);
        const mappedJobs = jobs.map(mapJob);
        const skillSet = new Set([
            ...(profile?.skills || []),
            ...(latestAnalysis?.extracted?.skills || []),
        ].map((s) => String(s).toLowerCase()));
        const ranked = mappedJobs
            .map((job) => {
            const hay = `${job.title} ${job.category || ""} ${(job.tags || []).join(" ")} ${job.description}`
                .toLowerCase();
            let hits = 0;
            for (const skill of skillSet) {
                if (skill.length > 1 && hay.includes(skill))
                    hits += 1;
            }
            const matchScore = Math.min(98, hits === 0 ? 35 : 45 + hits * 8);
            return { job, matchScore };
        })
            .sort((a, b) => b.matchScore - a.matchScore)
            .slice(0, 4);
        const data = GetRecommendationsResponse.parse({
            items: ranked.map(({ job, matchScore }) => ({ ...job, matchScore })),
        });
        return res.status(200).json(data);
    }
    catch (err) {
        if (err?.name === "ZodError") {
            return res.status(400).json({ error: "validation_error", message: err.message });
        }
        return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" });
    }
});
// applications routes
// list applications route
app.get("/v1/applications", requireUserId, async (req, res) => {
    try {
        const userId = req.userId;
        const statusRaw = req.query.status
            ? [].concat(req.query.status)
            : undefined;
        const query = ListApplicationsQueryParams.parse({ status: statusRaw });
        const filter = { userId: userId };
        if (query.status?.length)
            filter.status = { $in: query.status };
        const docs = await Application.find(filter)
            .populate("jobId")
            .sort({ updatedAt: -1 })
            .lean();
        const items = docs.map(mapApplication);
        const countsByStatus = {};
        for (const item of items) {
            countsByStatus[item.status] = (countsByStatus[item.status] || 0) + 1;
        }
        const data = ListApplicationsResponse.parse({ items, countsByStatus });
        return res.status(200).json(data);
    }
    catch (err) {
        if (err?.name === "ZodError") {
            return res.status(400).json({ error: "validation_error", message: err.message });
        }
        return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" });
    }
});
// create application route
app.post("/v1/applications", requireUserId, async (req, res) => {
    try {
        const userId = req.userId;
        const body = CreateApplicationBody.parse(req.body);
        const job = await Job.findById(body.jobId).lean();
        if (!job) {
            return res.status(404).json({ error: "not_found", message: "Job not found" });
        }
        const created = await Application.findOneAndUpdate({ userId: userId, jobId: body.jobId }, {
            userId: userId,
            jobId: body.jobId,
            status: body.status || "applied",
            notes: body.notes ?? null,
            appliedAt: new Date(),
        }, { upsert: true, new: true, setDefaultsOnInsert: true }).lean();
        const data = CreateApplicationResponse.parse({
            ...mapApplication(created),
            job: mapJob(job),
        });
        return res.status(201).json(data);
    }
    catch (err) {
        if (err?.name === "ZodError") {
            return res.status(400).json({ error: "validation_error", message: err.message });
        }
        if (err?.code === 11000) {
            return res.status(409).json({ error: "conflict", message: "Application already exists" });
        }
        return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" });
    }
});
// update application route
app.patch("/v1/applications/:applicationId", requireUserId, async (req, res) => {
    try {
        const userId = req.userId;
        const params = UpdateApplicationParams.parse(req.params);
        const body = UpdateApplicationBody.parse(req.body);
        const doc = await Application.findOneAndUpdate({ _id: params.applicationId, userId: userId }, { $set: body }, { new: true })
            .populate("jobId")
            .lean();
        if (!doc) {
            return res.status(404).json({ error: "not_found", message: "Application not found" });
        }
        const data = UpdateApplicationResponse.parse(mapApplication(doc));
        return res.status(200).json(data);
    }
    catch (err) {
        if (err?.name === "ZodError") {
            return res.status(400).json({ error: "validation_error", message: err.message });
        }
        return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" });
    }
});
// delete application route
app.delete("/v1/applications/:applicationId", requireUserId, async (req, res) => {
    try {
        const userId = req.userId;
        const params = DeleteApplicationParams.parse(req.params);
        const doc = await Application.findOneAndDelete({
            _id: params.applicationId,
            userId: userId,
        }).lean();
        if (!doc) {
            return res.status(404).json({ error: "not_found", message: "Application not found" });
        }
        return res.status(204).send();
    }
    catch (err) {
        if (err?.name === "ZodError") {
            return res.status(400).json({ error: "validation_error", message: err.message });
        }
        return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" });
    }
});
// payments routes (Razorpay — ₹99 premium)
// Credentials come from the environment (apps/api/.env or Doppler/host):
// RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET
const PLAN_AMOUNT_PAISE = 9900; // ₹99
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID;
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;
const RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET;
function razorpaySignatureValid(payload, signature, secret) {
    const expected = Buffer.from(createHmac("sha256", secret).update(payload).digest("hex"));
    const actual = Buffer.from(signature);
    return actual.length === expected.length && timingSafeEqual(actual, expected);
}
app.post("/v1/payments/create-order", requireUserId, async (req, res) => {
    try {
        if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
            return res.status(500).json({ error: "payment_not_configured", message: "Razorpay keys are not configured" });
        }
        const resp = await fetch("https://api.razorpay.com/v1/orders", {
            method: "POST",
            headers: {
                Authorization: `Basic ${Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString("base64")}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                amount: PLAN_AMOUNT_PAISE,
                currency: "INR",
                receipt: `oasian_${req.userId}`.slice(0, 40),
                notes: { userId: req.userId },
            }),
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.id) {
            return res.status(502).json({ error: "payment_failed", message: data?.error?.description || "Could not create payment order" });
        }
        // Persist the order so verify can check it belongs to this user/amount.
        // Placeholder paymentId keeps the unique index happy until paid.
        await Payment.create({
            userId: req.userId,
            razorpayOrderId: data.id,
            razorpayPaymentId: `pending_${data.id}`,
            amount: PLAN_AMOUNT_PAISE,
            currency: "INR",
            status: "created",
        });
        return res.status(200).json({ orderId: data.id, amount: PLAN_AMOUNT_PAISE, currency: "INR", keyId: RAZORPAY_KEY_ID });
    }
    catch (err) {
        return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" });
    }
});
app.post("/v1/payments/verify", requireUserId, async (req, res) => {
    try {
        if (!RAZORPAY_KEY_SECRET) {
            return res.status(500).json({ error: "payment_not_configured", message: "Razorpay keys are not configured" });
        }
        const orderId = String(req.body?.razorpay_order_id || "");
        const paymentId = String(req.body?.razorpay_payment_id || "");
        const signature = String(req.body?.razorpay_signature || "");
        if (!orderId || !paymentId || !signature) {
            return res.status(400).json({ error: "validation_error", message: "razorpay_order_id, razorpay_payment_id and razorpay_signature are required" });
        }
        if (!razorpaySignatureValid(`${orderId}|${paymentId}`, signature, RAZORPAY_KEY_SECRET)) {
            return res.status(400).json({ error: "payment_verification_failed", message: "Invalid payment signature" });
        }
        // Idempotent: a retry (or the webhook landing first) still succeeds
        const existing = await Payment.findOne({ razorpayPaymentId: paymentId });
        if (existing && String(existing.userId) !== req.userId) {
            return res.status(400).json({ error: "payment_verification_failed", message: "Payment does not belong to this account" });
        }
        const record = existing ?? (await Payment.findOne({ razorpayOrderId: orderId, userId: req.userId }));
        if (!record) {
            return res.status(400).json({ error: "payment_verification_failed", message: "Order does not belong to this account" });
        }
        record.razorpayPaymentId = paymentId;
        record.status = "paid";
        await record.save();
        await User.updateOne({ _id: req.userId }, { isPremium: true });
        return res.status(200).json({ ok: true, isPremium: true, paymentId });
    }
    catch (err) {
        return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" });
    }
});
// Razorpay webhook: safety net if the browser never calls /verify after paying.
// Configure the URL + secret in Razorpay Dashboard → Settings → Webhooks.
app.post("/v1/webhooks/razorpay", async (req, res) => {
    try {
        if (!RAZORPAY_WEBHOOK_SECRET) {
            return res.status(500).json({ error: "payment_not_configured", message: "Razorpay webhook secret is not configured" });
        }
        const signature = String(req.headers["x-razorpay-signature"] || "");
        const rawBody = req.rawBody;
        if (!rawBody || !signature || !razorpaySignatureValid(rawBody.toString("utf8"), signature, RAZORPAY_WEBHOOK_SECRET)) {
            return res.status(400).json({ error: "invalid_signature", message: "Invalid webhook signature" });
        }
        const event = String(req.body?.event || "");
        const payment = req.body?.payload?.payment?.entity;
        if ((event === "payment.captured" || event === "payment.failed") && payment?.order_id) {
            const record = await Payment.findOne({ razorpayOrderId: payment.order_id });
            if (record) {
                if (event === "payment.captured") {
                    record.razorpayPaymentId = payment.id;
                    record.status = "paid";
                    await record.save();
                    await User.updateOne({ _id: record.userId }, { isPremium: true });
                }
                else if (record.status !== "paid") {
                    record.status = "failed";
                    await record.save();
                }
            }
        }
        return res.status(200).json({ ok: true });
    }
    catch (err) {
        return res.status(500).json({ error: "internal_error", message: err?.message || "Internal error" });
    }
});
const port = Number(process.env.PORT || 4000);
const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URL;
if (!mongoUri) {
    console.error("MONGODB_URI (or MONGO_URL) is not set — add it to apps/api/.env or the host environment");
    process.exit(1);
}
mongoose
    .connect(mongoUri)
    .then(async () => {
    console.log("DB connected successfully!");
    startPeriodicAtsJobSync();
    try {
        const bootstrapSync = await syncAtsJobsToDatabase({ forceRefresh: true });
        logger.info({ bootstrapSync }, "ATS bootstrap sync completed");
    }
    catch (error) {
        logger.error({ error }, "ATS bootstrap sync failed");
    }
    app.listen(port, () => {
        console.log(`app started successfully at port ${port}`);
    });
})
    .catch((err) => {
    console.error("mongodb connection failed", err);
    process.exit(1);
});
