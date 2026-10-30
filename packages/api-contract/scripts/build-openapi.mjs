#!/usr/bin/env node
/**
 * Builds openapi.json — single source of truth for the Oasian HTTP API.
 * Run: node scripts/build-openapi.mjs
 */
import { writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = dirname(fileURLToPath(import.meta.url))
const outPath = join(__dirname, "..", "openapi.json")

const ref = (name) => ({ $ref: `#/components/schemas/${name}` })
const resp = (name) => ({ $ref: `#/components/responses/${name}` })
const param = (name) => ({ $ref: `#/components/parameters/${name}` })

const bearerAuth = [{ BearerAuth: [] }]
const bearerOrPublic = [{ BearerAuth: [] }, {}]
const adminAuth = [{ BearerAuth: [] }]
const recruiterAuth = [{ BearerAuth: [] }]

function jsonContent(schema, example) {
  const content = {
    "application/json": {
      schema: typeof schema === "string" ? ref(schema) : schema,
    },
  }
  if (example !== undefined) content["application/json"].example = example
  return content
}

function op(partial) {
  return {
    ...partial,
    responses: {
      ...(partial.responses || {}),
      "400": resp("BadRequest"),
      "401": resp("Unauthorized"),
      "403": resp("Forbidden"),
      "404": resp("NotFound"),
      "409": resp("Conflict"),
      "422": resp("UnprocessableEntity"),
      "429": resp("TooManyRequests"),
      "500": resp("InternalError"),
    },
  }
}

const schemas = {
  // ─── Primitives & shared ───────────────────────────────────────────
  ErrorCode: {
    type: "string",
    enum: [
      "bad_request",
      "unauthorized",
      "forbidden",
      "not_found",
      "conflict",
      "validation_error",
      "rate_limited",
      "quota_exceeded",
      "unsupported_media_type",
      "payload_too_large",
      "processing_failed",
      "internal_error",
    ],
  },
  ErrorDetail: {
    type: "object",
    required: ["path", "message"],
    properties: {
      path: { type: "string", description: "JSON Pointer or field path" },
      message: { type: "string" },
      code: { type: "string" },
    },
    additionalProperties: false,
  },
  ErrorResponse: {
    type: "object",
    required: ["error"],
    properties: {
      error: {
        type: "object",
        required: ["code", "message"],
        properties: {
          code: ref("ErrorCode"),
          message: { type: "string" },
          details: { type: "array", items: ref("ErrorDetail") },
          requestId: { type: "string", format: "uuid" },
          retryAfterSeconds: { type: "integer", minimum: 0 },
        },
        additionalProperties: false,
      },
    },
    additionalProperties: false,
  },
  Id: {
    type: "string",
    minLength: 1,
    maxLength: 64,
    description: "CUID or stable public id",
    example: "clx1abc2def3ghi4jkl5",
  },
  DateTime: {
    type: "string",
    format: "date-time",
    example: "2026-10-30T08:00:00.000Z",
  },
  DateOnly: {
    type: "string",
    format: "date",
    example: "2024-06-01",
  },
  Url: {
    type: "string",
    format: "uri",
    maxLength: 2048,
  },
  Email: {
    type: "string",
    format: "email",
    maxLength: 320,
  },
  MoneyAmount: {
    type: "object",
    required: ["currency", "amount"],
    properties: {
      currency: { type: "string", minLength: 3, maxLength: 3, example: "USD" },
      amount: { type: "number", minimum: 0, example: 120000 },
    },
    additionalProperties: false,
  },
  SalaryRange: {
    type: "object",
    properties: {
      min: ref("MoneyAmount"),
      max: ref("MoneyAmount"),
      period: {
        type: "string",
        enum: ["year", "month", "hour", "day", "week"],
        default: "year",
      },
      display: { type: "string", example: "$100k–$140k / year" },
    },
    additionalProperties: false,
  },
  PaginationMeta: {
    type: "object",
    required: ["page", "pageSize", "totalItems", "totalPages"],
    properties: {
      page: { type: "integer", minimum: 1 },
      pageSize: { type: "integer", minimum: 1, maximum: 100 },
      totalItems: { type: "integer", minimum: 0 },
      totalPages: { type: "integer", minimum: 0 },
      nextCursor: { type: ["string", "null"] },
    },
    additionalProperties: false,
  },
  CursorPage: {
    type: "object",
    required: ["items", "nextCursor"],
    properties: {
      items: { type: "array", items: {} },
      nextCursor: { type: ["string", "null"] },
      hasMore: { type: "boolean" },
    },
  },

  // ─── Auth & Accounts ───────────────────────────────────────────────
  UserRole: {
    type: "string",
    enum: ["candidate", "recruiter", "admin"],
  },
  OnboardingStatus: {
    type: "string",
    enum: ["not_started", "in_progress", "completed"],
  },
  User: {
    type: "object",
    required: ["id", "clerkId", "email", "roles", "onboardingStatus", "createdAt", "updatedAt"],
    properties: {
      id: ref("Id"),
      clerkId: { type: "string" },
      email: ref("Email"),
      name: { type: ["string", "null"] },
      imageUrl: { type: ["string", "null"], format: "uri" },
      roles: {
        type: "array",
        items: ref("UserRole"),
        minItems: 1,
        uniqueItems: true,
      },
      primaryRole: ref("UserRole"),
      onboardingStatus: ref("OnboardingStatus"),
      emailVerified: { type: "boolean" },
      createdAt: ref("DateTime"),
      updatedAt: ref("DateTime"),
    },
    additionalProperties: false,
  },
  UpdateMeRequest: {
    type: "object",
    properties: {
      name: { type: "string", minLength: 1, maxLength: 200 },
      imageUrl: { type: ["string", "null"], format: "uri" },
      primaryRole: ref("UserRole"),
    },
    additionalProperties: false,
  },
  OnboardingGoals: {
    type: "object",
    properties: {
      targetRoles: { type: "array", items: { type: "string" }, maxItems: 20 },
      targetLocations: { type: "array", items: { type: "string" }, maxItems: 20 },
      workplacePreference: {
        type: "array",
        items: { type: "string", enum: ["remote", "hybrid", "onsite"] },
      },
      jobTypes: {
        type: "array",
        items: {
          type: "string",
          enum: ["full_time", "part_time", "contract", "internship", "temporary"],
        },
      },
      salaryExpectation: ref("SalaryRange"),
      noticePeriodDays: { type: ["integer", "null"], minimum: 0, maximum: 365 },
      willingToRelocate: { type: "boolean" },
    },
    additionalProperties: false,
  },
  CompleteOnboardingRequest: {
    type: "object",
    required: ["role"],
    properties: {
      role: ref("UserRole"),
      goals: ref("OnboardingGoals"),
      resumeUploadId: { type: ["string", "null"], description: "Optional parsed upload to seed profile" },
      startFresh: { type: "boolean", default: false },
      consent: {
        type: "object",
        required: ["modelProcessing", "privacyPolicyAcceptedAt"],
        properties: {
          modelProcessing: {
            type: "boolean",
            description: "Consent for LLM processing of resume/profile PII",
          },
          privacyPolicyAcceptedAt: ref("DateTime"),
          marketingEmails: { type: "boolean", default: false },
        },
        additionalProperties: false,
      },
    },
    additionalProperties: false,
  },
  DataExportJob: {
    type: "object",
    required: ["id", "status", "createdAt"],
    properties: {
      id: ref("Id"),
      status: {
        type: "string",
        enum: ["queued", "processing", "ready", "failed", "expired"],
      },
      downloadUrl: { type: ["string", "null"], format: "uri" },
      expiresAt: { type: ["string", "null"], format: "date-time" },
      createdAt: ref("DateTime"),
      completedAt: { type: ["string", "null"], format: "date-time" },
    },
    additionalProperties: false,
  },
  DeleteAccountRequest: {
    type: "object",
    required: ["confirmation"],
    properties: {
      confirmation: {
        type: "string",
        const: "DELETE_MY_ACCOUNT",
        description: "Must equal DELETE_MY_ACCOUNT",
      },
      reason: { type: "string", maxLength: 1000 },
    },
    additionalProperties: false,
  },
  ClerkWebhookEvent: {
    type: "object",
    description: "Passthrough Clerk/Svix webhook envelope; verified via Svix headers",
    required: ["type", "data"],
    properties: {
      type: {
        type: "string",
        enum: ["user.created", "user.updated", "user.deleted", "session.created", "session.ended"],
      },
      data: { type: "object", additionalProperties: true },
      object: { type: "string" },
    },
  },

  // ─── Profile ───────────────────────────────────────────────────────
  ProfileVisibility: {
    type: "string",
    enum: ["private", "unlisted", "public"],
  },
  EducationItem: {
    type: "object",
    required: ["id", "institution", "degree"],
    properties: {
      id: ref("Id"),
      institution: { type: "string", maxLength: 300 },
      degree: { type: "string", maxLength: 200 },
      fieldOfStudy: { type: ["string", "null"], maxLength: 200 },
      location: { type: ["string", "null"] },
      startDate: { type: ["string", "null"], format: "date" },
      endDate: { type: ["string", "null"], format: "date" },
      isCurrent: { type: "boolean", default: false },
      gpa: { type: ["string", "null"] },
      description: { type: ["string", "null"], maxLength: 5000 },
      highlights: { type: "array", items: { type: "string" }, maxItems: 20 },
    },
    additionalProperties: false,
  },
  ExperienceItem: {
    type: "object",
    required: ["id", "company", "title"],
    properties: {
      id: ref("Id"),
      company: { type: "string", maxLength: 300 },
      title: { type: "string", maxLength: 200 },
      location: { type: ["string", "null"] },
      employmentType: {
        type: ["string", "null"],
        enum: ["full_time", "part_time", "contract", "internship", "freelance", null],
      },
      startDate: { type: ["string", "null"], format: "date" },
      endDate: { type: ["string", "null"], format: "date" },
      isCurrent: { type: "boolean", default: false },
      bullets: { type: "array", items: { type: "string", maxLength: 1000 }, maxItems: 30 },
      skills: { type: "array", items: { type: "string" }, maxItems: 50 },
    },
    additionalProperties: false,
  },
  ProjectItem: {
    type: "object",
    required: ["id", "name"],
    properties: {
      id: ref("Id"),
      name: { type: "string", maxLength: 200 },
      description: { type: ["string", "null"], maxLength: 5000 },
      url: { type: ["string", "null"], format: "uri" },
      repoUrl: { type: ["string", "null"], format: "uri" },
      startDate: { type: ["string", "null"], format: "date" },
      endDate: { type: ["string", "null"], format: "date" },
      bullets: { type: "array", items: { type: "string" }, maxItems: 20 },
      skills: { type: "array", items: { type: "string" }, maxItems: 50 },
    },
    additionalProperties: false,
  },
  CertificationItem: {
    type: "object",
    required: ["id", "name"],
    properties: {
      id: ref("Id"),
      name: { type: "string", maxLength: 300 },
      issuer: { type: ["string", "null"] },
      issueDate: { type: ["string", "null"], format: "date" },
      expiryDate: { type: ["string", "null"], format: "date" },
      credentialId: { type: ["string", "null"] },
      credentialUrl: { type: ["string", "null"], format: "uri" },
    },
    additionalProperties: false,
  },
  AchievementItem: {
    type: "object",
    required: ["id", "title"],
    properties: {
      id: ref("Id"),
      title: { type: "string", maxLength: 300 },
      description: { type: ["string", "null"], maxLength: 2000 },
      date: { type: ["string", "null"], format: "date" },
      url: { type: ["string", "null"], format: "uri" },
    },
    additionalProperties: false,
  },
  ProfileLinks: {
    type: "object",
    properties: {
      github: { type: ["string", "null"], format: "uri" },
      linkedin: { type: ["string", "null"], format: "uri" },
      portfolio: { type: ["string", "null"], format: "uri" },
      website: { type: ["string", "null"], format: "uri" },
      twitter: { type: ["string", "null"], format: "uri" },
      other: {
        type: "array",
        items: {
          type: "object",
          required: ["label", "url"],
          properties: {
            label: { type: "string", maxLength: 100 },
            url: { type: "string", format: "uri" },
          },
          additionalProperties: false,
        },
        maxItems: 10,
      },
    },
    additionalProperties: false,
  },
  JobPreferences: {
    type: "object",
    properties: {
      roles: { type: "array", items: { type: "string" }, maxItems: 20 },
      locations: { type: "array", items: { type: "string" }, maxItems: 20 },
      remote: {
        type: "string",
        enum: ["remote_only", "hybrid_ok", "onsite_ok", "any"],
        default: "any",
      },
      salary: ref("SalaryRange"),
      jobTypes: {
        type: "array",
        items: {
          type: "string",
          enum: ["full_time", "part_time", "contract", "internship", "temporary"],
        },
      },
      noticePeriodDays: { type: ["integer", "null"], minimum: 0, maximum: 365 },
      seniority: {
        type: "array",
        items: {
          type: "string",
          enum: ["intern", "junior", "mid", "senior", "staff", "principal", "lead", "manager", "director", "executive"],
        },
      },
    },
    additionalProperties: false,
  },
  NormalizedSkill: {
    type: "object",
    required: ["id", "name", "canonicalName"],
    properties: {
      id: ref("Id"),
      name: { type: "string", description: "Display / raw mention" },
      canonicalName: { type: "string", description: "Taxonomy canonical label", example: "React" },
      taxonomyId: { type: ["string", "null"] },
      category: {
        type: ["string", "null"],
        enum: ["language", "framework", "tool", "cloud", "soft", "domain", "other", null],
      },
      proficiency: {
        type: ["string", "null"],
        enum: ["beginner", "intermediate", "advanced", "expert", null],
      },
      yearsExperience: { type: ["number", "null"], minimum: 0, maximum: 50 },
      aliases: { type: "array", items: { type: "string" } },
    },
    additionalProperties: false,
  },
  CompletenessBreakdown: {
    type: "object",
    required: ["section", "weight", "score", "maxScore", "missing"],
    properties: {
      section: {
        type: "string",
        enum: [
          "basics",
          "summary",
          "experience",
          "education",
          "skills",
          "projects",
          "certifications",
          "links",
          "preferences",
        ],
      },
      weight: { type: "number", minimum: 0, maximum: 1 },
      score: { type: "number", minimum: 0 },
      maxScore: { type: "number", minimum: 0 },
      missing: { type: "array", items: { type: "string" } },
    },
    additionalProperties: false,
  },
  ProfileCompleteness: {
    type: "object",
    required: ["score", "maxScore", "percent", "sections"],
    properties: {
      score: { type: "number" },
      maxScore: { type: "number" },
      percent: { type: "integer", minimum: 0, maximum: 100 },
      sections: { type: "array", items: ref("CompletenessBreakdown") },
      suggestions: { type: "array", items: { type: "string" } },
    },
    additionalProperties: false,
  },
  Profile: {
    type: "object",
    required: [
      "id",
      "userId",
      "slug",
      "visibility",
      "fullName",
      "skills",
      "education",
      "experience",
      "projects",
      "certifications",
      "achievements",
      "links",
      "preferences",
      "completeness",
      "createdAt",
      "updatedAt",
    ],
    properties: {
      id: ref("Id"),
      userId: ref("Id"),
      slug: {
        type: "string",
        pattern: "^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$",
        example: "alex-chen",
      },
      visibility: ref("ProfileVisibility"),
      fullName: { type: "string", maxLength: 200 },
      headline: { type: ["string", "null"], maxLength: 200 },
      about: { type: ["string", "null"], maxLength: 10000 },
      location: { type: ["string", "null"] },
      email: { type: ["string", "null"], format: "email" },
      phone: { type: ["string", "null"] },
      skills: { type: "array", items: ref("NormalizedSkill") },
      education: { type: "array", items: ref("EducationItem") },
      experience: { type: "array", items: ref("ExperienceItem") },
      projects: { type: "array", items: ref("ProjectItem") },
      certifications: { type: "array", items: ref("CertificationItem") },
      achievements: { type: "array", items: ref("AchievementItem") },
      links: ref("ProfileLinks"),
      preferences: ref("JobPreferences"),
      completeness: ref("ProfileCompleteness"),
      syncedWithResumeId: { type: ["string", "null"] },
      lastSyncedAt: { type: ["string", "null"], format: "date-time" },
      createdAt: ref("DateTime"),
      updatedAt: ref("DateTime"),
    },
    additionalProperties: false,
  },
  PublicProfile: {
    type: "object",
    required: ["slug", "fullName", "visibility", "skills", "experience", "education", "projects"],
    properties: {
      slug: { type: "string" },
      fullName: { type: "string" },
      headline: { type: ["string", "null"] },
      about: { type: ["string", "null"] },
      location: { type: ["string", "null"] },
      visibility: { type: "string", enum: ["unlisted", "public"] },
      skills: { type: "array", items: ref("NormalizedSkill") },
      experience: { type: "array", items: ref("ExperienceItem") },
      education: { type: "array", items: ref("EducationItem") },
      projects: { type: "array", items: ref("ProjectItem") },
      certifications: { type: "array", items: ref("CertificationItem") },
      achievements: { type: "array", items: ref("AchievementItem") },
      links: ref("ProfileLinks"),
    },
    additionalProperties: false,
  },
  UpdateProfileRequest: {
    type: "object",
    properties: {
      slug: {
        type: "string",
        pattern: "^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$",
      },
      visibility: ref("ProfileVisibility"),
      fullName: { type: "string", minLength: 1, maxLength: 200 },
      headline: { type: ["string", "null"], maxLength: 200 },
      about: { type: ["string", "null"], maxLength: 10000 },
      location: { type: ["string", "null"] },
      email: { type: ["string", "null"], format: "email" },
      phone: { type: ["string", "null"] },
      skills: { type: "array", items: ref("NormalizedSkill") },
      education: { type: "array", items: ref("EducationItem") },
      experience: { type: "array", items: ref("ExperienceItem") },
      projects: { type: "array", items: ref("ProjectItem") },
      certifications: { type: "array", items: ref("CertificationItem") },
      achievements: { type: "array", items: ref("AchievementItem") },
      links: ref("ProfileLinks"),
      preferences: ref("JobPreferences"),
    },
    additionalProperties: false,
  },
  AutofillFromResumeRequest: {
    type: "object",
    required: ["resumeId"],
    properties: {
      resumeId: ref("Id"),
      mergeStrategy: {
        type: "string",
        enum: ["replace_empty", "replace_all", "merge"],
        default: "replace_empty",
      },
      sections: {
        type: "array",
        items: {
          type: "string",
          enum: ["basics", "skills", "experience", "education", "projects", "certifications", "links"],
        },
      },
    },
    additionalProperties: false,
  },
  SkillTaxonomyEntry: {
    type: "object",
    required: ["id", "canonicalName"],
    properties: {
      id: ref("Id"),
      canonicalName: { type: "string" },
      aliases: { type: "array", items: { type: "string" } },
      category: { type: ["string", "null"] },
      parentId: { type: ["string", "null"] },
    },
    additionalProperties: false,
  },

  // ─── Resume upload & parsing ───────────────────────────────────────
  ResumeFileFormat: {
    type: "string",
    enum: ["pdf", "docx"],
  },
  ParseJobStatus: {
    type: "string",
    enum: [
      "pending_upload",
      "uploaded",
      "queued",
      "extracting_text",
      "ocr_fallback",
      "llm_extracting",
      "normalizing_skills",
      "awaiting_review",
      "confirmed",
      "failed",
    ],
  },
  InitiateUploadRequest: {
    type: "object",
    required: ["fileName", "contentType", "byteSize", "sha256"],
    properties: {
      fileName: { type: "string", maxLength: 255 },
      contentType: {
        type: "string",
        enum: [
          "application/pdf",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ],
      },
      byteSize: { type: "integer", minimum: 1, maximum: 15728640, description: "Max 15MB" },
      sha256: { type: "string", pattern: "^[a-f0-9]{64}$" },
      consentModelProcessing: { type: "boolean", default: true },
    },
    additionalProperties: false,
  },
  InitiateUploadResponse: {
    type: "object",
    required: ["uploadId", "uploadUrl", "headers", "expiresAt"],
    properties: {
      uploadId: ref("Id"),
      uploadUrl: { type: "string", format: "uri", description: "Signed PUT URL to object storage" },
      headers: {
        type: "object",
        additionalProperties: { type: "string" },
        description: "Required headers when PUT-ing the file",
      },
      expiresAt: ref("DateTime"),
    },
    additionalProperties: false,
  },
  ParsedResumeData: {
    type: "object",
    description: "LLM-extracted resume JSON validated with Zod on the server",
    properties: {
      fullName: { type: ["string", "null"] },
      title: { type: ["string", "null"] },
      email: { type: ["string", "null"], format: "email" },
      phone: { type: ["string", "null"] },
      location: { type: ["string", "null"] },
      summary: { type: ["string", "null"] },
      links: ref("ProfileLinks"),
      skills: { type: "array", items: ref("NormalizedSkill") },
      experience: { type: "array", items: ref("ExperienceItem") },
      education: { type: "array", items: ref("EducationItem") },
      projects: { type: "array", items: ref("ProjectItem") },
      certifications: { type: "array", items: ref("CertificationItem") },
      achievements: { type: "array", items: ref("AchievementItem") },
      rawWarnings: { type: "array", items: { type: "string" } },
    },
    additionalProperties: false,
  },
  ResumeUpload: {
    type: "object",
    required: ["id", "status", "fileName", "contentType", "byteSize", "createdAt"],
    properties: {
      id: ref("Id"),
      status: ref("ParseJobStatus"),
      fileName: { type: "string" },
      contentType: { type: "string" },
      byteSize: { type: "integer" },
      format: ref("ResumeFileFormat"),
      storageKey: { type: ["string", "null"] },
      textExtractionMethod: {
        type: ["string", "null"],
        enum: ["pdf_text", "docx_text", "ocr", null],
      },
      extractedTextPreview: { type: ["string", "null"], maxLength: 2000 },
      parsed: { oneOf: [ref("ParsedResumeData"), { type: "null" }] },
      parseErrors: { type: "array", items: { type: "string" } },
      resumeId: {
        type: ["string", "null"],
        description: "Set after user confirms review → creates Resume version",
      },
      versionLabel: { type: ["string", "null"] },
      createdAt: ref("DateTime"),
      updatedAt: ref("DateTime"),
      completedAt: { type: ["string", "null"], format: "date-time" },
    },
    additionalProperties: false,
  },
  ConfirmParsedResumeRequest: {
    type: "object",
    required: ["parsed"],
    properties: {
      parsed: ref("ParsedResumeData"),
      createResume: { type: "boolean", default: true },
      versionName: { type: "string", maxLength: 200, default: "v1 - Original (Uploaded)" },
      setAsCurrent: { type: "boolean", default: true },
      autofillProfile: { type: "boolean", default: true },
    },
    additionalProperties: false,
  },

  // ─── Resume builder ────────────────────────────────────────────────
  ResumeTemplateId: {
    type: "string",
    enum: ["ats_classic", "ats_modern", "compact", "executive", "two_column_safe"],
  },
  ResumeLayoutSettings: {
    type: "object",
    properties: {
      templateId: ref("ResumeTemplateId"),
      fontFamily: {
        type: "string",
        enum: ["georgia", "times", "calibri", "arial", "garamond", "helvetica"],
        default: "calibri",
      },
      fontSizePt: { type: "number", minimum: 9, maximum: 14, default: 11 },
      lineSpacing: { type: "number", minimum: 1, maximum: 1.5, default: 1.15 },
      marginInches: { type: "number", minimum: 0.4, maximum: 1.2, default: 0.6 },
      sectionOrder: {
        type: "array",
        items: {
          type: "string",
          enum: ["summary", "skills", "experience", "education", "projects", "certifications", "achievements"],
        },
        uniqueItems: true,
      },
      showPhoto: { type: "boolean", default: false },
      colorAccent: { type: "string", pattern: "^#[0-9A-Fa-f]{6}$", default: "#1F2937" },
    },
    additionalProperties: false,
  },
  OnePageFit: {
    type: "object",
    required: ["fitsOnePage", "estimatedPages", "overflowPercent"],
    properties: {
      fitsOnePage: { type: "boolean" },
      estimatedPages: { type: "number", minimum: 0 },
      overflowPercent: { type: "number", minimum: 0 },
      suggestions: { type: "array", items: { type: "string" } },
    },
    additionalProperties: false,
  },
  Resume: {
    type: "object",
    required: [
      "id",
      "userId",
      "versionNumber",
      "versionName",
      "isCurrent",
      "fullName",
      "title",
      "email",
      "skills",
      "experience",
      "education",
      "projects",
      "certifications",
      "layout",
      "createdAt",
      "updatedAt",
    ],
    properties: {
      id: ref("Id"),
      userId: ref("Id"),
      versionNumber: { type: "integer", minimum: 1 },
      versionName: { type: "string" },
      isCurrent: { type: "boolean" },
      tailoredForJobId: { type: ["string", "null"] },
      sourceUploadId: { type: ["string", "null"] },
      parentResumeId: { type: ["string", "null"] },
      fullName: { type: "string" },
      title: { type: "string" },
      email: ref("Email"),
      phone: { type: ["string", "null"] },
      location: { type: ["string", "null"] },
      summary: { type: ["string", "null"] },
      links: ref("ProfileLinks"),
      skills: { type: "array", items: { type: "string" } },
      normalizedSkills: { type: "array", items: ref("NormalizedSkill") },
      experience: { type: "array", items: ref("ExperienceItem") },
      education: { type: "array", items: ref("EducationItem") },
      projects: { type: "array", items: ref("ProjectItem") },
      certifications: { type: "array", items: { type: "string" } },
      certificationItems: { type: "array", items: ref("CertificationItem") },
      achievements: { type: "array", items: ref("AchievementItem") },
      layout: ref("ResumeLayoutSettings"),
      onePageFit: ref("OnePageFit"),
      createdAt: ref("DateTime"),
      updatedAt: ref("DateTime"),
    },
    additionalProperties: false,
  },
  CreateResumeRequest: {
    type: "object",
    required: ["versionName", "fullName", "title", "email"],
    properties: {
      versionName: { type: "string", maxLength: 200 },
      setAsCurrent: { type: "boolean", default: false },
      fullName: { type: "string" },
      title: { type: "string" },
      email: ref("Email"),
      phone: { type: ["string", "null"] },
      location: { type: ["string", "null"] },
      summary: { type: ["string", "null"] },
      links: ref("ProfileLinks"),
      skills: { type: "array", items: { type: "string" } },
      experience: { type: "array", items: ref("ExperienceItem") },
      education: { type: "array", items: ref("EducationItem") },
      projects: { type: "array", items: ref("ProjectItem") },
      certifications: { type: "array", items: { type: "string" } },
      layout: ref("ResumeLayoutSettings"),
      fromProfile: { type: "boolean", default: false },
      fromUploadId: { type: ["string", "null"] },
    },
    additionalProperties: false,
  },
  UpdateResumeRequest: {
    type: "object",
    properties: {
      versionName: { type: "string", maxLength: 200 },
      isCurrent: { type: "boolean" },
      fullName: { type: "string" },
      title: { type: "string" },
      email: ref("Email"),
      phone: { type: ["string", "null"] },
      location: { type: ["string", "null"] },
      summary: { type: ["string", "null"] },
      links: ref("ProfileLinks"),
      skills: { type: "array", items: { type: "string" } },
      experience: { type: "array", items: ref("ExperienceItem") },
      education: { type: "array", items: ref("EducationItem") },
      projects: { type: "array", items: ref("ProjectItem") },
      certifications: { type: "array", items: { type: "string" } },
      certificationItems: { type: "array", items: ref("CertificationItem") },
      achievements: { type: "array", items: ref("AchievementItem") },
      layout: ref("ResumeLayoutSettings"),
    },
    additionalProperties: false,
  },
  TailorResumeRequest: {
    type: "object",
    required: ["jobId"],
    properties: {
      jobId: ref("Id"),
      versionName: { type: "string", maxLength: 200 },
      includeAiRewrites: { type: "boolean", default: true },
    },
    additionalProperties: false,
  },
  ExportResumeRequest: {
    type: "object",
    required: ["format"],
    properties: {
      format: { type: "string", enum: ["pdf", "docx"] },
      atsSafe: { type: "boolean", default: true },
      templateId: ref("ResumeTemplateId"),
    },
    additionalProperties: false,
  },
  ExportResumeResponse: {
    type: "object",
    required: ["downloadUrl", "format", "expiresAt"],
    properties: {
      downloadUrl: { type: "string", format: "uri" },
      format: { type: "string", enum: ["pdf", "docx"] },
      byteSize: { type: "integer" },
      expiresAt: ref("DateTime"),
    },
    additionalProperties: false,
  },
  ResumeTemplate: {
    type: "object",
    required: ["id", "name", "atsSafe", "previewImageUrl"],
    properties: {
      id: ref("ResumeTemplateId"),
      name: { type: "string" },
      description: { type: "string" },
      atsSafe: { type: "boolean" },
      previewImageUrl: { type: "string", format: "uri" },
    },
    additionalProperties: false,
  },
  AiSummaryRequest: {
    type: "object",
    properties: {
      targetRole: { type: "string" },
      tone: { type: "string", enum: ["professional", "confident", "concise"], default: "professional" },
      maxWords: { type: "integer", minimum: 40, maximum: 120, default: 70 },
    },
    additionalProperties: false,
  },
  AiSummaryResponse: {
    type: "object",
    required: ["summary", "alternatives"],
    properties: {
      summary: { type: "string" },
      alternatives: { type: "array", items: { type: "string" }, maxItems: 3 },
      tokensUsed: { type: "integer" },
    },
    additionalProperties: false,
  },
  AiImproveBulletRequest: {
    type: "object",
    required: ["bullet", "format"],
    properties: {
      bullet: { type: "string", maxLength: 1000 },
      experienceId: { type: ["string", "null"] },
      format: { type: "string", enum: ["star", "xyz"], default: "xyz" },
      jobDescription: { type: ["string", "null"], maxLength: 20000 },
    },
    additionalProperties: false,
  },
  AiImproveBulletResponse: {
    type: "object",
    required: ["original", "suggestions"],
    properties: {
      original: { type: "string" },
      suggestions: {
        type: "array",
        items: {
          type: "object",
          required: ["text", "format"],
          properties: {
            text: { type: "string" },
            format: { type: "string", enum: ["star", "xyz"] },
            rationale: { type: "string" },
          },
          additionalProperties: false,
        },
      },
      tokensUsed: { type: "integer" },
    },
    additionalProperties: false,
  },
  AiSuggestSkillsRequest: {
    type: "object",
    properties: {
      jobId: { type: ["string", "null"] },
      jobDescription: { type: ["string", "null"], maxLength: 20000 },
      limit: { type: "integer", minimum: 1, maximum: 30, default: 10 },
    },
    additionalProperties: false,
  },
  AiSuggestSkillsResponse: {
    type: "object",
    required: ["suggestions"],
    properties: {
      suggestions: {
        type: "array",
        items: {
          type: "object",
          required: ["skill", "reason", "alreadyPresent"],
          properties: {
            skill: ref("NormalizedSkill"),
            reason: { type: "string" },
            alreadyPresent: { type: "boolean" },
          },
          additionalProperties: false,
        },
      },
      tokensUsed: { type: "integer" },
    },
    additionalProperties: false,
  },

  // ─── Resume analyser ───────────────────────────────────────────────
  AnalysisSeverity: {
    type: "string",
    enum: ["info", "low", "medium", "high", "critical"],
  },
  AtsRubricCategory: {
    type: "string",
    enum: [
      "format_parseability",
      "section_presence",
      "keyword_match",
      "length",
      "contact_info",
      "date_consistency",
      "impact",
      "brevity",
      "skills",
    ],
  },
  AtsCategoryScore: {
    type: "object",
    required: ["category", "score", "maxScore", "weight", "notes"],
    properties: {
      category: ref("AtsRubricCategory"),
      score: { type: "integer", minimum: 0, maximum: 100 },
      maxScore: { type: "integer", minimum: 0, maximum: 100 },
      weight: { type: "number", minimum: 0, maximum: 1 },
      notes: { type: "array", items: { type: "string" } },
    },
    additionalProperties: false,
  },
  AnalysisIssue: {
    type: "object",
    required: ["id", "severity", "category", "title", "message"],
    properties: {
      id: ref("Id"),
      severity: ref("AnalysisSeverity"),
      category: ref("AtsRubricCategory"),
      title: { type: "string" },
      message: { type: "string" },
      location: {
        type: "object",
        properties: {
          section: { type: "string" },
          experienceId: { type: ["string", "null"] },
          bulletIndex: { type: ["integer", "null"] },
        },
        additionalProperties: false,
      },
      suggestion: { type: ["string", "null"] },
    },
    additionalProperties: false,
  },
  ContentQualityFlags: {
    type: "object",
    properties: {
      weakVerbs: { type: "array", items: { type: "string" } },
      missingMetrics: { type: "array", items: { type: "string" } },
      vagueBullets: { type: "array", items: { type: "string" } },
      repetition: { type: "array", items: { type: "string" } },
      buzzwords: { type: "array", items: { type: "string" } },
    },
    additionalProperties: false,
  },
  BulletRewrite: {
    type: "object",
    required: ["id", "original", "suggested", "format", "status"],
    properties: {
      id: ref("Id"),
      experienceId: { type: ["string", "null"] },
      bulletIndex: { type: ["integer", "null"] },
      original: { type: "string" },
      suggested: { type: "string" },
      format: { type: "string", enum: ["star", "xyz"] },
      rationale: { type: ["string", "null"] },
      status: { type: "string", enum: ["pending", "accepted", "rejected"] },
    },
    additionalProperties: false,
  },
  JdMatchResult: {
    type: "object",
    required: ["matchScore", "matchedKeywords", "missingKeywords", "gaps"],
    properties: {
      matchScore: { type: "integer", minimum: 0, maximum: 100 },
      jobId: { type: ["string", "null"] },
      jobTitle: { type: ["string", "null"] },
      matchedKeywords: {
        type: "array",
        items: {
          type: "object",
          required: ["keyword", "countInResume", "countInJd"],
          properties: {
            keyword: { type: "string" },
            countInResume: { type: "integer" },
            countInJd: { type: "integer" },
          },
          additionalProperties: false,
        },
      },
      missingKeywords: { type: "array", items: { type: "string" } },
      gaps: {
        type: "array",
        items: {
          type: "object",
          required: ["type", "description"],
          properties: {
            type: {
              type: "string",
              enum: ["skill", "experience", "education", "certification", "other"],
            },
            description: { type: "string" },
            severity: ref("AnalysisSeverity"),
          },
          additionalProperties: false,
        },
      },
      keywordHeatmap: {
        type: "array",
        items: {
          type: "object",
          required: ["keyword", "weight", "present"],
          properties: {
            keyword: { type: "string" },
            weight: { type: "number", minimum: 0, maximum: 1 },
            present: { type: "boolean" },
          },
          additionalProperties: false,
        },
      },
    },
    additionalProperties: false,
  },
  ResumeAnalysis: {
    type: "object",
    required: [
      "id",
      "resumeId",
      "overallScore",
      "atsScore",
      "impactScore",
      "brevityScore",
      "skillsScore",
      "rubric",
      "issues",
      "rewrites",
      "createdAt",
    ],
    properties: {
      id: ref("Id"),
      resumeId: ref("Id"),
      overallScore: { type: "integer", minimum: 0, maximum: 100 },
      atsScore: { type: "integer", minimum: 0, maximum: 100 },
      impactScore: { type: "integer", minimum: 0, maximum: 100 },
      brevityScore: { type: "integer", minimum: 0, maximum: 100 },
      skillsScore: { type: "integer", minimum: 0, maximum: 100 },
      keySummary: { type: "string" },
      rubric: { type: "array", items: ref("AtsCategoryScore") },
      issues: { type: "array", items: ref("AnalysisIssue") },
      contentQuality: ref("ContentQualityFlags"),
      rewrites: { type: "array", items: ref("BulletRewrite") },
      jdMatch: { oneOf: [ref("JdMatchResult"), { type: "null" }] },
      targetRoles: { type: "array", items: { type: "string" } },
      recommendedJobIds: { type: "array", items: { type: "string" } },
      model: { type: "string", description: "LLM model used" },
      tokensUsed: { type: "integer" },
      createdAt: ref("DateTime"),
    },
    additionalProperties: false,
  },
  CreateAnalysisRequest: {
    type: "object",
    properties: {
      generateRewrites: { type: "boolean", default: true },
      rewriteFormat: { type: "string", enum: ["star", "xyz"], default: "xyz" },
      jobId: { type: ["string", "null"] },
      jobDescription: { type: ["string", "null"], maxLength: 30000 },
    },
    additionalProperties: false,
  },
  JdMatchRequest: {
    type: "object",
    properties: {
      jobId: { type: ["string", "null"] },
      jobDescription: { type: ["string", "null"], maxLength: 30000 },
    },
    additionalProperties: false,
  },
  RewriteDecisionRequest: {
    type: "object",
    required: ["rewriteIds", "decision"],
    properties: {
      rewriteIds: { type: "array", items: ref("Id"), minItems: 1 },
      decision: { type: "string", enum: ["accepted", "rejected"] },
      applyToResume: { type: "boolean", default: true, description: "When accepted, mutate resume bullets" },
    },
    additionalProperties: false,
  },
  ScoreHistoryPoint: {
    type: "object",
    required: ["analysisId", "resumeId", "versionName", "overallScore", "atsScore", "createdAt"],
    properties: {
      analysisId: ref("Id"),
      resumeId: ref("Id"),
      versionName: { type: "string" },
      overallScore: { type: "integer" },
      atsScore: { type: "integer" },
      impactScore: { type: "integer" },
      brevityScore: { type: "integer" },
      skillsScore: { type: "integer" },
      createdAt: ref("DateTime"),
    },
    additionalProperties: false,
  },

  // ─── Jobs ──────────────────────────────────────────────────────────
  WorkplaceType: {
    type: "string",
    enum: ["remote", "hybrid", "onsite"],
  },
  JobType: {
    type: "string",
    enum: ["full_time", "part_time", "contract", "internship", "temporary"],
  },
  JobSeniority: {
    type: "string",
    enum: ["intern", "junior", "mid", "senior", "staff", "principal", "lead", "manager", "director", "executive", "unknown"],
  },
  JobSource: {
    type: "string",
    enum: [
      "manual",
      "recruiter",
      "adzuna",
      "jooble",
      "remoteok",
      "greenhouse",
      "lever",
      "ashby",
      "company_scrape",
      "other",
    ],
  },
  JobStatus: {
    type: "string",
    enum: ["draft", "published", "expired", "filled", "removed", "pending_moderation"],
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
      "status",
      "source",
      "description",
      "postedAt",
      "createdAt",
      "updatedAt",
    ],
    properties: {
      id: ref("Id"),
      title: { type: "string" },
      company: { type: "string" },
      companyLogo: { type: ["string", "null"] },
      companyId: { type: ["string", "null"] },
      location: { type: "string" },
      locations: { type: "array", items: { type: "string" } },
      workplaceType: ref("WorkplaceType"),
      jobType: ref("JobType"),
      seniority: ref("JobSeniority"),
      salary: ref("SalaryRange"),
      salaryDisplay: { type: ["string", "null"] },
      experienceLabel: { type: ["string", "null"], example: "Senior (4-7 yrs)" },
      category: { type: ["string", "null"] },
      tags: { type: "array", items: { type: "string" } },
      skills: { type: "array", items: ref("NormalizedSkill") },
      featured: { type: "boolean", default: false },
      department: { type: ["string", "null"] },
      applicantCount: { type: "integer", minimum: 0 },
      description: { type: "string" },
      responsibilities: { type: "array", items: { type: "string" } },
      requirements: { type: "array", items: { type: "string" } },
      benefits: { type: "array", items: { type: "string" } },
      applyUrl: { type: ["string", "null"], format: "uri" },
      source: ref("JobSource"),
      sourceUrl: { type: ["string", "null"], format: "uri" },
      externalId: { type: ["string", "null"] },
      dedupeHash: { type: ["string", "null"] },
      status: ref("JobStatus"),
      expiresAt: { type: ["string", "null"], format: "date-time" },
      postedAt: ref("DateTime"),
      createdAt: ref("DateTime"),
      updatedAt: ref("DateTime"),
      matchPercent: {
        type: ["integer", "null"],
        minimum: 0,
        maximum: 100,
        description: "Present when requested for authenticated candidate",
      },
      saved: { type: ["boolean", "null"] },
      applied: { type: ["boolean", "null"] },
    },
    additionalProperties: false,
  },
  JobListResponse: {
    type: "object",
    required: ["items", "pagination"],
    properties: {
      items: { type: "array", items: ref("Job") },
      pagination: ref("PaginationMeta"),
      facets: {
        type: "object",
        properties: {
          workplaceType: {
            type: "object",
            additionalProperties: { type: "integer" },
          },
          jobType: { type: "object", additionalProperties: { type: "integer" } },
          seniority: { type: "object", additionalProperties: { type: "integer" } },
          category: { type: "object", additionalProperties: { type: "integer" } },
        },
        additionalProperties: false,
      },
    },
    additionalProperties: false,
  },
  CreateJobRequest: {
    type: "object",
    required: ["title", "company", "location", "workplaceType", "jobType", "description"],
    properties: {
      title: { type: "string", maxLength: 200 },
      company: { type: "string", maxLength: 200 },
      companyLogo: { type: ["string", "null"] },
      location: { type: "string" },
      locations: { type: "array", items: { type: "string" } },
      workplaceType: ref("WorkplaceType"),
      jobType: ref("JobType"),
      seniority: ref("JobSeniority"),
      salary: ref("SalaryRange"),
      experienceLabel: { type: ["string", "null"] },
      category: { type: ["string", "null"] },
      tags: { type: "array", items: { type: "string" }, maxItems: 30 },
      department: { type: ["string", "null"] },
      description: { type: "string", maxLength: 50000 },
      responsibilities: { type: "array", items: { type: "string" }, maxItems: 50 },
      requirements: { type: "array", items: { type: "string" }, maxItems: 50 },
      benefits: { type: "array", items: { type: "string" }, maxItems: 50 },
      applyUrl: { type: ["string", "null"], format: "uri" },
      status: { type: "string", enum: ["draft", "published"], default: "draft" },
      expiresAt: { type: ["string", "null"], format: "date-time" },
      featured: { type: "boolean", default: false },
    },
    additionalProperties: false,
  },
  UpdateJobRequest: {
    allOf: [
      { $ref: "#/components/schemas/CreateJobRequest" },
      {
        type: "object",
        properties: {
          status: ref("JobStatus"),
        },
      },
    ],
  },
  ApplyToJobRequest: {
    type: "object",
    properties: {
      resumeId: { type: ["string", "null"] },
      coverLetter: { type: ["string", "null"], maxLength: 10000 },
      notes: { type: ["string", "null"], maxLength: 5000 },
      externalApply: {
        type: "boolean",
        default: false,
        description: "User applied via external ATS; track only",
      },
    },
    additionalProperties: false,
  },
  JobAlert: {
    type: "object",
    required: ["id", "name", "query", "frequency", "active", "createdAt"],
    properties: {
      id: ref("Id"),
      name: { type: "string" },
      query: { type: "string" },
      filters: {
        type: "object",
        properties: {
          location: { type: "string" },
          workplaceType: { type: "array", items: ref("WorkplaceType") },
          jobType: { type: "array", items: ref("JobType") },
          skills: { type: "array", items: { type: "string" } },
          salaryMin: { type: "number" },
          postedWithinDays: { type: "integer" },
        },
        additionalProperties: false,
      },
      frequency: { type: "string", enum: ["instant", "daily", "weekly"] },
      active: { type: "boolean" },
      lastSentAt: { type: ["string", "null"], format: "date-time" },
      createdAt: ref("DateTime"),
    },
    additionalProperties: false,
  },
  CreateJobAlertRequest: {
    type: "object",
    required: ["name", "frequency"],
    properties: {
      name: { type: "string", maxLength: 120 },
      query: { type: "string", maxLength: 300 },
      filters: {
        type: "object",
        properties: {
          location: { type: "string" },
          workplaceType: { type: "array", items: ref("WorkplaceType") },
          jobType: { type: "array", items: ref("JobType") },
          skills: { type: "array", items: { type: "string" } },
          salaryMin: { type: "number" },
          postedWithinDays: { type: "integer" },
        },
        additionalProperties: false,
      },
      frequency: { type: "string", enum: ["instant", "daily", "weekly"] },
    },
    additionalProperties: false,
  },

  // ─── Recommendations ───────────────────────────────────────────────
  RecommendationReason: {
    type: "object",
    required: ["type", "label"],
    properties: {
      type: {
        type: "string",
        enum: ["skill_overlap", "embedding_similarity", "preference_fit", "seniority_fit", "recency", "salary_fit"],
      },
      label: { type: "string" },
      detail: { type: ["string", "null"] },
      weight: { type: "number" },
    },
    additionalProperties: false,
  },
  JobRecommendation: {
    type: "object",
    required: ["job", "score", "reasons", "matchedSkills", "missingSkills"],
    properties: {
      job: ref("Job"),
      score: { type: "number", minimum: 0, maximum: 1 },
      matchPercent: { type: "integer", minimum: 0, maximum: 100 },
      reasons: { type: "array", items: ref("RecommendationReason") },
      matchedSkills: { type: "array", items: { type: "string" } },
      missingSkills: { type: "array", items: { type: "string" } },
      components: {
        type: "object",
        properties: {
          skillOverlap: { type: "number" },
          embeddingSimilarity: { type: "number" },
          preferenceFit: { type: "number" },
          seniorityFit: { type: "number" },
          recency: { type: "number" },
        },
        additionalProperties: false,
      },
    },
    additionalProperties: false,
  },
  RecommendationFeedbackRequest: {
    type: "object",
    required: ["action"],
    properties: {
      action: {
        type: "string",
        enum: ["view", "save", "apply", "dismiss", "thumbs_up", "thumbs_down"],
      },
      reason: { type: ["string", "null"], maxLength: 500 },
    },
    additionalProperties: false,
  },
  SkillGapItem: {
    type: "object",
    required: ["skill", "frequency", "importance"],
    properties: {
      skill: ref("NormalizedSkill"),
      frequency: {
        type: "integer",
        description: "How many recommended jobs list this skill as missing",
      },
      importance: { type: "number", minimum: 0, maximum: 1 },
      learningResources: {
        type: "array",
        items: {
          type: "object",
          required: ["title", "url"],
          properties: {
            title: { type: "string" },
            url: { type: "string", format: "uri" },
            provider: { type: ["string", "null"] },
          },
          additionalProperties: false,
        },
      },
    },
    additionalProperties: false,
  },

  // ─── Applications ──────────────────────────────────────────────────
  ApplicationStatus: {
    type: "string",
    enum: ["saved", "applied", "interview", "offer", "rejected"],
  },
  ApplicationNote: {
    type: "object",
    required: ["id", "body", "createdAt"],
    properties: {
      id: ref("Id"),
      body: { type: "string" },
      createdAt: ref("DateTime"),
      updatedAt: { type: ["string", "null"], format: "date-time" },
    },
    additionalProperties: false,
  },
  ApplicationReminder: {
    type: "object",
    required: ["id", "remindAt", "message", "status"],
    properties: {
      id: ref("Id"),
      remindAt: ref("DateTime"),
      message: { type: "string" },
      status: { type: "string", enum: ["scheduled", "sent", "cancelled"] },
      createdAt: ref("DateTime"),
    },
    additionalProperties: false,
  },
  ApplicationTimelineEvent: {
    type: "object",
    required: ["id", "type", "occurredAt"],
    properties: {
      id: ref("Id"),
      type: {
        type: "string",
        enum: [
          "created",
          "status_changed",
          "note_added",
          "reminder_set",
          "resume_attached",
          "email_detected",
          "manual_update",
        ],
      },
      fromStatus: { type: ["string", "null"] },
      toStatus: { type: ["string", "null"] },
      message: { type: ["string", "null"] },
      metadata: { type: "object", additionalProperties: true },
      occurredAt: ref("DateTime"),
    },
    additionalProperties: false,
  },
  JobApplication: {
    type: "object",
    required: ["id", "userId", "jobId", "status", "appliedAt", "updatedAt"],
    properties: {
      id: ref("Id"),
      userId: ref("Id"),
      jobId: ref("Id"),
      job: ref("Job"),
      resumeId: { type: ["string", "null"] },
      resumeVersion: { type: ["string", "null"] },
      status: ref("ApplicationStatus"),
      notes: { type: ["string", "null"] },
      noteItems: { type: "array", items: ref("ApplicationNote") },
      reminders: { type: "array", items: ref("ApplicationReminder") },
      coverLetter: { type: ["string", "null"] },
      appliedAt: ref("DateTime"),
      updatedAt: ref("DateTime"),
    },
    additionalProperties: false,
  },
  UpdateApplicationRequest: {
    type: "object",
    properties: {
      status: ref("ApplicationStatus"),
      notes: { type: ["string", "null"], maxLength: 10000 },
      resumeId: { type: ["string", "null"] },
    },
    additionalProperties: false,
  },
  CreateNoteRequest: {
    type: "object",
    required: ["body"],
    properties: {
      body: { type: "string", minLength: 1, maxLength: 10000 },
    },
    additionalProperties: false,
  },
  CreateReminderRequest: {
    type: "object",
    required: ["remindAt", "message"],
    properties: {
      remindAt: ref("DateTime"),
      message: { type: "string", maxLength: 500 },
    },
    additionalProperties: false,
  },

  // ─── Notifications ─────────────────────────────────────────────────
  NotificationChannel: {
    type: "string",
    enum: ["email", "in_app"],
  },
  NotificationType: {
    type: "string",
    enum: [
      "job_match_digest",
      "job_alert",
      "deadline_reminder",
      "application_status",
      "parse_complete",
      "analysis_complete",
      "export_ready",
      "system",
    ],
  },
  Notification: {
    type: "object",
    required: ["id", "type", "title", "read", "createdAt"],
    properties: {
      id: ref("Id"),
      type: ref("NotificationType"),
      title: { type: "string" },
      body: { type: ["string", "null"] },
      href: { type: ["string", "null"] },
      read: { type: "boolean" },
      metadata: { type: "object", additionalProperties: true },
      createdAt: ref("DateTime"),
    },
    additionalProperties: false,
  },
  NotificationPreferences: {
    type: "object",
    required: ["emailDigest", "jobAlerts", "deadlineReminders", "productUpdates"],
    properties: {
      emailDigest: {
        type: "object",
        properties: {
          enabled: { type: "boolean" },
          frequency: { type: "string", enum: ["off", "daily", "weekly"] },
        },
        additionalProperties: false,
      },
      jobAlerts: { type: "boolean" },
      deadlineReminders: { type: "boolean" },
      productUpdates: { type: "boolean" },
      channels: {
        type: "object",
        properties: {
          email: { type: "boolean" },
          inApp: { type: "boolean" },
        },
        additionalProperties: false,
      },
    },
    additionalProperties: false,
  },

  // ─── Recruiter ─────────────────────────────────────────────────────
  Company: {
    type: "object",
    required: ["id", "name", "slug", "createdAt"],
    properties: {
      id: ref("Id"),
      name: { type: "string" },
      slug: { type: "string" },
      website: { type: ["string", "null"], format: "uri" },
      logoUrl: { type: ["string", "null"], format: "uri" },
      description: { type: ["string", "null"] },
      locations: { type: "array", items: { type: "string" } },
      size: {
        type: ["string", "null"],
        enum: ["1-10", "11-50", "51-200", "201-500", "501-1000", "1001-5000", "5000+", null],
      },
      createdAt: ref("DateTime"),
      updatedAt: ref("DateTime"),
    },
    additionalProperties: false,
  },
  UpdateCompanyRequest: {
    type: "object",
    properties: {
      name: { type: "string", maxLength: 200 },
      website: { type: ["string", "null"], format: "uri" },
      logoUrl: { type: ["string", "null"], format: "uri" },
      description: { type: ["string", "null"], maxLength: 10000 },
      locations: { type: "array", items: { type: "string" } },
      size: {
        type: ["string", "null"],
        enum: ["1-10", "11-50", "51-200", "201-500", "501-1000", "1001-5000", "5000+", null],
      },
    },
    additionalProperties: false,
  },
  RankedApplicant: {
    type: "object",
    required: ["applicationId", "userId", "matchScore", "status", "appliedAt"],
    properties: {
      applicationId: ref("Id"),
      userId: ref("Id"),
      candidateName: { type: "string" },
      headline: { type: ["string", "null"] },
      matchScore: { type: "integer", minimum: 0, maximum: 100 },
      matchedSkills: { type: "array", items: { type: "string" } },
      missingSkills: { type: "array", items: { type: "string" } },
      status: ref("ApplicationStatus"),
      shortlisted: { type: "boolean" },
      resumeId: { type: ["string", "null"] },
      profileSlug: { type: ["string", "null"] },
      appliedAt: ref("DateTime"),
    },
    additionalProperties: false,
  },
  CandidateSearchResult: {
    type: "object",
    required: ["userId", "fullName", "matchScore"],
    properties: {
      userId: ref("Id"),
      fullName: { type: "string" },
      headline: { type: ["string", "null"] },
      location: { type: ["string", "null"] },
      skills: { type: "array", items: { type: "string" } },
      matchScore: { type: "integer", minimum: 0, maximum: 100 },
      profileSlug: { type: ["string", "null"] },
      yearsExperience: { type: ["number", "null"] },
    },
    additionalProperties: false,
  },

  // ─── Admin & Ops ───────────────────────────────────────────────────
  ModerationAction: {
    type: "string",
    enum: ["approve", "reject", "feature", "unfeature", "expire", "remove"],
  },
  ScraperHealth: {
    type: "object",
    required: ["source", "status", "lastRunAt"],
    properties: {
      source: ref("JobSource"),
      status: { type: "string", enum: ["healthy", "degraded", "failing", "paused"] },
      lastRunAt: { type: ["string", "null"], format: "date-time" },
      lastSuccessAt: { type: ["string", "null"], format: "date-time" },
      jobsFetched: { type: "integer" },
      jobsUpserted: { type: "integer" },
      errorRate: { type: "number", minimum: 0, maximum: 1 },
      lastError: { type: ["string", "null"] },
    },
    additionalProperties: false,
  },
  FeatureFlag: {
    type: "object",
    required: ["key", "enabled"],
    properties: {
      key: { type: "string" },
      enabled: { type: "boolean" },
      description: { type: "string" },
      percentage: { type: "integer", minimum: 0, maximum: 100, default: 100 },
      roles: { type: "array", items: ref("UserRole") },
      updatedAt: ref("DateTime"),
    },
    additionalProperties: false,
  },
  LlmUsageSummary: {
    type: "object",
    required: ["periodStart", "periodEnd", "totalTokens", "totalCostUsd", "byFeature"],
    properties: {
      periodStart: ref("DateTime"),
      periodEnd: ref("DateTime"),
      totalTokens: { type: "integer" },
      totalCostUsd: { type: "number" },
      byFeature: {
        type: "object",
        additionalProperties: {
          type: "object",
          properties: {
            tokens: { type: "integer" },
            costUsd: { type: "number" },
            requests: { type: "integer" },
          },
        },
      },
      byUserTop: {
        type: "array",
        items: {
          type: "object",
          properties: {
            userId: ref("Id"),
            tokens: { type: "integer" },
            costUsd: { type: "number" },
          },
        },
      },
    },
    additionalProperties: false,
  },
  AdminUser: {
    allOf: [
      { $ref: "#/components/schemas/User" },
      {
        type: "object",
        properties: {
          suspended: { type: "boolean" },
          aiQuotaRemaining: { type: "integer" },
          lastActiveAt: { type: ["string", "null"], format: "date-time" },
        },
      },
    ],
  },
  UpdateAdminUserRequest: {
    type: "object",
    properties: {
      roles: { type: "array", items: ref("UserRole"), minItems: 1 },
      suspended: { type: "boolean" },
      aiQuotaOverride: { type: ["integer", "null"], minimum: 0 },
    },
    additionalProperties: false,
  },
  AiQuotaStatus: {
    type: "object",
    required: ["feature", "used", "limit", "resetsAt"],
    properties: {
      feature: {
        type: "string",
        enum: [
          "resume_parse",
          "resume_analyze",
          "bullet_rewrite",
          "summary_generate",
          "jd_match",
          "skill_suggest",
          "tailor_resume",
        ],
      },
      used: { type: "integer" },
      limit: { type: "integer" },
      resetsAt: ref("DateTime"),
    },
    additionalProperties: false,
  },

  // ─── List wrappers ─────────────────────────────────────────────────
  UserListResponse: {
    type: "object",
    required: ["items", "pagination"],
    properties: {
      items: { type: "array", items: ref("AdminUser") },
      pagination: ref("PaginationMeta"),
    },
    additionalProperties: false,
  },
  ResumeListResponse: {
    type: "object",
    required: ["items"],
    properties: {
      items: { type: "array", items: ref("Resume") },
    },
    additionalProperties: false,
  },
  ResumeUploadListResponse: {
    type: "object",
    required: ["items", "pagination"],
    properties: {
      items: { type: "array", items: ref("ResumeUpload") },
      pagination: ref("PaginationMeta"),
    },
    additionalProperties: false,
  },
  AnalysisListResponse: {
    type: "object",
    required: ["items"],
    properties: {
      items: { type: "array", items: ref("ResumeAnalysis") },
      scoreHistory: { type: "array", items: ref("ScoreHistoryPoint") },
    },
    additionalProperties: false,
  },
  ApplicationListResponse: {
    type: "object",
    required: ["items", "pagination"],
    properties: {
      items: { type: "array", items: ref("JobApplication") },
      pagination: ref("PaginationMeta"),
      countsByStatus: {
        type: "object",
        additionalProperties: { type: "integer" },
      },
    },
    additionalProperties: false,
  },
  NotificationListResponse: {
    type: "object",
    required: ["items", "pagination", "unreadCount"],
    properties: {
      items: { type: "array", items: ref("Notification") },
      pagination: ref("PaginationMeta"),
      unreadCount: { type: "integer", minimum: 0 },
    },
    additionalProperties: false,
  },
  RecommendationListResponse: {
    type: "object",
    required: ["items", "generatedAt"],
    properties: {
      items: { type: "array", items: ref("JobRecommendation") },
      generatedAt: ref("DateTime"),
      coldStart: { type: "boolean" },
      pagination: ref("PaginationMeta"),
    },
    additionalProperties: false,
  },
  SkillGapListResponse: {
    type: "object",
    required: ["items"],
    properties: {
      items: { type: "array", items: ref("SkillGapItem") },
      basedOnRecommendationCount: { type: "integer" },
    },
    additionalProperties: false,
  },
  OkResponse: {
    type: "object",
    required: ["ok"],
    properties: {
      ok: { type: "boolean", const: true },
    },
    additionalProperties: false,
  },
}

const parameters = {
  PageParam: {
    name: "page",
    in: "query",
    schema: { type: "integer", minimum: 1, default: 1 },
  },
  PageSizeParam: {
    name: "pageSize",
    in: "query",
    schema: { type: "integer", minimum: 1, maximum: 100, default: 20 },
  },
  CursorParam: {
    name: "cursor",
    in: "query",
    schema: { type: "string" },
    description: "Opaque cursor for keyset pagination",
  },
  SortParam: {
    name: "sort",
    in: "query",
    schema: {
      type: "string",
      enum: ["relevance", "posted_at_desc", "posted_at_asc", "salary_desc", "match_desc"],
      default: "relevance",
    },
  },
  ResumeIdPath: {
    name: "resumeId",
    in: "path",
    required: true,
    schema: ref("Id"),
  },
  UploadIdPath: {
    name: "uploadId",
    in: "path",
    required: true,
    schema: ref("Id"),
  },
  AnalysisIdPath: {
    name: "analysisId",
    in: "path",
    required: true,
    schema: ref("Id"),
  },
  JobIdPath: {
    name: "jobId",
    in: "path",
    required: true,
    schema: ref("Id"),
  },
  ApplicationIdPath: {
    name: "applicationId",
    in: "path",
    required: true,
    schema: ref("Id"),
  },
  NotificationIdPath: {
    name: "notificationId",
    in: "path",
    required: true,
    schema: ref("Id"),
  },
  AlertIdPath: {
    name: "alertId",
    in: "path",
    required: true,
    schema: ref("Id"),
  },
  UserIdPath: {
    name: "userId",
    in: "path",
    required: true,
    schema: ref("Id"),
  },
  SlugPath: {
    name: "slug",
    in: "path",
    required: true,
    schema: { type: "string", pattern: "^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$" },
  },
  FlagKeyPath: {
    name: "key",
    in: "path",
    required: true,
    schema: { type: "string", pattern: "^[a-z][a-z0-9_]{1,63}$" },
  },
}

const responses = {
  BadRequest: {
    description: "Malformed request",
    content: jsonContent("ErrorResponse"),
  },
  Unauthorized: {
    description: "Missing or invalid Clerk JWT",
    content: jsonContent("ErrorResponse"),
  },
  Forbidden: {
    description: "Authenticated but lacking role/permission",
    content: jsonContent("ErrorResponse"),
  },
  NotFound: {
    description: "Resource not found",
    content: jsonContent("ErrorResponse"),
  },
  Conflict: {
    description: "Conflict (duplicate, state mismatch)",
    content: jsonContent("ErrorResponse"),
  },
  UnprocessableEntity: {
    description: "Semantic validation failed",
    content: jsonContent("ErrorResponse"),
  },
  TooManyRequests: {
    description: "Rate limit or AI quota exceeded",
    headers: {
      "Retry-After": {
        schema: { type: "integer" },
        description: "Seconds until retry is allowed",
      },
      "X-RateLimit-Limit": { schema: { type: "integer" } },
      "X-RateLimit-Remaining": { schema: { type: "integer" } },
      "X-RateLimit-Reset": { schema: { type: "integer" } },
    },
    content: jsonContent("ErrorResponse"),
  },
  InternalError: {
    description: "Unexpected server error",
    content: jsonContent("ErrorResponse"),
  },
}

const paths = {
  // ── Auth / me ──────────────────────────────────────────────────────
  "/v1/me": {
    get: op({
      tags: ["Auth"],
      operationId: "getMe",
      summary: "Get current authenticated user",
      security: bearerAuth,
      responses: { "200": { description: "Current user", content: jsonContent("User") } },
    }),
    patch: op({
      tags: ["Auth"],
      operationId: "updateMe",
      summary: "Update current user basics",
      security: bearerAuth,
      requestBody: { required: true, content: jsonContent("UpdateMeRequest") },
      responses: { "200": { description: "Updated user", content: jsonContent("User") } },
    }),
    delete: op({
      tags: ["Auth"],
      operationId: "deleteMe",
      summary: "Delete account and associated PII (GDPR)",
      security: bearerAuth,
      requestBody: { required: true, content: jsonContent("DeleteAccountRequest") },
      responses: { "202": { description: "Deletion accepted", content: jsonContent("OkResponse") } },
    }),
  },
  "/v1/me/onboarding": {
    post: op({
      tags: ["Auth"],
      operationId: "completeOnboarding",
      summary: "Complete onboarding wizard (role, goals, resume seed)",
      security: bearerAuth,
      requestBody: { required: true, content: jsonContent("CompleteOnboardingRequest") },
      responses: { "200": { description: "Onboarding completed", content: jsonContent("User") } },
    }),
  },
  "/v1/me/export": {
    post: op({
      tags: ["Auth"],
      operationId: "requestDataExport",
      summary: "Request GDPR-style personal data export archive",
      security: bearerAuth,
      responses: {
        "202": { description: "Export job queued", content: jsonContent("DataExportJob") },
      },
    }),
    get: op({
      tags: ["Auth"],
      operationId: "getDataExportStatus",
      summary: "Get latest data export job status / download URL",
      security: bearerAuth,
      responses: {
        "200": { description: "Export job", content: jsonContent("DataExportJob") },
      },
    }),
  },
  "/v1/me/ai-quotas": {
    get: op({
      tags: ["Auth"],
      operationId: "getMyAiQuotas",
      summary: "List AI feature quotas for current user",
      security: bearerAuth,
      responses: {
        "200": {
          description: "Quotas",
          content: jsonContent({
            type: "object",
            required: ["items"],
            properties: { items: { type: "array", items: ref("AiQuotaStatus") } },
          }),
        },
      },
    }),
  },
  "/v1/webhooks/clerk": {
    post: {
      tags: ["Auth"],
      operationId: "clerkWebhook",
      summary: "Clerk lifecycle webhook (Svix-signed)",
      security: [],
      parameters: [
        {
          name: "svix-id",
          in: "header",
          required: true,
          schema: { type: "string" },
        },
        {
          name: "svix-timestamp",
          in: "header",
          required: true,
          schema: { type: "string" },
        },
        {
          name: "svix-signature",
          in: "header",
          required: true,
          schema: { type: "string" },
        },
      ],
      requestBody: { required: true, content: jsonContent("ClerkWebhookEvent") },
      responses: {
        "200": { description: "Processed", content: jsonContent("OkResponse") },
        "400": resp("BadRequest"),
      },
    },
  },

  // ── Profile ────────────────────────────────────────────────────────
  "/v1/profile": {
    get: op({
      tags: ["Profile"],
      operationId: "getMyProfile",
      summary: "Get authenticated user's profile",
      security: bearerAuth,
      responses: { "200": { description: "Profile", content: jsonContent("Profile") } },
    }),
    put: op({
      tags: ["Profile"],
      operationId: "replaceMyProfile",
      summary: "Replace profile (full update)",
      security: bearerAuth,
      requestBody: { required: true, content: jsonContent("UpdateProfileRequest") },
      responses: { "200": { description: "Updated profile", content: jsonContent("Profile") } },
    }),
    patch: op({
      tags: ["Profile"],
      operationId: "patchMyProfile",
      summary: "Partial profile update (sectioned inline edit)",
      security: bearerAuth,
      requestBody: { required: true, content: jsonContent("UpdateProfileRequest") },
      responses: { "200": { description: "Updated profile", content: jsonContent("Profile") } },
    }),
  },
  "/v1/profile/completeness": {
    get: op({
      tags: ["Profile"],
      operationId: "getProfileCompleteness",
      summary: "Get profile completeness meter breakdown",
      security: bearerAuth,
      responses: {
        "200": { description: "Completeness", content: jsonContent("ProfileCompleteness") },
      },
    }),
  },
  "/v1/profile/autofill": {
    post: op({
      tags: ["Profile"],
      operationId: "autofillProfileFromResume",
      summary: "Prefill profile fields from a parsed/confirmed resume",
      security: bearerAuth,
      requestBody: { required: true, content: jsonContent("AutofillFromResumeRequest") },
      responses: { "200": { description: "Profile after autofill", content: jsonContent("Profile") } },
    }),
  },
  "/v1/profiles/{slug}": {
    get: op({
      tags: ["Profile"],
      operationId: "getPublicProfile",
      summary: "Public / unlisted profile by slug",
      security: bearerOrPublic,
      parameters: [param("SlugPath")],
      responses: {
        "200": { description: "Public profile", content: jsonContent("PublicProfile") },
      },
    }),
  },
  "/v1/skills/taxonomy": {
    get: op({
      tags: ["Profile"],
      operationId: "listSkillTaxonomy",
      summary: "Browse skill taxonomy (paginated)",
      security: bearerAuth,
      parameters: [param("PageParam"), param("PageSizeParam"), {
        name: "category",
        in: "query",
        schema: { type: "string" },
      }],
      responses: {
        "200": {
          description: "Taxonomy page",
          content: jsonContent({
            type: "object",
            required: ["items", "pagination"],
            properties: {
              items: { type: "array", items: ref("SkillTaxonomyEntry") },
              pagination: ref("PaginationMeta"),
            },
          }),
        },
      },
    }),
  },
  "/v1/skills/search": {
    get: op({
      tags: ["Profile"],
      operationId: "searchSkills",
      summary: "Skill autocomplete / entity linking search",
      security: bearerAuth,
      parameters: [
        {
          name: "q",
          in: "query",
          required: true,
          schema: { type: "string", minLength: 1, maxLength: 100 },
          example: "ReactJS",
        },
        {
          name: "limit",
          in: "query",
          schema: { type: "integer", minimum: 1, maximum: 50, default: 10 },
        },
      ],
      responses: {
        "200": {
          description: "Matches with canonicalization",
          content: jsonContent({
            type: "object",
            required: ["items"],
            properties: {
              items: { type: "array", items: ref("SkillTaxonomyEntry") },
              normalizedQuery: {
                type: "string",
                description: "e.g. ReactJS → React",
                example: "React",
              },
            },
          }),
        },
      },
    }),
  },

  // ── Resume uploads / parsing ───────────────────────────────────────
  "/v1/resume-uploads": {
    get: op({
      tags: ["ResumeParsing"],
      operationId: "listResumeUploads",
      summary: "List resume upload/parse versions for current user",
      security: bearerAuth,
      parameters: [param("PageParam"), param("PageSizeParam")],
      responses: {
        "200": { description: "Uploads", content: jsonContent("ResumeUploadListResponse") },
      },
    }),
    post: op({
      tags: ["ResumeParsing"],
      operationId: "initiateResumeUpload",
      summary: "Initiate signed upload to object storage",
      security: bearerAuth,
      requestBody: { required: true, content: jsonContent("InitiateUploadRequest") },
      responses: {
        "201": { description: "Upload session created", content: jsonContent("InitiateUploadResponse") },
      },
    }),
  },
  "/v1/resume-uploads/{uploadId}/complete": {
    post: op({
      tags: ["ResumeParsing"],
      operationId: "completeResumeUpload",
      summary: "Mark PUT complete and enqueue async parse pipeline",
      security: bearerAuth,
      parameters: [param("UploadIdPath")],
      responses: {
        "202": { description: "Queued for parsing", content: jsonContent("ResumeUpload") },
      },
    }),
  },
  "/v1/resume-uploads/{uploadId}": {
    get: op({
      tags: ["ResumeParsing"],
      operationId: "getResumeUpload",
      summary: "Get upload + parse status / parsed payload",
      security: bearerAuth,
      parameters: [param("UploadIdPath")],
      responses: { "200": { description: "Upload", content: jsonContent("ResumeUpload") } },
    }),
  },
  "/v1/resume-uploads/{uploadId}/confirm": {
    post: op({
      tags: ["ResumeParsing"],
      operationId: "confirmParsedResume",
      summary: "Review screen: accept/correct parsed data and create Resume version",
      security: bearerAuth,
      parameters: [param("UploadIdPath")],
      requestBody: { required: true, content: jsonContent("ConfirmParsedResumeRequest") },
      responses: {
        "200": {
          description: "Confirmed",
          content: jsonContent({
            type: "object",
            required: ["upload", "resume"],
            properties: {
              upload: ref("ResumeUpload"),
              resume: ref("Resume"),
            },
          }),
        },
      },
    }),
  },

  // ── Resumes / builder ──────────────────────────────────────────────
  "/v1/resumes": {
    get: op({
      tags: ["ResumeBuilder"],
      operationId: "listResumes",
      summary: "List user's resumes (multiple versions / tailored copies)",
      security: bearerAuth,
      responses: { "200": { description: "Resumes", content: jsonContent("ResumeListResponse") } },
    }),
    post: op({
      tags: ["ResumeBuilder"],
      operationId: "createResume",
      summary: "Create resume from scratch, profile, or upload",
      security: bearerAuth,
      requestBody: { required: true, content: jsonContent("CreateResumeRequest") },
      responses: { "201": { description: "Created", content: jsonContent("Resume") } },
    }),
  },
  "/v1/resumes/{resumeId}": {
    get: op({
      tags: ["ResumeBuilder"],
      operationId: "getResume",
      summary: "Get resume by id",
      security: bearerAuth,
      parameters: [param("ResumeIdPath")],
      responses: { "200": { description: "Resume", content: jsonContent("Resume") } },
    }),
    put: op({
      tags: ["ResumeBuilder"],
      operationId: "replaceResume",
      summary: "Full replace of resume JSON (source of truth)",
      security: bearerAuth,
      parameters: [param("ResumeIdPath")],
      requestBody: { required: true, content: jsonContent("UpdateResumeRequest") },
      responses: { "200": { description: "Updated", content: jsonContent("Resume") } },
    }),
    patch: op({
      tags: ["ResumeBuilder"],
      operationId: "patchResume",
      summary: "Partial resume update",
      security: bearerAuth,
      parameters: [param("ResumeIdPath")],
      requestBody: { required: true, content: jsonContent("UpdateResumeRequest") },
      responses: { "200": { description: "Updated", content: jsonContent("Resume") } },
    }),
    delete: op({
      tags: ["ResumeBuilder"],
      operationId: "deleteResume",
      summary: "Delete resume version",
      security: bearerAuth,
      parameters: [param("ResumeIdPath")],
      responses: { "204": { description: "Deleted" } },
    }),
  },
  "/v1/resumes/{resumeId}/duplicate": {
    post: op({
      tags: ["ResumeBuilder"],
      operationId: "duplicateResume",
      summary: "Duplicate resume as a new version",
      security: bearerAuth,
      parameters: [param("ResumeIdPath")],
      requestBody: {
        required: false,
        content: jsonContent({
          type: "object",
          properties: {
            versionName: { type: "string" },
            setAsCurrent: { type: "boolean", default: false },
          },
          additionalProperties: false,
        }),
      },
      responses: { "201": { description: "Duplicated", content: jsonContent("Resume") } },
    }),
  },
  "/v1/resumes/{resumeId}/tailor": {
    post: op({
      tags: ["ResumeBuilder"],
      operationId: "tailorResumeForJob",
      summary: "Create tailored resume copy for a job",
      security: bearerAuth,
      parameters: [param("ResumeIdPath")],
      requestBody: { required: true, content: jsonContent("TailorResumeRequest") },
      responses: { "201": { description: "Tailored copy", content: jsonContent("Resume") } },
    }),
  },
  "/v1/resumes/{resumeId}/export": {
    post: op({
      tags: ["ResumeBuilder"],
      operationId: "exportResume",
      summary: "Export PDF (headless Chromium) or DOCX",
      security: bearerAuth,
      parameters: [param("ResumeIdPath")],
      requestBody: { required: true, content: jsonContent("ExportResumeRequest") },
      responses: {
        "202": { description: "Export ready (or generating)", content: jsonContent("ExportResumeResponse") },
      },
    }),
  },
  "/v1/resumes/{resumeId}/one-page-fit": {
    get: op({
      tags: ["ResumeBuilder"],
      operationId: "getResumeOnePageFit",
      summary: "One-page fit indicator for current layout",
      security: bearerAuth,
      parameters: [param("ResumeIdPath")],
      responses: { "200": { description: "Fit metrics", content: jsonContent("OnePageFit") } },
    }),
  },
  "/v1/resume-templates": {
    get: op({
      tags: ["ResumeBuilder"],
      operationId: "listResumeTemplates",
      summary: "List available resume templates",
      security: bearerAuth,
      responses: {
        "200": {
          description: "Templates",
          content: jsonContent({
            type: "object",
            required: ["items"],
            properties: { items: { type: "array", items: ref("ResumeTemplate") } },
          }),
        },
      },
    }),
  },
  "/v1/resumes/{resumeId}/ai/summary": {
    post: op({
      tags: ["ResumeBuilder"],
      operationId: "generateResumeSummary",
      summary: "AI assist: professional summary generator",
      security: bearerAuth,
      parameters: [param("ResumeIdPath")],
      requestBody: { required: false, content: jsonContent("AiSummaryRequest") },
      responses: { "200": { description: "Generated summary", content: jsonContent("AiSummaryResponse") } },
    }),
  },
  "/v1/resumes/{resumeId}/ai/improve-bullet": {
    post: op({
      tags: ["ResumeBuilder"],
      operationId: "improveResumeBullet",
      summary: "AI assist: bullet improver (STAR/XYZ)",
      security: bearerAuth,
      parameters: [param("ResumeIdPath")],
      requestBody: { required: true, content: jsonContent("AiImproveBulletRequest") },
      responses: {
        "200": { description: "Suggestions", content: jsonContent("AiImproveBulletResponse") },
      },
    }),
  },
  "/v1/resumes/{resumeId}/ai/suggest-skills": {
    post: op({
      tags: ["ResumeBuilder"],
      operationId: "suggestResumeSkills",
      summary: "AI assist: skill suggestions",
      security: bearerAuth,
      parameters: [param("ResumeIdPath")],
      requestBody: { required: false, content: jsonContent("AiSuggestSkillsRequest") },
      responses: {
        "200": { description: "Suggestions", content: jsonContent("AiSuggestSkillsResponse") },
      },
    }),
  },

  // ── Analyser ───────────────────────────────────────────────────────
  "/v1/resumes/{resumeId}/analyses": {
    get: op({
      tags: ["ResumeAnalyser"],
      operationId: "listResumeAnalyses",
      summary: "List analyses + score history for a resume",
      security: bearerAuth,
      parameters: [param("ResumeIdPath")],
      responses: {
        "200": { description: "Analyses", content: jsonContent("AnalysisListResponse") },
      },
    }),
    post: op({
      tags: ["ResumeAnalyser"],
      operationId: "createResumeAnalysis",
      summary: "Run ATS + content quality analysis (optional JD targeting)",
      security: bearerAuth,
      parameters: [param("ResumeIdPath")],
      requestBody: { required: false, content: jsonContent("CreateAnalysisRequest") },
      responses: {
        "202": {
          description: "Analysis started; may return completed payload when sync/fast path",
          content: jsonContent("ResumeAnalysis"),
        },
      },
    }),
  },
  "/v1/analyses/{analysisId}": {
    get: op({
      tags: ["ResumeAnalyser"],
      operationId: "getAnalysis",
      summary: "Get analysis by id (dashboard payload)",
      security: bearerAuth,
      parameters: [param("AnalysisIdPath")],
      responses: { "200": { description: "Analysis", content: jsonContent("ResumeAnalysis") } },
    }),
  },
  "/v1/analyses/{analysisId}/jd-match": {
    post: op({
      tags: ["ResumeAnalyser"],
      operationId: "runJdMatch",
      summary: "JD-targeted match score, missing keywords, gap list, heatmap",
      security: bearerAuth,
      parameters: [param("AnalysisIdPath")],
      requestBody: { required: true, content: jsonContent("JdMatchRequest") },
      responses: {
        "200": {
          description: "Updated analysis with jdMatch",
          content: jsonContent("ResumeAnalysis"),
        },
      },
    }),
  },
  "/v1/analyses/{analysisId}/rewrites": {
    post: op({
      tags: ["ResumeAnalyser"],
      operationId: "decideBulletRewrites",
      summary: "Accept/reject suggested bullet rewrites (side-by-side review)",
      security: bearerAuth,
      parameters: [param("AnalysisIdPath")],
      requestBody: { required: true, content: jsonContent("RewriteDecisionRequest") },
      responses: { "200": { description: "Updated analysis", content: jsonContent("ResumeAnalysis") } },
    }),
  },
  "/v1/me/score-history": {
    get: op({
      tags: ["ResumeAnalyser"],
      operationId: "getMyScoreHistory",
      summary: "Score history across all resume versions",
      security: bearerAuth,
      responses: {
        "200": {
          description: "History",
          content: jsonContent({
            type: "object",
            required: ["items"],
            properties: { items: { type: "array", items: ref("ScoreHistoryPoint") } },
          }),
        },
      },
    }),
  },

  // ── Jobs ───────────────────────────────────────────────────────────
  "/v1/jobs": {
    get: op({
      tags: ["Jobs"],
      operationId: "searchJobs",
      summary: "Search/list jobs with filters (Postgres FTS → Meilisearch later)",
      security: bearerOrPublic,
      parameters: [
        param("PageParam"),
        param("PageSizeParam"),
        param("SortParam"),
        { name: "q", in: "query", schema: { type: "string", maxLength: 300 } },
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
        {
          name: "seniority",
          in: "query",
          schema: { type: "array", items: ref("JobSeniority") },
          style: "form",
          explode: true,
        },
        {
          name: "skills",
          in: "query",
          schema: { type: "array", items: { type: "string" } },
          style: "form",
          explode: true,
        },
        { name: "salaryMin", in: "query", schema: { type: "number", minimum: 0 } },
        { name: "salaryMax", in: "query", schema: { type: "number", minimum: 0 } },
        {
          name: "postedWithinDays",
          in: "query",
          schema: { type: "integer", minimum: 1, maximum: 365 },
        },
        { name: "category", in: "query", schema: { type: "string" } },
        { name: "featured", in: "query", schema: { type: "boolean" } },
        {
          name: "includeMatch",
          in: "query",
          schema: { type: "boolean", default: false },
          description: "Attach matchPercent for authenticated candidate",
        },
      ],
      responses: { "200": { description: "Job page", content: jsonContent("JobListResponse") } },
    }),
    post: op({
      tags: ["Jobs", "Recruiter"],
      operationId: "createJob",
      summary: "Recruiter: create job posting",
      security: recruiterAuth,
      requestBody: { required: true, content: jsonContent("CreateJobRequest") },
      responses: { "201": { description: "Created", content: jsonContent("Job") } },
    }),
  },
  "/v1/jobs/{jobId}": {
    get: op({
      tags: ["Jobs"],
      operationId: "getJob",
      summary: "Job detail",
      security: bearerOrPublic,
      parameters: [
        param("JobIdPath"),
        {
          name: "includeMatch",
          in: "query",
          schema: { type: "boolean", default: false },
        },
      ],
      responses: { "200": { description: "Job", content: jsonContent("Job") } },
    }),
    patch: op({
      tags: ["Jobs", "Recruiter"],
      operationId: "updateJob",
      summary: "Recruiter: update job",
      security: recruiterAuth,
      parameters: [param("JobIdPath")],
      requestBody: { required: true, content: jsonContent("UpdateJobRequest") },
      responses: { "200": { description: "Updated", content: jsonContent("Job") } },
    }),
    delete: op({
      tags: ["Jobs", "Recruiter"],
      operationId: "deleteJob",
      summary: "Recruiter: soft-delete / remove job",
      security: recruiterAuth,
      parameters: [param("JobIdPath")],
      responses: { "204": { description: "Deleted" } },
    }),
  },
  "/v1/jobs/{jobId}/save": {
    post: op({
      tags: ["Jobs"],
      operationId: "saveJob",
      summary: "Bookmark / save a job",
      security: bearerAuth,
      parameters: [param("JobIdPath")],
      responses: { "201": { description: "Saved", content: jsonContent("OkResponse") } },
    }),
    delete: op({
      tags: ["Jobs"],
      operationId: "unsaveJob",
      summary: "Remove saved job",
      security: bearerAuth,
      parameters: [param("JobIdPath")],
      responses: { "204": { description: "Unsaved" } },
    }),
  },
  "/v1/jobs/saved": {
    get: op({
      tags: ["Jobs"],
      operationId: "listSavedJobs",
      summary: "List saved jobs",
      security: bearerAuth,
      parameters: [param("PageParam"), param("PageSizeParam")],
      responses: { "200": { description: "Saved jobs", content: jsonContent("JobListResponse") } },
    }),
  },
  "/v1/jobs/{jobId}/apply": {
    post: op({
      tags: ["Jobs", "Applications"],
      operationId: "applyToJob",
      summary: "Apply to job (creates application in applied state)",
      security: bearerAuth,
      parameters: [param("JobIdPath")],
      requestBody: { required: false, content: jsonContent("ApplyToJobRequest") },
      responses: {
        "201": { description: "Application created", content: jsonContent("JobApplication") },
      },
    }),
  },
  "/v1/job-alerts": {
    get: op({
      tags: ["Jobs"],
      operationId: "listJobAlerts",
      summary: "List job alerts",
      security: bearerAuth,
      responses: {
        "200": {
          description: "Alerts",
          content: jsonContent({
            type: "object",
            required: ["items"],
            properties: { items: { type: "array", items: ref("JobAlert") } },
          }),
        },
      },
    }),
    post: op({
      tags: ["Jobs"],
      operationId: "createJobAlert",
      summary: "Create job alert",
      security: bearerAuth,
      requestBody: { required: true, content: jsonContent("CreateJobAlertRequest") },
      responses: { "201": { description: "Created", content: jsonContent("JobAlert") } },
    }),
  },
  "/v1/job-alerts/{alertId}": {
    delete: op({
      tags: ["Jobs"],
      operationId: "deleteJobAlert",
      summary: "Delete job alert",
      security: bearerAuth,
      parameters: [param("AlertIdPath")],
      responses: { "204": { description: "Deleted" } },
    }),
    patch: op({
      tags: ["Jobs"],
      operationId: "updateJobAlert",
      summary: "Update job alert",
      security: bearerAuth,
      parameters: [param("AlertIdPath")],
      requestBody: { required: true, content: jsonContent("CreateJobAlertRequest") },
      responses: { "200": { description: "Updated", content: jsonContent("JobAlert") } },
    }),
  },

  // ── Recommendations ────────────────────────────────────────────────
  "/v1/recommendations": {
    get: op({
      tags: ["Recommendations"],
      operationId: "getRecommendations",
      summary: "For-you feed (hybrid retrieval + ranking)",
      security: bearerAuth,
      parameters: [
        param("PageParam"),
        param("PageSizeParam"),
        {
          name: "resumeId",
          in: "query",
          schema: { type: "string" },
          description: "Resume used for embedding / skill overlap; defaults to current",
        },
      ],
      responses: {
        "200": { description: "Recommendations", content: jsonContent("RecommendationListResponse") },
      },
    }),
  },
  "/v1/recommendations/{jobId}/feedback": {
    post: op({
      tags: ["Recommendations"],
      operationId: "submitRecommendationFeedback",
      summary: "Log view/save/apply/dismiss/thumbs for re-ranking",
      security: bearerAuth,
      parameters: [param("JobIdPath")],
      requestBody: { required: true, content: jsonContent("RecommendationFeedbackRequest") },
      responses: { "202": { description: "Logged", content: jsonContent("OkResponse") } },
    }),
  },
  "/v1/recommendations/skill-gaps": {
    get: op({
      tags: ["Recommendations"],
      operationId: "getSkillGaps",
      summary: "Top missing skills across recommended jobs + learning links",
      security: bearerAuth,
      parameters: [
        {
          name: "limit",
          in: "query",
          schema: { type: "integer", minimum: 1, maximum: 50, default: 10 },
        },
      ],
      responses: {
        "200": { description: "Skill gaps", content: jsonContent("SkillGapListResponse") },
      },
    }),
  },

  // ── Applications ───────────────────────────────────────────────────
  "/v1/applications": {
    get: op({
      tags: ["Applications"],
      operationId: "listApplications",
      summary: "Kanban board data: applications by status",
      security: bearerAuth,
      parameters: [
        param("PageParam"),
        param("PageSizeParam"),
        {
          name: "status",
          in: "query",
          schema: { type: "array", items: ref("ApplicationStatus") },
          style: "form",
          explode: true,
        },
      ],
      responses: {
        "200": { description: "Applications", content: jsonContent("ApplicationListResponse") },
      },
    }),
  },
  "/v1/applications/{applicationId}": {
    get: op({
      tags: ["Applications"],
      operationId: "getApplication",
      summary: "Get application detail",
      security: bearerAuth,
      parameters: [param("ApplicationIdPath")],
      responses: { "200": { description: "Application", content: jsonContent("JobApplication") } },
    }),
    patch: op({
      tags: ["Applications"],
      operationId: "updateApplication",
      summary: "Update status / notes / resume version",
      security: bearerAuth,
      parameters: [param("ApplicationIdPath")],
      requestBody: { required: true, content: jsonContent("UpdateApplicationRequest") },
      responses: { "200": { description: "Updated", content: jsonContent("JobApplication") } },
    }),
  },
  "/v1/applications/{applicationId}/notes": {
    post: op({
      tags: ["Applications"],
      operationId: "addApplicationNote",
      summary: "Add note to application",
      security: bearerAuth,
      parameters: [param("ApplicationIdPath")],
      requestBody: { required: true, content: jsonContent("CreateNoteRequest") },
      responses: { "201": { description: "Note created", content: jsonContent("ApplicationNote") } },
    }),
  },
  "/v1/applications/{applicationId}/reminders": {
    post: op({
      tags: ["Applications"],
      operationId: "addApplicationReminder",
      summary: "Schedule reminder",
      security: bearerAuth,
      parameters: [param("ApplicationIdPath")],
      requestBody: { required: true, content: jsonContent("CreateReminderRequest") },
      responses: {
        "201": { description: "Reminder created", content: jsonContent("ApplicationReminder") },
      },
    }),
  },
  "/v1/applications/{applicationId}/timeline": {
    get: op({
      tags: ["Applications"],
      operationId: "getApplicationTimeline",
      summary: "Timeline of status/notes/email-detected events",
      security: bearerAuth,
      parameters: [param("ApplicationIdPath")],
      responses: {
        "200": {
          description: "Timeline",
          content: jsonContent({
            type: "object",
            required: ["items"],
            properties: {
              items: { type: "array", items: ref("ApplicationTimelineEvent") },
            },
          }),
        },
      },
    }),
  },

  // ── Notifications ──────────────────────────────────────────────────
  "/v1/notifications": {
    get: op({
      tags: ["Notifications"],
      operationId: "listNotifications",
      summary: "In-app notification center",
      security: bearerAuth,
      parameters: [
        param("PageParam"),
        param("PageSizeParam"),
        { name: "unreadOnly", in: "query", schema: { type: "boolean", default: false } },
      ],
      responses: {
        "200": { description: "Notifications", content: jsonContent("NotificationListResponse") },
      },
    }),
  },
  "/v1/notifications/{notificationId}/read": {
    post: op({
      tags: ["Notifications"],
      operationId: "markNotificationRead",
      summary: "Mark one notification read",
      security: bearerAuth,
      parameters: [param("NotificationIdPath")],
      responses: { "200": { description: "Updated", content: jsonContent("Notification") } },
    }),
  },
  "/v1/notifications/read-all": {
    post: op({
      tags: ["Notifications"],
      operationId: "markAllNotificationsRead",
      summary: "Mark all notifications read",
      security: bearerAuth,
      responses: { "200": { description: "Done", content: jsonContent("OkResponse") } },
    }),
  },
  "/v1/notification-preferences": {
    get: op({
      tags: ["Notifications"],
      operationId: "getNotificationPreferences",
      summary: "Get notification preference controls",
      security: bearerAuth,
      responses: {
        "200": { description: "Preferences", content: jsonContent("NotificationPreferences") },
      },
    }),
    put: op({
      tags: ["Notifications"],
      operationId: "updateNotificationPreferences",
      summary: "Update notification preferences",
      security: bearerAuth,
      requestBody: { required: true, content: jsonContent("NotificationPreferences") },
      responses: {
        "200": { description: "Updated", content: jsonContent("NotificationPreferences") },
      },
    }),
  },

  // ── Recruiter ──────────────────────────────────────────────────────
  "/v1/company": {
    get: op({
      tags: ["Recruiter"],
      operationId: "getMyCompany",
      summary: "Get recruiter's company profile",
      security: recruiterAuth,
      responses: { "200": { description: "Company", content: jsonContent("Company") } },
    }),
    put: op({
      tags: ["Recruiter"],
      operationId: "updateMyCompany",
      summary: "Update company profile",
      security: recruiterAuth,
      requestBody: { required: true, content: jsonContent("UpdateCompanyRequest") },
      responses: { "200": { description: "Updated", content: jsonContent("Company") } },
    }),
  },
  "/v1/company/jobs": {
    get: op({
      tags: ["Recruiter"],
      operationId: "listCompanyJobs",
      summary: "List jobs for recruiter's company",
      security: recruiterAuth,
      parameters: [param("PageParam"), param("PageSizeParam")],
      responses: { "200": { description: "Jobs", content: jsonContent("JobListResponse") } },
    }),
  },
  "/v1/jobs/{jobId}/applicants": {
    get: op({
      tags: ["Recruiter"],
      operationId: "listJobApplicants",
      summary: "Ranked applicants by match score",
      security: recruiterAuth,
      parameters: [
        param("JobIdPath"),
        param("PageParam"),
        param("PageSizeParam"),
        {
          name: "shortlistedOnly",
          in: "query",
          schema: { type: "boolean", default: false },
        },
      ],
      responses: {
        "200": {
          description: "Applicants",
          content: jsonContent({
            type: "object",
            required: ["items", "pagination"],
            properties: {
              items: { type: "array", items: ref("RankedApplicant") },
              pagination: ref("PaginationMeta"),
            },
          }),
        },
      },
    }),
  },
  "/v1/jobs/{jobId}/applicants/{applicationId}/shortlist": {
    post: op({
      tags: ["Recruiter"],
      operationId: "shortlistApplicant",
      summary: "Add applicant to shortlist",
      security: recruiterAuth,
      parameters: [param("JobIdPath"), param("ApplicationIdPath")],
      responses: { "200": { description: "Shortlisted", content: jsonContent("RankedApplicant") } },
    }),
    delete: op({
      tags: ["Recruiter"],
      operationId: "unshortlistApplicant",
      summary: "Remove from shortlist",
      security: recruiterAuth,
      parameters: [param("JobIdPath"), param("ApplicationIdPath")],
      responses: { "200": { description: "Updated", content: jsonContent("RankedApplicant") } },
    }),
  },
  "/v1/recruiter/candidates/search": {
    get: op({
      tags: ["Recruiter"],
      operationId: "searchCandidates",
      summary: "Candidate search ranked by match to query/job",
      security: recruiterAuth,
      parameters: [
        param("PageParam"),
        param("PageSizeParam"),
        { name: "q", in: "query", schema: { type: "string" } },
        { name: "jobId", in: "query", schema: { type: "string" } },
        {
          name: "skills",
          in: "query",
          schema: { type: "array", items: { type: "string" } },
          style: "form",
          explode: true,
        },
        { name: "location", in: "query", schema: { type: "string" } },
      ],
      responses: {
        "200": {
          description: "Candidates",
          content: jsonContent({
            type: "object",
            required: ["items", "pagination"],
            properties: {
              items: { type: "array", items: ref("CandidateSearchResult") },
              pagination: ref("PaginationMeta"),
            },
          }),
        },
      },
    }),
  },

  // ── Admin ──────────────────────────────────────────────────────────
  "/v1/admin/users": {
    get: op({
      tags: ["Admin"],
      operationId: "adminListUsers",
      summary: "User management list",
      security: adminAuth,
      parameters: [
        param("PageParam"),
        param("PageSizeParam"),
        { name: "q", in: "query", schema: { type: "string" } },
        {
          name: "role",
          in: "query",
          schema: ref("UserRole"),
        },
      ],
      responses: { "200": { description: "Users", content: jsonContent("UserListResponse") } },
    }),
  },
  "/v1/admin/users/{userId}": {
    patch: op({
      tags: ["Admin"],
      operationId: "adminUpdateUser",
      summary: "Update roles, suspension, AI quota",
      security: adminAuth,
      parameters: [param("UserIdPath")],
      requestBody: { required: true, content: jsonContent("UpdateAdminUserRequest") },
      responses: { "200": { description: "Updated", content: jsonContent("AdminUser") } },
    }),
  },
  "/v1/admin/jobs/moderation": {
    get: op({
      tags: ["Admin"],
      operationId: "adminListJobsForModeration",
      summary: "Jobs pending moderation / review queue",
      security: adminAuth,
      parameters: [
        param("PageParam"),
        param("PageSizeParam"),
        {
          name: "status",
          in: "query",
          schema: ref("JobStatus"),
        },
      ],
      responses: { "200": { description: "Jobs", content: jsonContent("JobListResponse") } },
    }),
  },
  "/v1/admin/jobs/{jobId}/moderate": {
    post: op({
      tags: ["Admin"],
      operationId: "adminModerateJob",
      summary: "Approve/reject/feature/expire a job",
      security: adminAuth,
      parameters: [param("JobIdPath")],
      requestBody: {
        required: true,
        content: jsonContent({
          type: "object",
          required: ["action"],
          properties: {
            action: ref("ModerationAction"),
            reason: { type: "string", maxLength: 1000 },
          },
          additionalProperties: false,
        }),
      },
      responses: { "200": { description: "Moderated job", content: jsonContent("Job") } },
    }),
  },
  "/v1/admin/scrapers/health": {
    get: op({
      tags: ["Admin"],
      operationId: "adminGetScraperHealth",
      summary: "Scraper / ingestion health dashboard",
      security: adminAuth,
      responses: {
        "200": {
          description: "Health",
          content: jsonContent({
            type: "object",
            required: ["items"],
            properties: { items: { type: "array", items: ref("ScraperHealth") } },
          }),
        },
      },
    }),
  },
  "/v1/admin/feature-flags": {
    get: op({
      tags: ["Admin"],
      operationId: "adminListFeatureFlags",
      summary: "List feature flags",
      security: adminAuth,
      responses: {
        "200": {
          description: "Flags",
          content: jsonContent({
            type: "object",
            required: ["items"],
            properties: { items: { type: "array", items: ref("FeatureFlag") } },
          }),
        },
      },
    }),
  },
  "/v1/admin/feature-flags/{key}": {
    put: op({
      tags: ["Admin"],
      operationId: "adminUpsertFeatureFlag",
      summary: "Create or update a feature flag",
      security: adminAuth,
      parameters: [param("FlagKeyPath")],
      requestBody: {
        required: true,
        content: jsonContent({
          type: "object",
          required: ["enabled"],
          properties: {
            enabled: { type: "boolean" },
            description: { type: "string" },
            percentage: { type: "integer", minimum: 0, maximum: 100 },
            roles: { type: "array", items: ref("UserRole") },
          },
          additionalProperties: false,
        }),
      },
      responses: { "200": { description: "Flag", content: jsonContent("FeatureFlag") } },
    }),
  },
  "/v1/admin/analytics/llm-usage": {
    get: op({
      tags: ["Admin"],
      operationId: "adminGetLlmUsage",
      summary: "LLM cost/usage tracking (global + top users)",
      security: adminAuth,
      parameters: [
        {
          name: "from",
          in: "query",
          schema: { type: "string", format: "date-time" },
        },
        {
          name: "to",
          in: "query",
          schema: { type: "string", format: "date-time" },
        },
      ],
      responses: {
        "200": { description: "Usage summary", content: jsonContent("LlmUsageSummary") },
      },
    }),
  },
}

const spec = {
  openapi: "3.1.0",
  info: {
    title: "Oasian API",
    version: "1.0.0",
    summary: "AI-powered career platform API",
    description: [
      "HTTP contract for Oasian: auth/accounts, profiles, resume parsing & analysis,",
      "resume builder/export, job ingestion & listings, recommendations, application tracking,",
      "notifications, recruiter tools, and admin/ops.",
      "",
      "Authentication uses Clerk-issued Bearer JWTs. Webhooks use Svix signature headers.",
      "Heavy work (parse, analyse, export, digests) is queue-backed; endpoints return 202 when async.",
      "Resumes are sensitive PII — object storage uses signed URLs, encryption at rest, and retention policies.",
    ].join("\n"),
    contact: { name: "Oasian Engineering", url: "https://github.com/oasian" },
    license: { name: "MIT", identifier: "MIT" },
  },
  servers: [
    { url: "http://localhost:3000/api", description: "Local Next.js" },
    { url: "https://api.oasian.app/api", description: "Production" },
  ],
  tags: [
    { name: "Auth", description: "Clerk session sync, onboarding, GDPR export/delete, quotas" },
    { name: "Profile", description: "Candidate profile, completeness, public slug, skills taxonomy" },
    { name: "ResumeParsing", description: "Upload, async parse, OCR fallback, review/confirm" },
    { name: "ResumeBuilder", description: "JSON-first resumes, templates, AI assist, PDF/DOCX export" },
    { name: "ResumeAnalyser", description: "ATS rubric, content quality, JD match, bullet rewrites" },
    { name: "Jobs", description: "Search, save, apply, alerts; recruiter CRUD shared paths" },
    { name: "Recommendations", description: "Hybrid vector+rules feed, feedback, skill gaps" },
    { name: "Applications", description: "Kanban ATS tracker, notes, reminders, timeline" },
    { name: "Notifications", description: "In-app center, digests, preference controls" },
    { name: "Recruiter", description: "Company profile, ranked applicants, candidate search (phase 2)" },
    { name: "Admin", description: "Moderation, scrapers, users, feature flags, LLM cost" },
  ],
  paths,
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Clerk session JWT (`Authorization: Bearer <token>`)",
      },
    },
    parameters,
    responses,
    schemas,
  },
  security: bearerAuth,
  "x-tagGroups": [
    { name: "Core", tags: ["Auth", "Profile"] },
    { name: "Resume", tags: ["ResumeParsing", "ResumeAnalyser", "ResumeBuilder"] },
    { name: "Jobs & Career", tags: ["Jobs", "Recommendations", "Applications"] },
    { name: "Engagement", tags: ["Notifications"] },
    { name: "Ops", tags: ["Recruiter", "Admin"] },
  ],
}

writeFileSync(outPath, JSON.stringify(spec, null, 2) + "\n")
console.log(`Wrote ${outPath}`)
console.log(`Paths: ${Object.keys(paths).length}`)
console.log(`Schemas: ${Object.keys(schemas).length}`)
console.log(`Operations: ${Object.values(paths).reduce((n, p) => n + Object.keys(p).filter((k) => !k.startsWith("x")).length, 0)}`)
