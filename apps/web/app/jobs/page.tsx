"use client"

import {
  useState,
  useEffect,
  useMemo,
  useRef,
  Suspense,
  type ReactNode,
} from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Button } from "@workspace/ui/components/button"
import { Job, ResumeData } from "@/lib/resume-types"
import {
  getStoredResume,
  getStoredResumeVersions,
  getSavedJobIds,
  toggleSaveJobId,
  getJobApplications,
  addJobApplication,
} from "@/lib/storage"
import { useAppSelector } from "@/store/hooks"
import {
  useListJobsQuery,
  useGetRecommendationsQuery,
} from "@/features/jobs/jobs.api"
import {
  useListApplicationsQuery,
  useCreateApplicationMutation,
  useDeleteApplicationMutation,
} from "@/features/applications/applications.api"
import { mapApiJob } from "@/lib/api-mappers"
import { useGetMeQuery } from "@/features/auth/auth.api"
import { PayButton } from "@/components/pay-button"
import {
  Search,
  Briefcase,
  MapPin,
  DollarSign,
  Clock,
  Bookmark,
  CheckCircle2,
  SlidersHorizontal,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ExternalLink,
  Building2,
  UserCheck,
  Lock,
  Check,
  X,
  Share2,
} from "lucide-react"

function CompanyLogo({
  company,
  companyLogo,
  companyColor,
  className,
}: {
  company: string
  companyLogo?: string | null
  companyColor?: string
  className?: string
}) {
  const [failedLogo, setFailedLogo] = useState<string | null>(null)

  const imgError = Boolean(companyLogo && failedLogo === companyLogo)
  const showImage = Boolean(companyLogo?.startsWith("http") && !imgError)
  const initials =
    companyLogo && !companyLogo.startsWith("http")
      ? companyLogo
      : company.slice(0, 2).toUpperCase()

  return (
    <div
      className={`rounded-0 flex items-center justify-center overflow-hidden font-black text-white ${
        !showImage && "bg-primary"
      } ${className || ""}`}
      style={
        !showImage && companyColor?.startsWith("#")
          ? { backgroundColor: companyColor }
          : undefined
      }
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={companyLogo!}
          alt={`${company} logo`}
          className="h-full w-full object-contain"
          onError={() => setFailedLogo(companyLogo ?? null)}
        />
      ) : (
        initials
      )}
    </div>
  )
}

function FilterGroup({
  title,
  options,
  value,
  onChange,
}: {
  title: string
  options: { value: string; label: string; count?: number }[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <fieldset>
      <legend className="text-xs font-bold tracking-wide text-foreground uppercase">
        {title}
      </legend>
      <div className="mt-2.5 space-y-1">
        {options.map((option) => {
          const isActive = value === option.value
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              aria-pressed={isActive}
              className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
                isActive
                  ? "bg-primary font-semibold text-white shadow-xs"
                  : "text-muted-foreground hover:bg-surface-secondary hover:text-foreground"
              }`}
            >
              <span className="flex items-center gap-2">
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                    isActive ? "border-white" : "border-border"
                  }`}
                >
                  {isActive && (
                    <span className="h-2 w-2 rounded-full bg-white" />
                  )}
                </span>
                {option.label}
              </span>
              {typeof option.count === "number" && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-surface-secondary text-muted-foreground"
                  }`}
                >
                  {option.count}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

const JOBS_PER_PAGE = 30

// UI filter values -> API enum values (see ListJobsQueryParams)
const WORKPLACE_API_VALUES: Record<string, string> = {
  Remote: "remote",
  Hybrid: "hybrid",
  "On-site": "onsite",
}
const JOB_TYPE_API_VALUES: Record<string, string> = {
  "Full-time": "full_time",
  Contract: "contract",
  Internship: "internship",
}

function getPageNumbers(
  currentPage: number,
  totalPages: number
): Array<number | "..."> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }
  const pages = Array.from(
    new Set(
      [
        1,
        2,
        currentPage - 1,
        currentPage,
        currentPage + 1,
        totalPages - 1,
        totalPages,
      ].filter((p) => p >= 1 && p <= totalPages)
    )
  ).sort((a, b) => a - b)

  const result: Array<number | "..."> = []
  pages.forEach((page, index) => {
    const prevPage = pages[index - 1]
    if (prevPage !== undefined && page - prevPage > 1) result.push("...")
    result.push(page)
  })
  return result
}

function JobsPagination({
  currentPage,
  totalPages,
  onPageChange,
  rangeLabel,
}: {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  rangeLabel: string
}) {
  if (totalPages <= 1) return null

  const pageButtonClass = (isActive: boolean) =>
    `flex h-9 min-w-9 items-center justify-center rounded-lg border px-2.5 text-sm transition-colors ${
      isActive
        ? "border-primary bg-primary font-bold text-white shadow-xs"
        : "border-border bg-white font-medium text-muted-foreground hover:border-primary/40 hover:text-foreground"
    }`

  return (
    <nav
      aria-label="Jobs pagination"
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <p className="text-xs text-muted-foreground">{rangeLabel}</p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="Previous page"
          className={`${pageButtonClass(false)} gap-1 pr-3 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:text-muted-foreground`}
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Previous</span>
        </button>

        {getPageNumbers(currentPage, totalPages).map((page, idx) =>
          page === "..." ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-1 text-sm text-muted-foreground"
            >
              …
            </span>
          ) : (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              aria-label={`Go to page ${page}`}
              aria-current={page === currentPage ? "page" : undefined}
              className={pageButtonClass(page === currentPage)}
            >
              {page}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label="Next page"
          className={`${pageButtonClass(false)} gap-1 pl-3 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:text-muted-foreground`}
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </nav>
  )
}

const NEW_JOB_LOCK_MS = 24 * 60 * 60 * 1000 // jobs are Premium-only to apply for their first 24h in DB

function isNewJob(job: Job) {
  if (!job.createdAt) return false
  const enteredAt = new Date(job.createdAt).getTime()
  return Number.isFinite(enteredAt) && Date.now() - enteredAt < NEW_JOB_LOCK_MS
}

/** Renders an ATS job description (often HTML / hard-wrapped text) as readable paragraphs, headings and bullets */
function JobDescription({ description }: { description: string }) {
  const clean = description
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\r\n?/g, "\n")
  const blocks = clean
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean)
  if (blocks.length === 0) return null

  const isHeadingLine = (line: string) =>
    line.length <= 70 &&
    (/[A-Za-z][A-Za-z /&()+-]*:$/.test(line) ||
      (line.length <= 50 && line === line.toUpperCase() && /[A-Z]/.test(line)))

  return (
    <div className="space-y-4">
      {blocks.map((block, bi) => {
        const elements: ReactNode[] = []
        let paragraph: string[] = []
        const flushParagraph = () => {
          if (paragraph.length > 0) {
            elements.push(<p key={elements.length}>{paragraph.join(" ")}</p>)
            paragraph = []
          }
        }
        block
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean)
          .forEach((line) => {
            const bullet = line.match(/^[•\-–*●]\s+(.*)$/)
            if (isHeadingLine(line)) {
              flushParagraph()
              elements.push(
                <h4
                  key={elements.length}
                  className="pt-2 text-base font-bold text-foreground"
                >
                  {line.replace(/:$/, "")}
                </h4>
              )
            } else if (bullet) {
              flushParagraph()
              elements.push(
                <p key={elements.length} className="flex gap-2.5">
                  <span className="mt-0.5 shrink-0">•</span>
                  <span>{bullet[1]}</span>
                </p>
              )
            } else {
              paragraph.push(line)
            }
          })
        flushParagraph()
        return (
          <div key={bi} className="space-y-2">
            {elements}
          </div>
        )
      })}
    </div>
  )
}

function JobListingCard({
  job,
  isSaved,
  isApplied,
  isLocked,
  onSelect,
  onToggleSave,
  onApply,
}: {
  job: Job
  isSaved: boolean
  isApplied: boolean
  /** New job (<24h in DB) and user is not Premium */
  isLocked: boolean
  onSelect: (job: Job) => void
  onToggleSave: (jobId: string, e?: React.MouseEvent) => void
  onApply: (job: Job, e?: React.MouseEvent) => void
}) {
  return (
    <div
      onClick={() => onSelect(job)}
      className="group flex h-full cursor-pointer flex-col rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <CompanyLogo
          company={job.company}
          companyLogo={job.companyLogo}
          companyColor={job.companyColor}
          className="h-11 w-11 shrink-0 rounded-xl text-base shadow-xs"
        />
        <div className="flex shrink-0 items-center gap-1.5">
          {job.matchScore ? (
            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-secondary dark:text-emerald-300">
              {job.matchScore}% Match
            </span>
          ) : null}
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => onToggleSave(job.id, e)}
            aria-label={isSaved ? "Remove saved job" : "Save job"}
            className={`h-9 w-9 rounded-full ${
              isSaved
                ? "bg-white text-primary dark:bg-primary/20"
                : "text-muted-foreground"
            }`}
          >
            <Bookmark
              className={`h-4 w-4 ${isSaved ? "fill-primary text-primary" : ""}`}
            />
          </Button>
        </div>
      </div>

      <div className="mt-4 space-y-1">
        <h3 className="text-base leading-snug font-bold transition-colors group-hover:text-primary">
          {job.title}
          {job.featured && (
            <span className="ml-2 inline-block rounded-full bg-white px-2.5 py-0.5 align-middle text-[10px] font-bold text-primary dark:bg-secondary dark:text-brand-accent">
              Featured
            </span>
          )}
        </h3>
        <p className="text-xs font-semibold text-foreground">{job.company}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" /> {job.location}
          </span>
          <span className="flex items-center gap-1">
            <DollarSign className="h-3.5 w-3.5" /> {job.salary}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {job.postedDate}
          </span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-foreground dark:bg-secondary dark:text-foreground">
          {job.workplaceType}
        </span>
        <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-foreground dark:bg-secondary dark:text-foreground">
          {job.jobType}
        </span>
        {job.tags.slice(0, 4).map((tag, idx) => (
          <span
            key={idx}
            className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-foreground dark:bg-secondary dark:text-foreground"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between gap-2 border-t pt-3">
          <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <Briefcase className="h-3 w-3" /> {job.experience}
          </span>
          <Button
            size="sm"
            variant={isApplied || isLocked ? "outline" : "default"}
            onClick={(e) => onApply(job, e)}
            title={
              isLocked && !isApplied
                ? "Premium early access — this job unlocks for everyone after 24 hours"
                : undefined
            }
            className={`h-9 gap-1.5 px-4 text-xs font-semibold ${
              isApplied
                ? "border-emerald-500 text-emerald-600"
                : isLocked
                  ? "border-primary text-primary hover:bg-white"
                  : "bg-primary text-white hover:bg-primary-hover"
            }`}
          >
            {isApplied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Applied
              </>
            ) : isLocked ? (
              <>
                <Lock className="h-3.5 w-3.5" />
                Apply
              </>
            ) : (
              <>
                Quick Apply
                <ChevronRight className="h-3.5 w-3.5" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}

function JobsPageContent() {
  const searchParams = useSearchParams()
  const initialJobId = searchParams.get("jobId")
  const userId = useAppSelector((s) => s.auth.userId)

  const [jobs, setJobs] = useState<Job[]>([])
  const [resume, setResume] = useState<ResumeData | null>(null)
  const [resumeVersions, setResumeVersions] = useState<ResumeData[]>([])
  const [savedJobIds, setSavedJobIds] = useState<string[]>([])
  const [appliedJobIds, setAppliedJobIds] = useState<string[]>([])

  // Search and filter states
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("All")
  const [selectedWorkplace, setSelectedWorkplace] = useState<string>("All")
  const [selectedType, setSelectedType] = useState<string>("All")
  const [onlySaved, setOnlySaved] = useState(false)
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  // Last server-reported total (kept across page fetches so totalPages
  // doesn't flicker to 1 while RTK Query loads the next page)
  const [totalJobs, setTotalJobs] = useState(0)
  const listingsRef = useRef<HTMLElement | null>(null)

  const totalPages = Math.max(1, Math.ceil(totalJobs / JOBS_PER_PAGE))
  const effectivePage = Math.min(currentPage, totalPages)

  // Selected job for detail modal/drawer
  const [activeJob, setActiveJob] = useState<Job | null>(null)
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false)
  const [isPremiumModalOpen, setIsPremiumModalOpen] = useState(false)
  const [selectedResumeVersion, setSelectedResumeVersion] = useState<string>("")
  const [applySuccessToast, setApplySuccessToast] = useState<string | null>(
    null
  )

  const apiWorkplace = WORKPLACE_API_VALUES[selectedWorkplace]
  const apiJobType = JOB_TYPE_API_VALUES[selectedType]

  const {
    data: jobsData,
    isLoading: isJobsLoading,
    isFetching: isJobsFetching,
  } = useListJobsQuery({
    q: searchQuery || undefined,
    category: selectedCategory !== "All" ? selectedCategory : undefined,
    workplaceType: apiWorkplace ? [apiWorkplace] : undefined,
    jobType: apiJobType ? [apiJobType] : undefined,
    page: effectivePage,
    pageSize: JOBS_PER_PAGE,
  })
  const { data: recommendationsData } = useGetRecommendationsQuery(undefined, {
    skip: !userId,
  })
  const { data: applicationsData } = useListApplicationsQuery(undefined, {
    skip: !userId,
  })
  const [createApplication] = useCreateApplicationMutation()
  const [deleteApplication] = useDeleteApplicationMutation()
  const { data: meData } = useGetMeQuery(undefined, { skip: !userId })
  const isPremium = Boolean(meData?.isPremium)
  const isLockedForUser = (job: Job) => isNewJob(job) && !isPremium

  useEffect(() => {
    if (jobsData?.items) {
      const mapped = jobsData.items.map(mapApiJob)
      setJobs(mapped)
      setTotalJobs(jobsData.total)
      if (initialJobId) {
        const found = mapped.find((j) => j.id === initialJobId)
        if (found) setActiveJob(found)
      }
    }
  }, [jobsData, initialJobId])

  useEffect(() => {
    if (!applicationsData?.items) return
    setSavedJobIds(
      applicationsData.items
        .filter((a) => a.status === "saved")
        .map((a) => a.jobId)
    )
    setAppliedJobIds(
      applicationsData.items
        .filter((a) => a.status !== "saved")
        .map((a) => a.jobId)
    )
  }, [applicationsData])

  // Load local resume helpers
  useEffect(() => {
    const currentResume = getStoredResume()
    const versions = getStoredResumeVersions()
    setResume(currentResume)
    setResumeVersions(versions)
    const lastVersion = versions[versions.length - 1]
    if (lastVersion) {
      setSelectedResumeVersion(lastVersion.versionName)
    }

    if (!userId) {
      setSavedJobIds(getSavedJobIds())
      setAppliedJobIds(getJobApplications().map((a) => a.jobId))
    }
  }, [initialJobId, userId, jobsData])

  // Dismiss toast
  useEffect(() => {
    if (applySuccessToast) {
      const timer = setTimeout(() => setApplySuccessToast(null), 4000)
      return () => clearTimeout(timer)
    }
  }, [applySuccessToast])

  // Search/category/workplace/job-type filtering and pagination are done
  // server-side by the API (see useListJobsQuery above) — results are shown
  // as returned. Only "Saved only" is local, applied to the current page.
  const displayedJobs = useMemo(
    () =>
      onlySaved ? jobs.filter((job) => savedJobIds.includes(job.id)) : jobs,
    [jobs, onlySaved, savedJobIds]
  )

  const rangeStart =
    totalJobs === 0 ? 0 : (effectivePage - 1) * JOBS_PER_PAGE + 1
  const rangeEnd = Math.min(effectivePage * JOBS_PER_PAGE, totalJobs)
  const rangeLabel = onlySaved
    ? `Showing ${displayedJobs.length} saved ${displayedJobs.length === 1 ? "job" : "jobs"} on this page`
    : `Showing ${rangeStart}–${rangeEnd} of ${totalJobs} jobs`

  const handlePageChange = (page: number) => {
    setCurrentPage(Math.min(Math.max(page, 1), totalPages))
    listingsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  // Filter changes always return to the first page
  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
    setCurrentPage(1)
  }
  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value)
    setCurrentPage(1)
  }
  const handleWorkplaceChange = (value: string) => {
    setSelectedWorkplace(value)
    setCurrentPage(1)
  }
  const handleTypeChange = (value: string) => {
    setSelectedType(value)
    setCurrentPage(1)
  }
  const handleSavedOnlyChange = (value: boolean) => {
    setOnlySaved(value)
    setCurrentPage(1)
  }

  // Top recommended jobs
  const top3Recommended = useMemo(() => {
    if (recommendationsData?.items?.length) {
      return recommendationsData.items.slice(0, 4).map(mapApiJob)
    }
    return [...jobs]
      .sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0))
      .slice(0, 3)
  }, [jobs, recommendationsData])

  const handleToggleSave = async (jobId: string, e?: React.MouseEvent) => {
    e?.stopPropagation()
    const isSaved = savedJobIds.includes(jobId)

    if (userId) {
      try {
        if (isSaved) {
          const existing = applicationsData?.items?.find(
            (a) => a.jobId === jobId && a.status === "saved"
          )
          if (existing) await deleteApplication(existing.id).unwrap()
          setSavedJobIds((prev) => prev.filter((id) => id !== jobId))
        } else {
          await createApplication({ jobId, status: "saved" }).unwrap()
          setSavedJobIds((prev) => [...prev, jobId])
        }
      } catch (err) {
        console.warn("[JobsPage] Could not sync saved job:", err)
      }
      return
    }

    const updated = toggleSaveJobId(jobId)
    setSavedJobIds(updated)
  }

  const handleOpenApplyModal = (job: Job, e?: React.MouseEvent) => {
    e?.stopPropagation()
    // New jobs (<24h in DB) are Premium-only to apply — prompt instead
    if (isLockedForUser(job) && !appliedJobIds.includes(job.id)) {
      setActiveJob(job)
      setIsPremiumModalOpen(true)
      return
    }
    setActiveJob(job)
    if (job.applyUrl) {
      window.open(job.applyUrl, "_blank", "noopener,noreferrer")
    }
    setIsApplyModalOpen(true)
  }

  const handleConfirmApply = async () => {
    if (!activeJob) return

    addJobApplication({
      jobId: activeJob.id,
      jobTitle: activeJob.title,
      company: activeJob.company,
      resumeVersion: selectedResumeVersion || "Current Resume",
      appliedAt: new Date().toLocaleDateString(),
    })

    setAppliedJobIds((prev) => [...prev, activeJob.id])
    setIsApplyModalOpen(false)
    if (activeJob.applyUrl) {
      window.open(activeJob.applyUrl, "_blank", "noopener,noreferrer")
    }
    setApplySuccessToast(
      activeJob.applyUrl
        ? `Opened official listing for ${activeJob.title} at ${activeJob.company}`
        : `Application submitted to ${activeJob.company} for ${activeJob.title}!`
    )

    if (userId) {
      try {
        await createApplication({
          jobId: activeJob.id,
          status: "applied",
          notes:
            selectedResumeVersion || activeJob.applyUrl || "Current Resume",
        }).unwrap()
      } catch (err) {
        console.warn("[JobsPage] Could not sync application:", err)
      }
    }
  }

  const categories = [
    "All",
    "Full Stack",
    "Frontend",
    "Backend",
    "AI/ML",
    "DevOps/Cloud",
    "Mobile",
    "Design/Product",
  ]
  const workplaces = ["All", "Remote", "Hybrid", "On-site"]
  const jobTypes = ["All", "Full-time", "Contract", "Internship"]

  const countBy = (predicate: (job: Job) => boolean) =>
    jobs.filter(predicate).length

  const categoryOptions = categories.map((category) => ({
    value: category,
    label: category === "All" ? "All Categories" : category,
    count:
      category === "All"
        ? jobs.length
        : countBy((job) => job.category === category),
  }))

  const workplaceOptions = workplaces.map((workplace) => ({
    value: workplace,
    label: workplace === "All" ? "All Locations" : workplace,
    count:
      workplace === "All"
        ? jobs.length
        : countBy((job) => job.workplaceType === workplace),
  }))

  const jobTypeOptions = jobTypes.map((jobType) => ({
    value: jobType,
    label: jobType === "All" ? "All Job Types" : jobType,
    count:
      jobType === "All"
        ? jobs.length
        : countBy((job) => job.jobType === jobType),
  }))

  const resetFilters = () => {
    setSearchQuery("")
    setSelectedCategory("All")
    setSelectedWorkplace("All")
    setSelectedType("All")
    setOnlySaved(false)
    setCurrentPage(1)
  }

  const activeFilterCount =
    (searchQuery ? 1 : 0) +
    (selectedCategory !== "All" ? 1 : 0) +
    (selectedWorkplace !== "All" ? 1 : 0) +
    (selectedType !== "All" ? 1 : 0) +
    (onlySaved ? 1 : 0)

  return (
    <div className="flex min-h-svh flex-col bg-white text-foreground">
      <Navbar />

      {/* Success Toast */}
      {(isJobsLoading || isJobsFetching) && jobs.length === 0 && (
        <div className="mx-auto max-w-3xl px-4 pt-4 text-sm text-muted-foreground">
          Loading live India tech roles…
        </div>
      )}

      {applySuccessToast && (
        <div className="fixed right-6 bottom-6 z-50 flex animate-in items-center gap-3 rounded-xl border border-emerald-200 bg-white p-4 text-emerald-900 shadow-xl duration-300 slide-in-from-bottom-5">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span className="text-sm font-medium">{applySuccessToast}</span>
        </div>
      )}

      {/* Hero Header */}
      <section className="border-b border-border bg-white px-4 py-8 sm:px-6 lg:px-8">
        <div className="container mx-auto">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-primary dark:bg-black dark:text-brand-accent">
                <Briefcase className="h-3.5 w-3.5" />
                Curated Career Opportunities
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Explore Tech Jobs Tailored to Your Resume
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                Browse curated engineering, AI, and design openings. Your
                uploaded resume is automatically matched with relevant
                opportunities.
              </p>
            </div>

            {/* Resume Status Pill */}
            {resume && (
              <div className="bg-whtie flex items-center gap-3 rounded-2xl border border-border p-4 shadow-xs">
                <div className="bg-whtie flex h-10 w-10 items-center justify-center rounded-xl text-primary dark:bg-primary/20 dark:text-brand-accent">
                  <UserCheck className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-foreground">
                      {resume.header.fullName}
                    </span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-white dark:text-emerald-300">
                      Active Resume
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {resume.header.title}
                  </p>
                </div>
                <Link href="/resume">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 text-xs text-primary hover:bg-white"
                  >
                    Edit
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start gap-6 lg:flex-row lg:gap-8">
            {/* LEFT: FILTERS (fixed/sticky on desktop) */}
            <aside className="w-full shrink-0 lg:sticky lg:top-24 lg:w-72 xl:w-80">
              <button
                type="button"
                onClick={() => setIsFiltersOpen(!isFiltersOpen)}
                aria-expanded={isFiltersOpen}
                className="flex w-full items-center justify-between rounded-xl border border-border bg-white px-4 py-3 text-sm font-semibold shadow-xs lg:hidden"
              >
                <span className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-primary" />
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    isFiltersOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <div className={`${isFiltersOpen ? "block" : "hidden"} lg:block`}>
                <div className="mt-3 space-y-6 rounded-2xl border border-border bg-white p-5 shadow-xs lg:mt-0 lg:max-h-[calc(100vh-7.5rem)] lg:overflow-y-auto">
                  <div className="flex items-center justify-between">
                    <h2 className="flex items-center gap-2 text-sm font-bold">
                      <SlidersHorizontal className="h-4 w-4 text-primary" />
                      Filters
                    </h2>
                    {activeFilterCount > 0 && (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        Clear all ({activeFilterCount})
                      </button>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="job-search"
                      className="text-xs font-bold tracking-wide text-foreground uppercase"
                    >
                      Search
                    </label>
                    <div className="relative mt-2.5">
                      <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <input
                        id="job-search"
                        type="text"
                        placeholder="Title, skill, or company..."
                        value={searchQuery}
                        onChange={(e) => handleSearchChange(e.target.value)}
                        className="h-10 w-full rounded-xl border border-border bg-white pr-3 pl-9 text-sm shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-hidden"
                      />
                    </div>
                  </div>

                  <FilterGroup
                    title="Category"
                    options={categoryOptions}
                    value={selectedCategory}
                    onChange={handleCategoryChange}
                  />
                  <FilterGroup
                    title="Workplace"
                    options={workplaceOptions}
                    value={selectedWorkplace}
                    onChange={handleWorkplaceChange}
                  />
                  <FilterGroup
                    title="Job Type"
                    options={jobTypeOptions}
                    value={selectedType}
                    onChange={handleTypeChange}
                  />

                  <div>
                    <span className="text-xs font-bold tracking-wide text-foreground uppercase">
                      Saved
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSavedOnlyChange(!onlySaved)}
                      aria-pressed={onlySaved}
                      className={`mt-2.5 flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors ${
                        onlySaved
                          ? "border-primary bg-primary text-white shadow-xs"
                          : "border-border bg-white text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Bookmark
                          className={`h-4 w-4 ${onlySaved ? "fill-white" : ""}`}
                        />
                        Saved jobs only
                      </span>
                      <span className="text-xs font-semibold">
                        ({savedJobIds.length})
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </aside>

            {/* RIGHT: LISTINGS */}
            <div className="w-full min-w-0 flex-1 space-y-10">
              {/* TOP 3 RECOMMENDED SECTION (IF RESUME AVAILABLE) */}
              {!searchQuery && selectedCategory === "All" && !onlySaved && (
                <section className="rounded-2xl border-2 border-primary/20 bg-gradient-to-b from-white to-transparent p-5 sm:p-6 dark:from-primary/10">
                  <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div>
                      <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-bold text-primary dark:text-brand-accent">
                        Top Recommendations for Your Resume
                      </div>
                      <h2 className="text-xl font-black tracking-tight sm:text-2xl">
                        3 Highest-Matching Opportunities
                      </h2>
                    </div>
                    <Link href="/resume">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 gap-1 text-xs text-primary hover:bg-white"
                      >
                        Analyze / Update Resume
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>

                  {/* <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"> */}
                  {/*   {top3Recommended.map((job) => ( */}
                  {/*     <div */}
                  {/*       key={job.id} */}
                  {/*       onClick={() => setActiveJob(job)} */}
                  {/*       className="cursor-pointer flex flex-col justify-between rounded-xl border border-border bg-white p-5 shadow-xs transition-all hover:border-primary hover:shadow-md group" */}
                  {/*     > */}
                  {/*       <div> */}
                  {/*         <div className="flex items-start justify-between"> */}
                  {/*           <CompanyLogo */}
                  {/*             company={job.company} */}
                  {/*             companyLogo={job.companyLogo} */}
                  {/*             companyColor={job.companyColor} */}
                  {/*             className="h-12 w-12 rounded-xl text-base shadow-xs" */}
                  {/*           /> */}
                  {/*           <span className="rounded-full bg-white dark:bg-secondary px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300"> */}
                  {/*             {job.matchScore}% Match */}
                  {/*           </span> */}
                  {/*         </div> */}
                  {/**/}
                  {/*         <div className="mt-4"> */}
                  {/*           <h3 className="font-bold text-base group-hover:text-primary transition-colors leading-snug"> */}
                  {/*             {job.title} */}
                  {/*           </h3> */}
                  {/*           <p className="text-xs font-medium text-muted-foreground mt-0.5"> */}
                  {/*             {job.company} • {job.location} */}
                  {/*           </p> */}
                  {/*         </div> */}
                  {/**/}
                  {/*         <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-primary dark:text-brand-accent"> */}
                  {/*           <span>{job.salary}</span> */}
                  {/*           <span>•</span> */}
                  {/*           <span className="rounded-md bg-white dark:bg-secondary px-2 py-0.5 text-foreground dark:text-foreground">{job.workplaceType}</span> */}
                  {/*         </div> */}
                  {/**/}
                  {/*         <div className="mt-3 rounded-lg bg-white/80 p-2.5 text-xs text-foreground dark:bg-primary/10 dark:text-accent-muted"> */}
                  {/*           <p className="font-medium"> */}
                  {/*             💡 {job.matchReasons?.[0] || "Strong alignment with your core technical skills"} */}
                  {/*           </p> */}
                  {/*         </div> */}
                  {/**/}
                  {/*         <div className="mt-3 flex flex-wrap gap-1"> */}
                  {/*           {job.tags.slice(0, 3).map((tag, tIdx) => ( */}
                  {/*             <span key={tIdx} className="rounded-md bg-white dark:bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground dark:text-foreground"> */}
                  {/*               {tag} */}
                  {/*             </span> */}
                  {/*           ))} */}
                  {/*         </div> */}
                  {/*       </div> */}
                  {/**/}
                  {/*       <div className="mt-5 pt-3 border-t flex items-center justify-between"> */}
                  {/*         <span className="text-[11px] text-muted-foreground">{job.postedDate}</span> */}
                  {/*         <Button */}
                  {/*           size="sm" */}
                  {/*           onClick={(e) => handleOpenApplyModal(job, e)} */}
                  {/*           title={ */}
                  {/*             isLockedForUser(job) && !appliedJobIds.includes(job.id) */}
                  {/*               ? "Premium early access — unlocks for everyone after 24 hours" */}
                  {/*               : undefined */}
                  {/*           } */}
                  {/*           className={ */}
                  {/*             isLockedForUser(job) && !appliedJobIds.includes(job.id) */}
                  {/*               ? "h-8 gap-1 border border-primary bg-white text-xs text-primary hover:bg-white" */}
                  {/*               : "h-8 gap-1 bg-primary text-white text-xs hover:bg-primary-hover" */}
                  {/*           } */}
                  {/*         > */}
                  {/*           {appliedJobIds.includes(job.id) ? ( */}
                  {/*             "Applied" */}
                  {/*           ) : isLockedForUser(job) ? ( */}
                  {/*             <> */}
                  {/*               <Lock className="h-3 w-3" /> */}
                  {/*               Apply */}
                  {/*             </> */}
                  {/*           ) : ( */}
                  {/*             "Quick Apply" */}
                  {/*           )} */}
                  {/*         </Button> */}
                  {/*       </div> */}
                  {/*     </div> */}
                  {/*   ))} */}
                  {/* </div> */}
                </section>
              )}

              {/* ALL JOBS LIST */}
              <section ref={listingsRef} className="scroll-mt-24 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight">
                      All Open Roles (
                      {onlySaved ? displayedJobs.length : totalJobs})
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Showing verified positions with direct apply integrations.
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-medium text-muted-foreground">
                    Updated today
                  </span>
                </div>

                {activeFilterCount > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => handleSearchChange("")}
                        className="flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white"
                      >
                        &ldquo;{searchQuery}&rdquo;
                        <X className="h-3 w-3" />
                      </button>
                    )}
                    {selectedCategory !== "All" && (
                      <button
                        type="button"
                        onClick={() => handleCategoryChange("All")}
                        className="flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white"
                      >
                        {selectedCategory}
                        <X className="h-3 w-3" />
                      </button>
                    )}
                    {selectedWorkplace !== "All" && (
                      <button
                        type="button"
                        onClick={() => handleWorkplaceChange("All")}
                        className="flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white"
                      >
                        {selectedWorkplace}
                        <X className="h-3 w-3" />
                      </button>
                    )}
                    {selectedType !== "All" && (
                      <button
                        type="button"
                        onClick={() => handleTypeChange("All")}
                        className="flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white"
                      >
                        {selectedType}
                        <X className="h-3 w-3" />
                      </button>
                    )}
                    {onlySaved && (
                      <button
                        type="button"
                        onClick={() => handleSavedOnlyChange(false)}
                        className="flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white"
                      >
                        Saved only
                        <X className="h-3 w-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Clear all
                    </button>
                  </div>
                )}

                <JobsPagination
                  currentPage={effectivePage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                  rangeLabel={rangeLabel}
                />

                {displayedJobs.length === 0 ? (
                  <div className="rounded-2xl border border-border bg-white p-12 text-center">
                    <Briefcase className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-3 text-lg font-bold">
                      No jobs match your search
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Try adjusting your filters, clearing the search query, or
                      checking another category.
                    </p>
                    <Button
                      variant="outline"
                      onClick={resetFilters}
                      className="mt-4"
                    >
                      Reset Filters
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {displayedJobs.map((job) => (
                      <JobListingCard
                        key={job.id}
                        job={job}
                        isSaved={savedJobIds.includes(job.id)}
                        isApplied={appliedJobIds.includes(job.id)}
                        isLocked={isLockedForUser(job)}
                        onSelect={setActiveJob}
                        onToggleSave={handleToggleSave}
                        onApply={handleOpenApplyModal}
                      />
                    ))}
                  </div>
                )}

                <JobsPagination
                  currentPage={effectivePage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                  rangeLabel={rangeLabel}
                />
              </section>
            </div>
          </div>
        </div>
      </main>

      {/* JOB DETAILS DRAWER / MODAL */}
      {activeJob && (
        <div className="fixed inset-0 z-50 flex animate-in justify-end bg-black/50 backdrop-blur-xs duration-200 fade-in">
          <div className="flex h-full w-full max-w-2xl animate-in flex-col border-l border-border bg-background duration-300 slide-in-from-right">
            {/* Drawer Header */}
            <div className="flex shrink-0 items-start justify-between border-b px-6 pt-6 pb-4">
              <div className="flex items-center gap-3">
                <CompanyLogo
                  company={activeJob.company}
                  companyLogo={activeJob.companyLogo}
                  companyColor={activeJob.companyColor}
                  className="h-14 w-14 rounded-2xl text-xl"
                />
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">
                    {activeJob.title}
                  </h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {activeJob.company} • {activeJob.department}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleToggleSave(activeJob.id)}
                  aria-label="Save job"
                  className="h-9 w-9 rounded-full"
                >
                  <Bookmark
                    className={`h-5 w-5 ${savedJobIds.includes(activeJob.id) ? "fill-primary text-primary" : ""}`}
                  />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setActiveJob(null)}
                  aria-label="Close job details"
                  className="h-9 w-9 rounded-full"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Scrollable body (header/footer stay fixed) */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {/* Quick Metrics Bar */}
              <div className="grid grid-cols-3 gap-3 rounded-xl bg-muted/30 p-4">
                <div>
                  <span className="block text-xs font-bold text-muted-foreground uppercase">
                    Salary
                  </span>
                  <span className="text-sm font-bold text-foreground">
                    {activeJob.salary}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-muted-foreground uppercase">
                    Location
                  </span>
                  <span className="text-sm font-bold text-foreground">
                    {activeJob.location} ({activeJob.workplaceType})
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-muted-foreground uppercase">
                    Experience
                  </span>
                  <span className="text-sm font-bold text-foreground">
                    {activeJob.experience}
                  </span>
                </div>
              </div>

              {/* Match Insights */}
              {activeJob.matchReasons && activeJob.matchReasons.length > 0 && (
                <div className="mt-4 rounded-xl border border-border bg-white/70 p-4 text-sm leading-relaxed dark:border-primary/30 dark:bg-primary/10">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-bold text-primary dark:text-brand-accent">
                      Why this matches your resume ({activeJob.matchScore}%
                      Match):
                    </span>
                  </div>
                  <ul className="space-y-1.5 text-foreground dark:text-accent-muted">
                    {activeJob.matchReasons.map((reason, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Role details */}
              <div className="mt-8 space-y-8 text-[15px] leading-relaxed text-foreground/85">
                <section>
                  <h3 className="mb-3 text-lg font-bold text-foreground">
                    About the Role
                  </h3>
                  <JobDescription description={activeJob.description} />
                </section>

                {activeJob.responsibilities.length > 0 && (
                  <section>
                    <h3 className="mb-3 text-lg font-bold text-foreground">
                      Key Responsibilities
                    </h3>
                    <ul className="list-disc space-y-2 pl-5 marker:text-primary">
                      {activeJob.responsibilities.map((resp, i) => (
                        <li key={i}>{resp}</li>
                      ))}
                    </ul>
                  </section>
                )}

                {activeJob.requirements.length > 0 && (
                  <section>
                    <h3 className="mb-3 text-lg font-bold text-foreground">
                      Requirements & Qualifications
                    </h3>
                    <ul className="list-disc space-y-2 pl-5 marker:text-primary">
                      {activeJob.requirements.map((req, i) => (
                        <li key={i}>{req}</li>
                      ))}
                    </ul>
                  </section>
                )}

                {activeJob.benefits.length > 0 && (
                  <section>
                    <h3 className="mb-3 text-lg font-bold text-foreground">
                      Benefits & Perks
                    </h3>
                    <ul className="list-disc space-y-2 pl-5 marker:text-primary">
                      {activeJob.benefits.map((ben, i) => (
                        <li key={i}>{ben}</li>
                      ))}
                    </ul>
                  </section>
                )}

                <section>
                  <h3 className="mb-3 text-lg font-bold text-foreground">
                    About {activeJob.company}
                  </h3>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-4 rounded-xl bg-muted/30 p-4">
                    {(
                      [
                        ["Team / Department", activeJob.department],
                        [
                          "Location",
                          `${activeJob.location} (${activeJob.workplaceType})`,
                        ],
                        ["Job Type", activeJob.jobType],
                        ["Experience", activeJob.experience],
                        ["Salary", activeJob.salary],
                        ["Posted", activeJob.postedDate],
                      ] as const
                    ).map(([label, value]) => (
                      <div key={label}>
                        <span className="block text-xs font-bold tracking-wide text-muted-foreground uppercase">
                          {label}
                        </span>
                        <span className="text-sm font-semibold text-foreground">
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>

            {/* Footer — always visible at the bottom of the drawer */}
            <div className="flex shrink-0 items-center justify-between gap-4 border-t bg-background px-6 py-4">
              <span className="text-sm text-muted-foreground">
                {activeJob.applicantCount} applicants • Posted{" "}
                {activeJob.postedDate}
              </span>
              <Button
                onClick={() => handleOpenApplyModal(activeJob)}
                title={
                  isLockedForUser(activeJob) &&
                  !appliedJobIds.includes(activeJob.id)
                    ? "Premium early access — unlocks for everyone after 24 hours"
                    : undefined
                }
                className={
                  isLockedForUser(activeJob) &&
                  !appliedJobIds.includes(activeJob.id)
                    ? "h-11 gap-1.5 border border-primary bg-white px-5 text-sm font-semibold text-primary hover:bg-white"
                    : "h-11 gap-1.5 bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover"
                }
              >
                {appliedJobIds.includes(activeJob.id) ? (
                  <>
                    Applied
                    <ChevronRight className="h-4 w-4" />
                  </>
                ) : isLockedForUser(activeJob) ? (
                  <>
                    <Lock className="h-4 w-4" />
                    Apply with Premium
                  </>
                ) : (
                  <>
                    Apply with Oasian Resume
                    <ChevronRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* QUICK APPLY MODAL */}
      {isApplyModalOpen && activeJob && (
        <div className="fixed inset-0 z-50 flex animate-in items-center justify-center bg-black/60 p-4 backdrop-blur-xs duration-200 fade-in">
          <div className="w-full max-w-lg space-y-5 rounded-3xl border bg-background p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b pb-4">
              <div>
                <span className="text-xs font-bold tracking-wider text-primary uppercase">
                  Quick Application
                </span>
                <h3 className="mt-0.5 text-xl font-bold tracking-tight">
                  {activeJob.title}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {activeJob.company}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsApplyModalOpen(false)}
                className="h-8 w-8 rounded-full"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Resume Version Picker */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-foreground">
                Select Resume Version to Submit:
              </label>
              <div className="space-y-2">
                {resumeVersions.map((v) => (
                  <label
                    key={v.id}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 text-xs transition-all ${
                      selectedResumeVersion === v.versionName
                        ? "border-primary bg-white/70 dark:bg-primary/10"
                        : "hover:bg-muted/50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="resume-version"
                        checked={selectedResumeVersion === v.versionName}
                        onChange={() => setSelectedResumeVersion(v.versionName)}
                        className="text-primary"
                      />
                      <div>
                        <span className="font-bold text-foreground">
                          {v.versionName}
                        </span>
                        <p className="text-[11px] text-muted-foreground">
                          Updated {new Date(v.updatedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    {v.versionName.includes("v2") && (
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-secondary dark:text-emerald-300">
                        Recommended (95 pts)
                      </span>
                    )}
                  </label>
                ))}
              </div>
            </div>

            {/* Applicant Profile preview */}
            {resume && (
              <div className="space-y-1 rounded-xl bg-muted/40 p-3.5 text-xs">
                <span className="mb-1 block font-bold text-foreground">
                  Applicant Details:
                </span>
                <p className="text-muted-foreground">
                  Name:{" "}
                  <strong className="text-foreground">
                    {resume.header.fullName}
                  </strong>
                </p>
                <p className="text-muted-foreground">
                  Email:{" "}
                  <strong className="text-foreground">
                    {resume.header.email}
                  </strong>
                </p>
                <p className="text-muted-foreground">
                  Location:{" "}
                  <strong className="text-foreground">
                    {resume.header.location}
                  </strong>
                </p>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setIsApplyModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleConfirmApply}
                className="gap-1.5 bg-primary text-white hover:bg-primary-hover"
              >
                <CheckCircle2 className="h-4 w-4" />
                Submit Application
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* PREMIUM PROMPT — new jobs (<24h in DB) are Premium-only to apply */}
      {isPremiumModalOpen && activeJob && (
        <div
          className="fixed inset-0 z-[60] flex animate-in items-center justify-center bg-black/60 p-4 backdrop-blur-xs duration-200 fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsPremiumModalOpen(false)
          }}
        >
          <div className="w-full max-w-md space-y-4 rounded-3xl border bg-background p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
                  <Lock className="h-5 w-5" />
                </span>
                <div>
                  <span className="text-xs font-bold tracking-wider text-primary uppercase">
                    Premium Early Access
                  </span>
                  <h3 className="mt-0.5 text-lg font-bold tracking-tight">
                    This job is new
                  </h3>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsPremiumModalOpen(false)}
                className="h-8 w-8 rounded-full"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <p className="text-sm leading-relaxed text-muted-foreground">
              <strong className="text-foreground">{activeJob.title}</strong> at{" "}
              {activeJob.company} was listed less than 24 hours ago, so applying
              is locked for free users.
              {activeJob.createdAt &&
                ` It unlocks for everyone on ${new Date(new Date(activeJob.createdAt).getTime() + NEW_JOB_LOCK_MS).toLocaleString()}.`}
            </p>
            <p className="text-sm text-muted-foreground">
              Go Premium for just ₹99 to apply instantly and get early access to
              every new job.
            </p>

            <div className="flex justify-center pt-1">
              <PayButton onSuccess={() => setIsPremiumModalOpen(false)} />
            </div>
            <p className="text-center text-xs text-muted-foreground">
              One-time ₹99 · No subscription
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export default function JobsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen flex-col bg-white">
          <Navbar />
          <div className="flex flex-1 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary" />
          </div>
        </div>
      }
    >
      <JobsPageContent />
    </Suspense>
  )
}
