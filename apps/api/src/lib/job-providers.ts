/** Free public job feeds (no API key). Attribution required per provider terms. */

export type NormalizedJob = {
  externalId: string
  source: "remotive" | "jobicy"
  applyUrl: string
  title: string
  company: string
  companyLogo: string | null
  location: string
  workplaceType: "remote" | "hybrid" | "onsite"
  jobType: "full_time" | "part_time" | "internship" | "contract"
  salary: string | null
  experience: string | null
  category: string | null
  tags: string[]
  description: string
  responsibilities: string[]
  requirements: string[]
  benefits: string[]
  featured: boolean
  postedAt: Date
}

function stripHtml(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim()
}

function mapJobType(raw: string | string[] | undefined | null): NormalizedJob["jobType"] {
  const first = Array.isArray(raw) ? raw[0] : raw
  const v = String(first || "")
    .toLowerCase()
    .replace(/[-\s]/g, "_")
  if (v.includes("part")) return "part_time"
  if (v.includes("intern")) return "internship"
  if (v.includes("contract") || v.includes("freelance")) return "contract"
  return "full_time"
}

function mapCategory(raw: string | undefined | null): string | null {
  if (!raw) return null
  const v = raw.toLowerCase()
  if (v.includes("front")) return "Frontend"
  if (v.includes("back")) return "Backend"
  if (v.includes("full")) return "Full Stack"
  if (v.includes("devops") || v.includes("cloud") || v.includes("sre")) return "DevOps/Cloud"
  if (v.includes("mobile") || v.includes("ios") || v.includes("android")) return "Mobile"
  if (v.includes("design") || v.includes("product")) return "Design/Product"
  if (v.includes("data") || v.includes("ml") || v.includes("ai") || v.includes("machine")) return "AI/ML"
  return raw
}

async function fetchJson(url: string) {
  const res = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "OasianCareerPlatform/1.0 (educational; attribution links included)",
    },
  })
  if (!res.ok) {
    throw new Error(`Job feed failed ${res.status} for ${url}`)
  }
  return res.json()
}

export async function fetchRemotiveJobs(limit = 40): Promise<NormalizedJob[]> {
  const data = await fetchJson(`https://remotive.com/api/remote-jobs?limit=${limit}`)
  const jobs = Array.isArray(data?.jobs) ? data.jobs : []
  return jobs.map((job: any) => {
    const description = stripHtml(String(job.description || ""))
    return {
      externalId: `remotive:${job.id}`,
      source: "remotive" as const,
      applyUrl: String(job.url || ""),
      title: String(job.title || "Untitled role"),
      company: String(job.company_name || "Unknown company"),
      companyLogo: job.company_logo ? String(job.company_logo) : null,
      location: String(job.candidate_required_location || "Worldwide"),
      workplaceType: "remote" as const,
      jobType: mapJobType(job.job_type),
      salary: job.salary ? String(job.salary) : null,
      experience: null,
      category: mapCategory(job.category),
      tags: Array.isArray(job.tags) ? job.tags.map(String).slice(0, 12) : [],
      description: description || `${job.title} at ${job.company_name}. Source: Remotive.`,
      responsibilities: [],
      requirements: [],
      benefits: ["Source: Remotive"],
      featured: false,
      postedAt: job.publication_date ? new Date(job.publication_date) : new Date(),
    }
  })
}

export async function fetchJobicyJobs(count = 50): Promise<NormalizedJob[]> {
  const data = await fetchJson(`https://jobicy.com/api/v2/remote-jobs?count=${count}`)
  const jobs = Array.isArray(data?.jobs) ? data.jobs : []
  return jobs.map((job: any) => {
    const description = stripHtml(String(job.jobDescription || job.description || ""))
    const location =
      job.jobGeo ||
      (Array.isArray(job.jobGeo) ? job.jobGeo.join(", ") : null) ||
      "Worldwide"
    return {
      externalId: `jobicy:${job.id}`,
      source: "jobicy" as const,
      applyUrl: String(job.url || job.jobUrl || ""),
      title: String(job.jobTitle || job.title || "Untitled role"),
      company: String(job.companyName || job.company || "Unknown company"),
      companyLogo: job.companyLogo ? String(job.companyLogo) : null,
      location: String(location),
      workplaceType: "remote" as const,
      jobType: mapJobType(job.jobType || job.jobLevel),
      salary:
        job.salaryMin || job.salaryMax
          ? `${job.salaryCurrency || ""}${job.salaryMin || ""}–${job.salaryMax || ""}`.trim()
          : job.annualSalaryMin
            ? `${job.salaryCurrency || ""}${job.annualSalaryMin}–${job.annualSalaryMax || ""}`
            : null,
      experience: job.jobLevel ? String(job.jobLevel) : null,
      category: mapCategory(
        Array.isArray(job.jobIndustry) ? job.jobIndustry[0] : job.jobIndustry,
      ),
      tags: Array.isArray(job.jobIndustry)
        ? job.jobIndustry.map(String).slice(0, 12)
        : Array.isArray(job.tags)
          ? job.tags.map(String).slice(0, 12)
          : [],
      description: description || `${job.jobTitle} at ${job.companyName}. Source: Jobicy.`,
      responsibilities: [],
      requirements: [],
      benefits: ["Source: Jobicy"],
      featured: false,
      postedAt: job.pubDate ? new Date(job.pubDate) : new Date(),
    }
  })
}

export async function fetchAllProviderJobs(): Promise<NormalizedJob[]> {
  const settled = await Promise.allSettled([
    fetchRemotiveJobs(50),
    fetchJobicyJobs(50),
  ])
  const out: NormalizedJob[] = []
  for (const result of settled) {
    if (result.status === "fulfilled") out.push(...result.value)
  }
  // Prefer freshest first; unique by externalId
  const seen = new Set<string>()
  return out
    .sort((a, b) => b.postedAt.getTime() - a.postedAt.getTime())
    .filter((job) => {
      if (!job.externalId || seen.has(job.externalId)) return false
      seen.add(job.externalId)
      return Boolean(job.title && job.company && job.description)
    })
}
