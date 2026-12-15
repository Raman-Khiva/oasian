/** Free public job feeds (no API key). Attribution required per provider terms. */

export type NormalizedJob = {
  externalId: string
  source: "remotive" | "jobicy" | "himalayas" | "remoteok" | "adzuna" | "jooble" | "careerjet"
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

// Remote feeds rarely name a city: keep jobs open to India/remote worldwide,
// drop the ones restricted to another country (e.g. "US Only").
const INDIA_RELEVANT =
  /\b(india|bengaluru|bangalore|hyderabad|pune|mumbai|delhi|ncr|gurugram|gurgaon|noida|chennai|kolkata|worldwide|anywhere|global|asia|apac)\b/i

function isIndiaRelevant(location: string): boolean {
  const value = (location || "").trim()
  if (!value) return true
  if (INDIA_RELEVANT.test(value)) return true
  return /^remote$/i.test(value)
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

export async function fetchHimalayasJobs(limit = 50): Promise<NormalizedJob[]> {
  const data = await fetchJson(`https://himalayas.app/jobs/api?limit=${limit}`)
  const jobs = Array.isArray(data?.jobs) ? data.jobs : []
  return jobs
    .map((job: any) => {
      const restrictions = Array.isArray(job.locationRestrictions)
        ? job.locationRestrictions.map(String)
        : []
      const location = restrictions.length ? restrictions.join(", ") : "Remote"
      const description = stripHtml(String(job.description || job.excerpt || ""))
      const salary =
        job.minSalary || job.maxSalary
          ? `${job.currency || ""}${job.minSalary || ""}-${job.maxSalary || ""}`
          : null
      return {
        externalId: `himalayas:${job.guid || job.applicationLink || job.title}`,
        source: "himalayas" as const,
        applyUrl: String(job.applicationLink || job.guid || ""),
        title: String(job.title || "Untitled role"),
        company: String(job.companyName || "Unknown company"),
        companyLogo: job.companyLogo ? String(job.companyLogo) : null,
        location,
        workplaceType: "remote" as const,
        jobType: mapJobType(job.employmentType),
        salary,
        experience: job.seniority ? String(job.seniority) : null,
        category: mapCategory(
          Array.isArray(job.categories) ? job.categories[0] : job.parentCategories?.[0],
        ),
        tags: Array.isArray(job.categories) ? job.categories.map(String).slice(0, 12) : [],
        description: description || `${job.title} at ${job.companyName}. Source: Himalayas.`,
        responsibilities: [],
        requirements: [],
        benefits: ["Source: Himalayas"],
        featured: false,
        postedAt: job.pubDate ? new Date(Number(job.pubDate) * 1000) : new Date(),
      } satisfies NormalizedJob
    })
    .filter((job) => Boolean(job.applyUrl) && isIndiaRelevant(job.location))
}

export async function fetchRemoteOkJobs(limit = 50): Promise<NormalizedJob[]> {
  const data = await fetchJson("https://remoteok.com/api")
  const jobs = Array.isArray(data) ? data.filter((j: any) => j && j.id && j.position) : []
  return jobs
    .slice(0, limit)
    .map((job: any) => {
      const description = stripHtml(String(job.description || ""))
      const salary =
        job.salary_min || job.salary_max
          ? `$${job.salary_min || ""}-${job.salary_max || ""}`
          : null
      return {
        externalId: `remoteok:${job.id}`,
        source: "remoteok" as const,
        applyUrl: String(job.apply_url || job.url || ""),
        title: String(job.position || "Untitled role"),
        company: String(job.company || "Unknown company"),
        companyLogo: job.company_logo || job.logo || null,
        location: String(job.location || "Remote"),
        workplaceType: "remote" as const,
        jobType: mapJobType(job.job_type),
        salary,
        experience: null,
        category: mapCategory(Array.isArray(job.tags) ? job.tags[0] : null),
        tags: Array.isArray(job.tags) ? job.tags.map(String).slice(0, 12) : [],
        description: description || `${job.position} at ${job.company}. Source: Remote OK.`,
        responsibilities: [],
        requirements: [],
        benefits: ["Source: Remote OK"],
        featured: false,
        postedAt: job.date ? new Date(job.date) : new Date(),
      } satisfies NormalizedJob
    })
    .filter((job) => Boolean(job.applyUrl) && isIndiaRelevant(job.location))
}

/** Adzuna's India feed needs a free API key (developer.adzuna.com). */
export function isAdzunaConfigured(): boolean {
  return Boolean(process.env.ADZUNA_APP_ID && process.env.ADZUNA_APP_KEY)
}

export async function fetchAdzunaIndiaJobs(pages = 2, perPage = 50): Promise<NormalizedJob[]> {
  const appId = process.env.ADZUNA_APP_ID
  const appKey = process.env.ADZUNA_APP_KEY
  if (!appId || !appKey) return []

  const out: NormalizedJob[] = []
  for (let page = 1; page <= pages; page++) {
    const params = new URLSearchParams({
      app_id: appId,
      app_key: appKey,
      results_per_page: String(perPage),
      "content-type": "application/json",
    })
    const data = await fetchJson(`https://api.adzuna.com/v1/api/jobs/in/search/${page}?${params}`)
    for (const job of Array.isArray(data?.results) ? data.results : []) {
      const location = String(job.location?.display_name || "India")
      const haystack = `${location} ${job.title || ""}`
      out.push({
        externalId: `adzuna:${job.id}`,
        source: "adzuna" as const,
        applyUrl: String(job.redirect_url || ""),
        title: String(job.title || "Untitled role"),
        company: String(job.company?.display_name || "Unknown company"),
        companyLogo: null,
        location,
        workplaceType: /remote|work from home|wfh/i.test(haystack) ? "remote" : "onsite",
        jobType: mapJobType(job.contract_time || job.contract_type),
        salary:
          job.salary_min || job.salary_max
            ? `INR ${Math.round(job.salary_min || 0)}-${Math.round(job.salary_max || 0)}`
            : null,
        experience: null,
        category: mapCategory(job.category?.label),
        tags: job.category?.label ? [String(job.category.label)] : [],
        description: stripHtml(String(job.description || "")) || `${job.title} at ${job.company?.display_name}. Source: Adzuna.`,
        responsibilities: [],
        requirements: [],
        benefits: ["Source: Adzuna"],
        featured: false,
        postedAt: job.created ? new Date(job.created) : new Date(),
      })
    }
  }
  return out.filter((job) => Boolean(job.applyUrl))
}

/** Jooble's India feed needs a free API key (jooble.org/api). */
export function isJoobleConfigured(): boolean {
  return Boolean(process.env.JOOBLE_API_KEY)
}

export async function fetchJoobleIndiaJobs(pages = 1): Promise<NormalizedJob[]> {
  const key = process.env.JOOBLE_API_KEY
  if (!key) return []

  const out: NormalizedJob[] = []
  for (let page = 1; page <= pages; page++) {
    const res = await fetch(`https://jooble.org/api/${key}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ keywords: "", location: "India", page: String(page) }),
    })
    if (!res.ok) throw new Error(`Jooble feed failed ${res.status}`)
    const data = await res.json()
    for (const job of Array.isArray(data?.jobs) ? data.jobs : []) {
      const location = String(job.location || "India")
      out.push({
        externalId: `jooble:${job.id || job.link}`,
        source: "jooble" as const,
        applyUrl: String(job.link || ""),
        title: String(job.title || "Untitled role"),
        company: String(job.company || "Unknown company"),
        companyLogo: null,
        location,
        workplaceType: /remote|wfh|work from home/i.test(`${location} ${job.title || ""}`)
          ? "remote"
          : "onsite",
        jobType: mapJobType(job.type),
        salary: job.salary ? String(job.salary) : null,
        experience: null,
        category: null,
        tags: job.source ? [String(job.source)] : [],
        description:
          stripHtml(String(job.snippet || "")) || `${job.title} at ${job.company}. Source: Jooble.`,
        responsibilities: [],
        requirements: [],
        benefits: ["Source: Jooble"],
        featured: false,
        postedAt: job.updated ? new Date(job.updated) : new Date(),
      })
    }
  }
  return out.filter((job) => Boolean(job.applyUrl))
}

/** Careerjet's India feed needs a free affiliate ID (careerjet.com/partners). */
export function isCareerjetConfigured(): boolean {
  return Boolean(process.env.CAREERJET_AFFID)
}

export async function fetchCareerjetIndiaJobs(pages = 1, pageSize = 50): Promise<NormalizedJob[]> {
  const affid = process.env.CAREERJET_AFFID
  if (!affid) return []

  const out: NormalizedJob[] = []
  for (let page = 1; page <= pages; page++) {
    const params = new URLSearchParams({
      affid,
      locale_code: "en_IN",
      keywords: "",
      location: "India",
      page: String(page),
      page_size: String(pageSize),
      user_ip: process.env.CAREERJET_USER_IP || "127.0.0.1",
      user_agent: "OasianCareerPlatform/1.0",
      format: "json",
    })
    const data = await fetchJson(`https://public.api.careerjet.net/search?${params}`)
    for (const job of Array.isArray(data?.jobs) ? data.jobs : []) {
      const location = String(job.locations || "India")
      out.push({
        externalId: `careerjet:${job.url}`,
        source: "careerjet" as const,
        applyUrl: String(job.url || ""),
        title: String(job.title || "Untitled role"),
        company: String(job.company || "Unknown company"),
        companyLogo: null,
        location,
        workplaceType: /remote|télétravail|wfh/i.test(`${location} ${job.title || ""}`)
          ? "remote"
          : "onsite",
        jobType: "full_time" as const,
        salary: job.salary ? String(job.salary) : null,
        experience: null,
        category: null,
        tags: job.site ? [String(job.site)] : [],
        description:
          stripHtml(String(job.description || "")) ||
          `${job.title} at ${job.company}. Source: Careerjet.`,
        responsibilities: [],
        requirements: [],
        benefits: ["Source: Careerjet"],
        featured: false,
        postedAt: job.date ? new Date(job.date) : new Date(),
      })
    }
  }
  return out.filter((job) => Boolean(job.applyUrl))
}

export async function fetchAllProviderJobs(): Promise<NormalizedJob[]> {
  const tasks: Promise<NormalizedJob[]>[] = [
    fetchRemotiveJobs(50),
    fetchJobicyJobs(50),
    fetchHimalayasJobs(50),
    fetchRemoteOkJobs(50),
  ]
  if (isAdzunaConfigured()) tasks.push(fetchAdzunaIndiaJobs(2, 50))
  if (isJoobleConfigured()) tasks.push(fetchJoobleIndiaJobs(2))
  if (isCareerjetConfigured()) tasks.push(fetchCareerjetIndiaJobs(2, 50))

  const settled = await Promise.allSettled(tasks)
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
