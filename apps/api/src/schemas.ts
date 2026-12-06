import mongoose, { Schema, model, type InferSchemaType, type Types } from "mongoose"

const { models } = mongoose

/**
 * Oasian — MongoDB schemas (Mongoose)
 * Scope: Auth/User, Profile, Resume Analyser, Jobs (+ top-4 recs), Applications
 */

// ─── Shared subdocs ──────────────────────────────────────────────────────────

const linkSchema = new Schema(
  {
    github: { type: String, default: null },
    linkedin: { type: String, default: null },
    portfolio: { type: String, default: null },
    website: { type: String, default: null },
  },
  { _id: false },
)

const educationSchema = new Schema(
  {
    institution: { type: String, required: true, trim: true },
    degree: { type: String, required: true, trim: true },
    fieldOfStudy: { type: String, default: null },
    startDate: { type: String, default: null }, // YYYY-MM
    endDate: { type: String, default: null },
    isCurrent: { type: Boolean, default: false },
    description: { type: String, default: null },
  },
  { _id: true },
)

const experienceSchema = new Schema(
  {
    company: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    location: { type: String, default: null },
    employmentType: {
      type: String,
      enum: ["full_time", "part_time", "internship", "contract", "freelance", null],
      default: null,
    },
    startDate: { type: String, default: null },
    endDate: { type: String, default: null },
    isCurrent: { type: Boolean, default: false },
    description: { type: String, default: null },
    bullets: { type: [String], default: [] },
  },
  { _id: true },
)

const projectSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: null },
    url: { type: String, default: null },
    skills: { type: [String], default: [] },
    startDate: { type: String, default: null },
    endDate: { type: String, default: null },
  },
  { _id: true },
)

const insightSchema = new Schema(
  {
    category: {
      type: String,
      enum: ["strength", "weakness", "missing", "tip"],
      required: true,
    },
    title: { type: String, required: true },
    detail: { type: String, required: true },
    severity: {
      type: String,
      enum: ["info", "low", "medium", "high"],
      default: "info",
    },
  },
  { _id: true },
)

// ─── User (Clerk sync) ───────────────────────────────────────────────────────

const userSchema = new Schema(
  {
    clerkId: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, default: null },
    imageUrl: { type: String, default: null },
    isPremium: { type: Boolean, default: false },
  },
  { timestamps: true },
)

// ─── Profile (Unstop-style: personal + education + exp + projects + skills) ──

const profileSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    fullName: { type: String, required: true, trim: true },
    headline: { type: String, default: null }, // e.g. "Full Stack Developer"
    about: { type: String, default: null },
    email: { type: String, default: null },
    phone: { type: String, default: null },
    location: { type: String, default: null },
    links: { type: linkSchema, default: () => ({}) },
    skills: { type: [String], default: [] },
    education: { type: [educationSchema], default: [] },
    experience: { type: [experienceSchema], default: [] },
    projects: { type: [projectSchema], default: [] },
  },
  { timestamps: true },
)

// ─── ResumeAnalysis (upload OR paste → score + insights only) ────────────────

const resumeAnalysisSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    source: { type: String, enum: ["upload", "text"], required: true },
    fileName: { type: String, default: null },
    overallScore: { type: Number, required: true, min: 0, max: 100 },
    atsScore: { type: Number, required: true, min: 0, max: 100 },
    impactScore: { type: Number, required: true, min: 0, max: 100 },
    brevityScore: { type: Number, required: true, min: 0, max: 100 },
    skillsScore: { type: Number, required: true, min: 0, max: 100 },
    summary: { type: String, required: true },
    insights: { type: [insightSchema], default: [] },
    // light extract for display / matching — not a resume builder document
    extracted: {
      fullName: { type: String, default: null },
      title: { type: String, default: null },
      skills: { type: [String], default: [] },
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
)

// ─── Job ─────────────────────────────────────────────────────────────────────

const jobSchema = new Schema(
  {
    externalId: { type: String, unique: true, sparse: true, index: true },
    source: { type: String, default: null, index: true },
    applyUrl: { type: String, default: null },
    title: { type: String, required: true, trim: true, index: true },
    company: { type: String, required: true, trim: true, index: true },
    companyLogo: { type: String, default: null },
    location: { type: String, required: true },
    workplaceType: {
      type: String,
      enum: ["remote", "hybrid", "onsite"],
      required: true,
      index: true,
    },
    jobType: {
      type: String,
      enum: ["full_time", "part_time", "internship", "contract"],
      required: true,
      index: true,
    },
    salary: { type: String, default: null },
    experience: { type: String, default: null },
    category: { type: String, default: null, index: true },
    tags: { type: [String], default: [] },
    description: { type: String, required: true },
    responsibilities: { type: [String], default: [] },
    requirements: { type: [String], default: [] },
    benefits: { type: [String], default: [] },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ["active", "closed"], default: "active", index: true },
    postedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true },
)

// ─── Application (My Applications + saved) ───────────────────────────────────

const applicationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    jobId: { type: Schema.Types.ObjectId, ref: "Job", required: true, index: true },
    status: {
      type: String,
      enum: ["saved", "applied", "interview", "offer", "rejected"],
      default: "applied",
      index: true,
    },
    notes: { type: String, default: null },
    appliedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
)

applicationSchema.index({ userId: 1, jobId: 1 }, { unique: true })

// ─── Payment (Razorpay ₹99 premium) ──────────────────────────────────────────

const paymentSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    razorpayOrderId: { type: String, required: true },
    // Absent until paid; sparse so multiple "created" orders don't collide
    razorpayPaymentId: { type: String, unique: true, sparse: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    status: { type: String, enum: ["created", "paid", "failed"], default: "created" },
  },
  { timestamps: true },
)

// ─── Models ──────────────────────────────────────────────────────────────────

export const User = models.User || model("User", userSchema);
export const Profile = models.Profile || model("Profile", profileSchema);
export const ResumeAnalysis =
  models.ResumeAnalysis || model("ResumeAnalysis", resumeAnalysisSchema);
export const Job = models.Job || model("Job", jobSchema)
export const Application = models.Application || model("Application", applicationSchema)
export const Payment = models.Payment || model("Payment", paymentSchema)

// ─── Types ───────────────────────────────────────────────────────────────────

export type UserDoc = InferSchemaType<typeof userSchema> & { _id: Types.ObjectId }
export type ProfileDoc = InferSchemaType<typeof profileSchema> & { _id: Types.ObjectId }
export type ResumeAnalysisDoc = InferSchemaType<typeof resumeAnalysisSchema> & {
  _id: Types.ObjectId
}
export type JobDoc = InferSchemaType<typeof jobSchema> & { _id: Types.ObjectId }
export type ApplicationDoc = InferSchemaType<typeof applicationSchema> & {
  _id: Types.ObjectId
}
export type PaymentDoc = InferSchemaType<typeof paymentSchema> & { _id: Types.ObjectId }
