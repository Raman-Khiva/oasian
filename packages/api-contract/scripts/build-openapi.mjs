#!/usr/bin/env node
/**
 * Builds openapi.json — kept in sync with apps/api/src/schemas.ts
 * Scope: User, Profile, Resume Analyser, Jobs (+ top-4 recs), Applications
 */
import { writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = dirname(fileURLToPath(import.meta.url))
const outPath = join(__dirname, "..", "openapi.json")

const ref = (name) => ({ $ref: `#/components/schemas/${name}` })
const resp = (name) => ({ $ref: `#/components/responses/${name}` })

const bearer = [{ BearerAuth: [] }]
const bearerOrPublic = [{ BearerAuth: [] }, {}]

function json(schema) {
  return {
    "application/json": {
      schema: typeof schema === "string" ? ref(schema) : schema,
    },
  }
}

function op(partial) {
  return {
    ...partial,
    responses: {
      ...(partial.responses || {}),
      "400": resp("BadRequest"),
      "401": resp("Unauthorized"),
      "404": resp("NotFound"),
      "409": resp("Conflict"),
      "500": resp("InternalError"),
    },
  }
}

const schemas = {
  ErrorResponse: {
    type: "object",
    required: ["error"],
    properties: {
      error: {
        type: "object",
        required: ["code", "message"],
        properties: {
          code: { type: "string" },
          message: { type: "string" },
        },
        additionalProperties: false,
      },
    },
    additionalProperties: false,
  },
  OkResponse: {
    type: "object",
    required: ["ok"],
    properties: { ok: { type: "boolean", const: true } },
    additionalProperties: false,
  },
  ObjectId: {
    type: "string",
    pattern: "^[a-fA-F0-9]{24}$",
    example: "507f1f77bcf86cd799439011",
  },
  DateTime: { type: "string", format: "date-time" },

  // ── User ───────────────────────────────────────────────────────────
  User: {
    type: "object",
    required: ["id", "clerkId", "email", "createdAt", "updatedAt"],
    properties: {
      id: ref("ObjectId"),
      clerkId: { type: "string" },
      email: { type: "string", format: "email" },
      name: { type: ["string", "null"] },
      imageUrl: { type: ["string", "null"] },
      createdAt: ref("DateTime"),
      updatedAt: ref("DateTime"),
    },
    additionalProperties: false,
  },

  // ── Profile ────────────────────────────────────────────────────────
  ProfileLinks: {
    type: "object",
    properties: {
      github: { type: ["string", "null"] },
      linkedin: { type: ["string", "null"] },
      portfolio: { type: ["string", "null"] },
      website: { type: ["string", "null"] },
    },
    additionalProperties: false,
  },
  EducationItem: {
    type: "object",
    required: ["institution", "degree"],
    properties: {
      id: { type: "string" },
      institution: { type: "string" },
      degree: { type: "string" },
      fieldOfStudy: { type: ["string", "null"] },
      startDate: { type: ["string", "null"], description: "YYYY-MM" },
      endDate: { type: ["string", "null"] },
      isCurrent: { type: "boolean", default: false },
      description: { type: ["string", "null"] },
    },
    additionalProperties: false,
  },
  ExperienceItem: {
    type: "object",
    required: ["company", "title"],
    properties: {
      id: { type: "string" },
      company: { type: "string" },
      title: { type: "string" },
      location: { type: ["string", "null"] },
      employmentType: {
        type: ["string", "null"],
        enum: ["full_time", "part_time", "internship", "contract", "freelance", null],
      },
      startDate: { type: ["string", "null"] },
      endDate: { type: ["string", "null"] },
      isCurrent: { type: "boolean", default: false },
      description: { type: ["string", "null"] },
      bullets: { type: "array", items: { type: "string" } },
    },
    additionalProperties: false,
  },
  ProjectItem: {
    type: "object",
    required: ["name"],
    properties: {
      id: { type: "string" },
      name: { type: "string" },
      description: { type: ["string", "null"] },
      url: { type: ["string", "null"] },
      skills: { type: "array", items: { type: "string" } },
      startDate: { type: ["string", "null"] },
      endDate: { type: ["string", "null"] },
    },
    additionalProperties: false,
  },
  Profile: {
    type: "object",
    required: [
      "id",
      "userId",
      "fullName",
      "skills",
      "education",
      "experience",
      "projects",
      "createdAt",
      "updatedAt",
    ],
    properties: {
      id: ref("ObjectId"),
      userId: ref("ObjectId"),
      fullName: { type: "string" },
      headline: { type: ["string", "null"] },
      about: { type: ["string", "null"] },
      email: { type: ["string", "null"] },
      phone: { type: ["string", "null"] },
      location: { type: ["string", "null"] },
      links: ref("ProfileLinks"),
      skills: { type: "array", items: { type: "string" } },
      education: { type: "array", items: ref("EducationItem") },
      experience: { type: "array", items: ref("ExperienceItem") },
      projects: { type: "array", items: ref("ProjectItem") },
      createdAt: ref("DateTime"),
      updatedAt: ref("DateTime"),
    },
    additionalProperties: false,
  },
  UpdateProfileRequest: {
    type: "object",
    properties: {
      fullName: { type: "string" },
      headline: { type: ["string", "null"] },
      about: { type: ["string", "null"] },
      email: { type: ["string", "null"] },
      phone: { type: ["string", "null"] },
      location: { type: ["string", "null"] },
      links: ref("ProfileLinks"),
      skills: { type: "array", items: { type: "string" } },
      education: { type: "array", items: ref("EducationItem") },
      experience: { type: "array", items: ref("ExperienceItem") },
      projects: { type: "array", items: ref("ProjectItem") },
    },
    additionalProperties: false,
  },

  // ── Resume Analyser ────────────────────────────────────────────────
  InsightCategory: {
    type: "string",
    enum: ["strength", "weakness", "missing", "tip"],
  },
  InsightSeverity: {
    type: "string",
    enum: ["info", "low", "medium", "high"],
  },
  AnalysisInsight: {
    type: "object",
    required: ["category", "title", "detail"],
    properties: {
      id: { type: "string" },
      category: ref("InsightCategory"),
      title: { type: "string" },
      detail: { type: "string" },
      severity: ref("InsightSeverity"),
    },
    additionalProperties: false,
  },
  ResumeAnalysis: {
    type: "object",
    required: [
      "id",
      "userId",
      "source",
      "overallScore",
      "atsScore",
      "impactScore",
      "brevityScore",
      "skillsScore",
      "summary",
      "insights",
      "createdAt",
    ],
    properties: {
      id: ref("ObjectId"),
      userId: ref("ObjectId"),
      source: { type: "string", enum: ["upload", "text"] },
      fileName: { type: ["string", "null"] },
      overallScore: { type: "integer", minimum: 0, maximum: 100 },
      atsScore: { type: "integer", minimum: 0, maximum: 100 },
      impactScore: { type: "integer", minimum: 0, maximum: 100 },
      brevityScore: { type: "integer", minimum: 0, maximum: 100 },
      skillsScore: { type: "integer", minimum: 0, maximum: 100 },
      summary: { type: "string" },
      insights: { type: "array", items: ref("AnalysisInsight") },
      extracted: {
        type: "object",
        properties: {
          fullName: { type: ["string", "null"] },
          title: { type: ["string", "null"] },
          skills: { type: "array", items: { type: "string" } },
        },
        additionalProperties: false,
      },
      createdAt: ref("DateTime"),
    },
    additionalProperties: false,
  },
  AnalyzeTextRequest: {
    type: "object",
    required: ["text"],
    properties: {
      text: { type: "string", minLength: 50, maxLength: 100000 },
    },
    additionalProperties: false,
  },

  // ── Jobs ───────────────────────────────────────────────────────────
  WorkplaceType: { type: "string", enum: ["remote", "hybrid", "onsite"] },
  JobType: {
    type: "string",
    enum: ["full_time", "part_time", "internship", "contract"],
  },
  Job: {
    type: "object",
    required: [
      "id",
      "title",
      "company",
      "location",
      "workplaceType",
      "jobType",
      "description",
      "status",
      "postedAt",
      "createdAt",
      "updatedAt",
    ],
    properties: {
      id: ref("ObjectId"),
      title: { type: "string" },
      company: { type: "string" },
      companyLogo: { type: ["string", "null"] },
      location: { type: "string" },
      workplaceType: ref("WorkplaceType"),
      jobType: ref("JobType"),
      salary: { type: ["string", "null"] },
      experience: { type: ["string", "null"] },
      category: { type: ["string", "null"] },
      tags: { type: "array", items: { type: "string" } },
      description: { type: "string" },
      responsibilities: { type: "array", items: { type: "string" } },
      requirements: { type: "array", items: { type: "string" } },
      benefits: { type: "array", items: { type: "string" } },
      featured: { type: "boolean" },
      status: { type: "string", enum: ["active", "closed"] },
      postedAt: ref("DateTime"),
      createdAt: ref("DateTime"),
      updatedAt: ref("DateTime"),
      matchScore: {
        type: ["integer", "null"],
        minimum: 0,
        maximum: 100,
        description: "Present on recommendations / when includeMatch=true",
      },
      matchReasons: {
        type: "array",
        items: { type: "string" },
        description: "Short why-this-matches lines (recs)",
      },
      saved: { type: ["boolean", "null"] },
      applied: { type: ["boolean", "null"] },
    },
    additionalProperties: false,
  },
  JobListResponse: {
    type: "object",
    required: ["items", "total"],
    properties: {
      items: { type: "array", items: ref("Job") },
      total: { type: "integer", minimum: 0 },
      page: { type: "integer", minimum: 1 },
      pageSize: { type: "integer", minimum: 1 },
    },
    additionalProperties: false,
  },
  RecommendationListResponse: {
    type: "object",
    required: ["items"],
    properties: {
      items: {
        type: "array",
        items: ref("Job"),
        maxItems: 4,
        description: "Up to 4 Internshala-style recommendations",
      },
    },
    additionalProperties: false,
  },

  // ── Applications ───────────────────────────────────────────────────
  ApplicationStatus: {
    type: "string",
    enum: ["saved", "applied", "interview", "offer", "rejected"],
  },
  Application: {
    type: "object",
    required: ["id", "userId", "jobId", "status", "appliedAt", "updatedAt"],
    properties: {
      id: ref("ObjectId"),
      userId: ref("ObjectId"),
      jobId: ref("ObjectId"),
      job: ref("Job"),
      status: ref("ApplicationStatus"),
      notes: { type: ["string", "null"] },
      appliedAt: ref("DateTime"),
      createdAt: ref("DateTime"),
      updatedAt: ref("DateTime"),
    },
    additionalProperties: false,
  },
  CreateApplicationRequest: {
    type: "object",
    required: ["jobId"],
    properties: {
      jobId: ref("ObjectId"),
      status: {
        type: "string",
        enum: ["saved", "applied"],
        default: "applied",
      },
      notes: { type: ["string", "null"] },
    },
    additionalProperties: false,
  },
  UpdateApplicationRequest: {
    type: "object",
    properties: {
      status: ref("ApplicationStatus"),
      notes: { type: ["string", "null"] },
    },
    additionalProperties: false,
  },
  ApplicationListResponse: {
    type: "object",
    required: ["items"],
    properties: {
      items: { type: "array", items: ref("Application") },
      countsByStatus: {
        type: "object",
        additionalProperties: { type: "integer" },
      },
    },
    additionalProperties: false,
  },
}

const responses = {
  BadRequest: { description: "Bad request", content: json("ErrorResponse") },
  Unauthorized: { description: "Unauthorized", content: json("ErrorResponse") },
  NotFound: { description: "Not found", content: json("ErrorResponse") },
  Conflict: { description: "Conflict", content: json("ErrorResponse") },
  InternalError: { description: "Server error", content: json("ErrorResponse") },
}

const paths = {
  "/v1/me": {
    get: op({
      tags: ["Auth"],
      operationId: "getMe",
      summary: "Current user",
      security: bearer,
      responses: { "200": { description: "OK", content: json("User") } },
    }),
  },
  "/v1/webhooks/clerk": {
    post: {
      tags: ["Auth"],
      operationId: "clerkWebhook",
      summary: "Clerk user sync webhook",
      security: [],
      parameters: [
        { name: "svix-id", in: "header", required: true, schema: { type: "string" } },
        { name: "svix-timestamp", in: "header", required: true, schema: { type: "string" } },
        { name: "svix-signature", in: "header", required: true, schema: { type: "string" } },
      ],
      requestBody: {
        required: true,
        content: { "application/json": { schema: { type: "object", additionalProperties: true } } },
      },
      responses: {
        "200": { description: "OK", content: json("OkResponse") },
        "400": resp("BadRequest"),
      },
    },
  },

  "/v1/profile": {
    get: op({
      tags: ["Profile"],
      operationId: "getProfile",
      summary: "Get my profile (Unstop-style)",
      security: bearer,
      responses: { "200": { description: "OK", content: json("Profile") } },
    }),
    put: op({
      tags: ["Profile"],
      operationId: "upsertProfile",
      summary: "Create or replace profile",
      security: bearer,
      requestBody: { required: true, content: json("UpdateProfileRequest") },
      responses: { "200": { description: "OK", content: json("Profile") } },
    }),
    patch: op({
      tags: ["Profile"],
      operationId: "patchProfile",
      summary: "Partial profile update",
      security: bearer,
      requestBody: { required: true, content: json("UpdateProfileRequest") },
      responses: { "200": { description: "OK", content: json("Profile") } },
    }),
  },

  "/v1/analyses": {
    get: op({
      tags: ["Analyser"],
      operationId: "listAnalyses",
      summary: "List my resume analyses",
      security: bearer,
      responses: {
        "200": {
          description: "OK",
          content: json({
            type: "object",
            required: ["items"],
            properties: { items: { type: "array", items: ref("ResumeAnalysis") } },
          }),
        },
      },
    }),
    post: op({
      tags: ["Analyser"],
      operationId: "analyzeResume",
      summary: "Analyze resume via file upload OR pasted text → score + insights",
      description:
        "Send either multipart file (PDF/DOCX) as `file`, or JSON `{ text }` for paste. Not both required.",
      security: bearer,
      requestBody: {
        required: true,
        content: {
          "multipart/form-data": {
            schema: {
              type: "object",
              properties: {
                file: { type: "string", format: "binary" },
              },
            },
          },
          "application/json": {
            schema: ref("AnalyzeTextRequest"),
          },
        },
      },
      responses: {
        "201": { description: "Analysis created", content: json("ResumeAnalysis") },
      },
    }),
  },
  "/v1/analyses/{analysisId}": {
    get: op({
      tags: ["Analyser"],
      operationId: "getAnalysis",
      summary: "Get one analysis",
      security: bearer,
      parameters: [
        {
          name: "analysisId",
          in: "path",
          required: true,
          schema: ref("ObjectId"),
        },
      ],
      responses: { "200": { description: "OK", content: json("ResumeAnalysis") } },
    }),
  },

  "/v1/jobs": {
    get: op({
      tags: ["Jobs"],
      operationId: "listJobs",
      summary: "Job listings with filters",
      security: bearerOrPublic,
      parameters: [
        { name: "q", in: "query", schema: { type: "string" } },
        { name: "location", in: "query", schema: { type: "string" } },
        {
          name: "workplaceType",
          in: "query",
          schema: { type: "array", items: ref("WorkplaceType") },
          style: "form",
          explode: true,
        },
        {
          name: "jobType",
          in: "query",
          schema: { type: "array", items: ref("JobType") },
          style: "form",
          explode: true,
        },
        { name: "category", in: "query", schema: { type: "string" } },
        { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
        {
          name: "pageSize",
          in: "query",
          schema: { type: "integer", minimum: 1, maximum: 50, default: 20 },
        },
      ],
      responses: { "200": { description: "OK", content: json("JobListResponse") } },
    }),
  },
  "/v1/jobs/{jobId}": {
    get: op({
      tags: ["Jobs"],
      operationId: "getJob",
      summary: "Job detail",
      security: bearerOrPublic,
      parameters: [
        { name: "jobId", in: "path", required: true, schema: ref("ObjectId") },
      ],
      responses: { "200": { description: "OK", content: json("Job") } },
    }),
  },
  "/v1/recommendations": {
    get: op({
      tags: ["Jobs"],
      operationId: "getRecommendations",
      summary: "Top 4 job recommendations (Internshala-style)",
      security: bearer,
      responses: {
        "200": { description: "OK", content: json("RecommendationListResponse") },
      },
    }),
  },

  "/v1/applications": {
    get: op({
      tags: ["Applications"],
      operationId: "listApplications",
      summary: "My applications (and saved jobs)",
      security: bearer,
      parameters: [
        {
          name: "status",
          in: "query",
          schema: { type: "array", items: ref("ApplicationStatus") },
          style: "form",
          explode: true,
        },
      ],
      responses: {
        "200": { description: "OK", content: json("ApplicationListResponse") },
      },
    }),
    post: op({
      tags: ["Applications"],
      operationId: "createApplication",
      summary: "Save or apply to a job",
      security: bearer,
      requestBody: { required: true, content: json("CreateApplicationRequest") },
      responses: {
        "201": { description: "Created", content: json("Application") },
      },
    }),
  },
  "/v1/applications/{applicationId}": {
    patch: op({
      tags: ["Applications"],
      operationId: "updateApplication",
      summary: "Update application status / notes",
      security: bearer,
      parameters: [
        {
          name: "applicationId",
          in: "path",
          required: true,
          schema: ref("ObjectId"),
        },
      ],
      requestBody: { required: true, content: json("UpdateApplicationRequest") },
      responses: { "200": { description: "OK", content: json("Application") } },
    }),
    delete: op({
      tags: ["Applications"],
      operationId: "deleteApplication",
      summary: "Remove saved/application entry",
      security: bearer,
      parameters: [
        {
          name: "applicationId",
          in: "path",
          required: true,
          schema: ref("ObjectId"),
        },
      ],
      responses: { "204": { description: "Deleted" } },
    }),
  },
}

const spec = {
  openapi: "3.1.0",
  info: {
    title: "Oasian API",
    version: "2.0.0",
    description:
      "Lean HTTP contract: Auth, Profile, Resume Analyser (score+insights), Jobs + top-4 recommendations, My Applications. Synced with apps/api/src/schemas.ts (MongoDB/Mongoose).",
  },
  servers: [
    { url: "http://localhost:4000", description: "Local API" },
    { url: "https://api.oasian.app", description: "Production" },
  ],
  tags: [
    { name: "Auth", description: "Clerk user + webhook" },
    { name: "Profile", description: "Unstop-style profile" },
    { name: "Analyser", description: "Upload or paste → score + insights" },
    { name: "Jobs", description: "Listings + top-4 recommendations" },
    { name: "Applications", description: "My applications / saved" },
  ],
  paths,
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Clerk JWT",
      },
    },
    responses,
    schemas,
  },
  security: bearer,
}

writeFileSync(outPath, JSON.stringify(spec, null, 2) + "\n")
const ops = Object.values(paths).reduce(
  (n, p) => n + Object.keys(p).filter((k) => ["get", "post", "put", "patch", "delete"].includes(k)).length,
  0,
)
console.log(`Wrote ${outPath}`)
console.log(`Paths: ${Object.keys(paths).length}  Operations: ${ops}  Schemas: ${Object.keys(schemas).length}`)
