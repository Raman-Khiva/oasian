import { computeVerdict } from "@veriworkly/ats-engine"
import type { AtsParsedDate, AtsParsedResume, AtsReport, AtsRuleResult } from "@veriworkly/ats-engine"
import type { AnalysisFeedback, ResumeData } from "./resume-types"

/**
 * Maps an @veriworkly/ats-engine report onto the shapes the resume page
 * already renders. Everything comes from the report — nothing is invented.
 */

const titleCase = (value: string) =>
  value ? value.charAt(0).toUpperCase() + value.slice(1) : value

const severityToUi = (severity: AtsRuleResult["severity"]): "high" | "medium" | "low" =>
  severity === "error" ? "high" : severity === "warning" ? "medium" : "low"

const short = (value: string, max = 70) =>
  value.length > max ? `${value.slice(0, max - 1)}…` : value

// Categories about a missing/unreadable field are listed as "missing or errors";
// everything else is a weak point with a fix.
const CRITICAL_CATEGORIES = new Set(["parse", "contact", "structure"])

export function mapAtsReportToFeedback(report: AtsReport): AnalysisFeedback {
  const categoryScore = (name: string) =>
    report.categories.find((c) => c.category === name)?.score ?? report.readinessScore

  const verdict = computeVerdict(report)
  const worst = [...report.failedChecks].sort((a, b) => b.scoreImpact - a.scoreImpact)[0]

  const weakChecks = report.failedChecks.filter((c) => !CRITICAL_CATEGORIES.has(c.category))
  const criticalChecks = report.failedChecks.filter((c) => CRITICAL_CATEGORIES.has(c.category))

  return {
    overallScore: report.readinessScore,
    atsScore: categoryScore("parse"),
    impactScore: categoryScore("content"),
    brevityScore: categoryScore("format"),
    skillsScore: categoryScore("structure"),
    keySummary:
      `Readiness ${report.readinessScore}/100 (${verdict}) · ` +
      `${report.checksPassed}/${report.checksTotal} checks passed` +
      (worst ? ` · biggest gap: ${worst.category} (-${worst.scoreImpact} pts).` : "."),
    strongSections: report.strengths.map((strength, idx) => ({
      category: "Passed checks",
      score: report.readinessScore,
      title: `Strength #${idx + 1}: ${short(titleCase(strength), 60)}`,
      description: strength,
      highlights: [],
    })),
    weakSections: weakChecks.map((check) => ({
      category: titleCase(check.category),
      severity: severityToUi(check.severity),
      title: `${titleCase(check.category)}: ${short(check.evidence)}`,
      issue: check.evidence,
      impact: `-${check.scoreImpact} points`,
      suggestion: check.fix,
    })),
    missingOrErrors: criticalChecks.map((check) => ({
      id: check.id,
      type: check.category === "parse" ? ("error" as const) : ("missing" as const),
      title: `${titleCase(check.category)}: ${short(check.evidence, 50)}`,
      description: check.evidence,
      fix: check.fix,
    })),
    // The engine suggests fixes, it does not rewrite the resume, so there are
    // no auto-appliable improvements yet.
    improvements: [],
    recommendedJobIds: [],
    targetRoles: [],
    analyzedAt: new Date().toISOString(),
  }
}

const formatParsedDate = (date: AtsParsedDate | null): string =>
  !date ? "" : date.month ? `${String(date.month).padStart(2, "0")}/${date.year}` : String(date.year)

/** Builds a ResumeData from the fields the ATS engine actually recovered. */
export function resumeFromAtsParsed(parsed: AtsParsedResume, fileName?: string): ResumeData {
  const link = (keyword: string) =>
    parsed.links.find((l) => l.toLowerCase().includes(keyword)) || ""

  const cleanName = fileName ? fileName.replace(/\.[^/.]+$/, "").trim() : ""

  return {
    id: `resume-ats-${Date.now()}`,
    versionNumber: 1,
    versionName: cleanName ? `${cleanName} (ATS-parsed)` : "ATS-parsed Resume",
    updatedAt: new Date().toISOString(),
    header: {
      fullName: parsed.name || cleanName,
      title: parsed.roles[0]?.title || "",
      email: parsed.email || "",
      phone: parsed.phone || "",
      location: "",
      portfolio: link("portfolio") || parsed.links.find((l) => !/linkedin|github/i.test(l)) || "",
      linkedin: link("linkedin"),
      github: link("github"),
      summary: "",
    },
    skills: parsed.skills,
    experience: parsed.roles.map((role, idx) => ({
      id: `ats-exp-${idx + 1}`,
      role: role.title,
      company: role.employer,
      location: "",
      dates: [formatParsedDate(role.start), role.current ? "Present" : formatParsedDate(role.end)]
        .filter(Boolean)
        .join(" - "),
      current: role.current,
      bullets: [],
    })),
    education: parsed.education.map((edu, idx) => ({
      id: `ats-edu-${idx + 1}`,
      degree: edu.credential,
      school: edu.school,
      location: "",
      dates: formatParsedDate(edu.end),
    })),
    projects: [],
    certifications: parsed.certifications.map((cert) =>
      [cert.name, cert.issuer].filter(Boolean).join(" - ")
    ),
  }
}
