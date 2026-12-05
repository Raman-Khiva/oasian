"use client"

import { useState, useEffect, useMemo, Suspense } from "react"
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
  addJobApplication
} from "@/lib/storage"
import { useAppSelector } from "@/store/hooks"
import { useListJobsQuery, useGetRecommendationsQuery } from "@/features/jobs/jobs.api"
import {
  useListApplicationsQuery,
  useCreateApplicationMutation,
  useDeleteApplicationMutation,
} from "@/features/applications/applications.api"
import { mapApiJob } from "@/lib/api-mappers"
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
  ExternalLink,
  Building2,
  UserCheck,
  Check,
  X,
  Share2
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
      className={`flex items-center rounded-0 justify-center overflow-hidden font-black text-white ${showImage ? "  border border-border/60" : "bg-primary"
        } ${className || ""}`}
      style={!showImage && companyColor?.startsWith("#") ? { backgroundColor: companyColor } : undefined}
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

function JobsPageContent() {
  const searchParams = useSearchParams();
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

  // Selected job for detail modal/drawer
  const [activeJob, setActiveJob] = useState<Job | null>(null)
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false)
  const [selectedResumeVersion, setSelectedResumeVersion] = useState<string>("")
  const [applySuccessToast, setApplySuccessToast] = useState<string | null>(null)

  const {
    data: jobsData,
    isLoading: isJobsLoading,
    isFetching: isJobsFetching,
  } = useListJobsQuery({
    q: searchQuery || undefined,
    category: selectedCategory !== "All" ? selectedCategory : undefined,
    pageSize: 50,
    page: 5
  })
  const { data: recommendationsData } = useGetRecommendationsQuery(undefined, {
    skip: !userId,
  })
  const { data: applicationsData } = useListApplicationsQuery(undefined, {
    skip: !userId,
  })
  const [createApplication] = useCreateApplicationMutation()
  const [deleteApplication] = useDeleteApplicationMutation()

  useEffect(() => {
    if (jobsData?.items) {
      const mapped = jobsData.items.map(mapApiJob)
      setJobs(mapped)
      if (initialJobId) {
        const found = mapped.find((j) => j.id === initialJobId)
        if (found) setActiveJob(found)
      }
    }
  }, [jobsData, initialJobId])

  useEffect(() => {
    if (!applicationsData?.items) return
    setSavedJobIds(
      applicationsData.items.filter((a) => a.status === "saved").map((a) => a.jobId),
    )
    setAppliedJobIds(
      applicationsData.items
        .filter((a) => a.status !== "saved")
        .map((a) => a.jobId),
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

  // Filtered jobs
  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      // Query filter
      const queryLower = searchQuery.toLowerCase()
      const matchesQuery =
        !searchQuery ||
        job.title.toLowerCase().includes(queryLower) ||
        job.company.toLowerCase().includes(queryLower) ||
        job.tags.some(t => t.toLowerCase().includes(queryLower)) ||
        job.location.toLowerCase().includes(queryLower)

      // Category filter
      const matchesCategory = selectedCategory === "All" || job.category === selectedCategory

      // Workplace filter
      const matchesWorkplace = selectedWorkplace === "All" || job.workplaceType === selectedWorkplace

      // Type filter
      const matchesType = selectedType === "All" || job.jobType === selectedType

      // Saved filter
      const matchesSaved = !onlySaved || savedJobIds.includes(job.id)

      return matchesQuery && matchesCategory && matchesWorkplace && matchesType && matchesSaved
    })
  }, [jobs, searchQuery, selectedCategory, selectedWorkplace, selectedType, onlySaved, savedJobIds])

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
            (a) => a.jobId === jobId && a.status === "saved",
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
      appliedAt: new Date().toLocaleDateString()
    })

    setAppliedJobIds(prev => [...prev, activeJob.id])
    setIsApplyModalOpen(false)
    if (activeJob.applyUrl) {
      window.open(activeJob.applyUrl, "_blank", "noopener,noreferrer")
    }
    setApplySuccessToast(
      activeJob.applyUrl
        ? `Opened official listing for ${activeJob.title} at ${activeJob.company}`
        : `Application submitted to ${activeJob.company} for ${activeJob.title}!`,
    )

    if (userId) {
      try {
        await createApplication({
          jobId: activeJob.id,
          status: "applied",
          notes: selectedResumeVersion || activeJob.applyUrl || "Current Resume",
        }).unwrap()
      } catch (err) {
        console.warn("[JobsPage] Could not sync application:", err)
      }
    }
  }

  const categories = ["All", "Full Stack", "Frontend", "Backend", "AI/ML", "DevOps/Cloud", "Mobile", "Design/Product"]

  return (
    <div className="flex min-h-svh flex-col bg-white text-foreground">
      <Navbar />

      {/* Success Toast */}
      {(isJobsLoading || isJobsFetching) && jobs.length === 0 && (
        <div className="mx-auto max-w-3xl px-4 pt-4 text-sm text-muted-foreground">Loading live India tech roles…</div>
      )}

      {applySuccessToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-xl border border-emerald-200 bg-white p-4 text-emerald-900 shadow-xl animate-in slide-in-from-bottom-5 duration-300">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <span className="text-sm font-medium">{applySuccessToast}</span>
        </div>
      )}

      {/* Hero Header */}
      <section className="border-b border-border bg-white py-8 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-black px-3 py-1 text-xs font-semibold text-primary dark:text-brand-accent mb-2">
                <Briefcase className="h-3.5 w-3.5" />
                Curated Career Opportunities
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                Explore Tech Jobs Tailored to Your Resume
              </h1>
              <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
                Browse curated engineering, AI, and design openings. Your uploaded resume is automatically matched with relevant opportunities.
              </p>
            </div>

            {/* Resume Status Pill */}
            {resume && (
              <div className="rounded-2xl border border-border bg-whtie p-4 shadow-xs flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-whtie text-primary dark:bg-primary/20 dark:text-brand-accent">
                  <UserCheck className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-foreground">{resume.header.fullName}</span>
                    <span className="rounded-full bg-white dark:bg-white px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                      Active Resume
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{resume.header.title}</p>
                </div>
                <Link href="/resume">
                  <Button variant="ghost" size="sm" className="h-8 text-xs text-primary hover:bg-white">
                    Edit
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Search & Filter Bar */}
          <div className="mt-8 flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by job title, skill (e.g. Next.js, Python), or company..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-11 w-full rounded-xl border border-border bg-white pl-10 pr-4 text-sm shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedWorkplace}
                onChange={(e) => setSelectedWorkplace(e.target.value)}
                className="h-11 rounded-xl border border-border bg-white px-3 text-xs font-medium shadow-xs"
              >
                <option value="All">All Locations</option>
                <option value="Remote">Remote Only</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>

              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="h-11 rounded-xl border border-border bg-white px-3 text-xs font-medium shadow-xs"
              >
                <option value="All">All Job Types</option>
                <option value="Full-time">Full-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
              </select>

              <Button
                variant={onlySaved ? "default" : "outline"}
                size="sm"
                onClick={() => setOnlySaved(!onlySaved)}
                className="h-11 gap-1.5 rounded-xl px-3.5 text-xs font-medium"
              >
                <Bookmark className="h-3.5 w-3.5" />
                Saved ({savedJobIds.length})
              </Button>
            </div>
          </div>

          {/* Category Chips */}
          <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${selectedCategory === cat
                  ? "bg-primary text-white shadow-xs"
                  : "bg-white border border-border text-muted-foreground hover:bg-surface-secondary hover:text-foreground"
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-10">

          {/* TOP 3 RECOMMENDED SECTION (IF RESUME AVAILABLE) */}
          {!searchQuery && selectedCategory === "All" && !onlySaved && (
            <section className="rounded-2xl border-2 border-primary/20 bg-gradient-to-b from-white to-transparent dark:from-primary/10 p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary dark:text-brand-accent mb-1">
                    Top Recommendations for Your Resume
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                    3 Highest-Matching Opportunities
                  </h2>
                </div>
                <Link href="/resume">
                  <Button variant="ghost" size="sm" className="h-8 gap-1 text-xs text-primary hover:bg-white">
                    Analyze / Update Resume
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {top3Recommended.map((job) => (
                  <div
                    key={job.id}
                    onClick={() => setActiveJob(job)}
                    className="cursor-pointer flex flex-col justify-between rounded-xl border border-border bg-white p-5 shadow-xs transition-all hover:border-primary hover:shadow-md group"
                  >
                    <div>
                      <div className="flex items-start justify-between">
                        <CompanyLogo
                          company={job.company}
                          companyLogo={job.companyLogo}
                          companyColor={job.companyColor}
                          className="h-12 w-12 rounded-xl text-base shadow-xs"
                        />
                        <span className="rounded-full bg-white dark:bg-secondary px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                          {job.matchScore}% Match
                        </span>
                      </div>

                      <div className="mt-4">
                        <h3 className="font-bold text-base group-hover:text-primary transition-colors leading-snug">
                          {job.title}
                        </h3>
                        <p className="text-xs font-medium text-muted-foreground mt-0.5">
                          {job.company} • {job.location}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-primary dark:text-brand-accent">
                        <span>{job.salary}</span>
                        <span>•</span>
                        <span className="rounded-md bg-white dark:bg-secondary px-2 py-0.5 text-foreground dark:text-foreground">{job.workplaceType}</span>
                      </div>

                      <div className="mt-3 rounded-lg bg-white/80 p-2.5 text-xs text-foreground dark:bg-primary/10 dark:text-accent-muted">
                        <p className="font-medium">
                          💡 {job.matchReasons?.[0] || "Strong alignment with your core technical skills"}
                        </p>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-1">
                        {job.tags.slice(0, 3).map((tag, tIdx) => (
                          <span key={tIdx} className="rounded-md bg-white dark:bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground dark:text-foreground">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t flex items-center justify-between">
                      <span className="text-[11px] text-muted-foreground">{job.postedDate}</span>
                      <Button
                        size="sm"
                        onClick={(e) => handleOpenApplyModal(job, e)}
                        className="h-8 gap-1 bg-primary text-white text-xs hover:bg-primary-hover"
                      >
                        {appliedJobIds.includes(job.id) ? "Applied" : "Quick Apply"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ALL 20 JOBS LIST */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold tracking-tight">
                  All Open Roles ({filteredJobs.length})
                </h2>
                <p className="text-xs text-muted-foreground">
                  Showing verified positions with direct apply integrations.
                </p>
              </div>
              <span className="text-xs font-medium text-muted-foreground">
                Updated today
              </span>
            </div>

            {filteredJobs.length === 0 ? (
              <div className="rounded-2xl border border-border bg-white p-12 text-center">
                <Briefcase className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-3 text-lg font-bold">No jobs match your search</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Try adjusting your filters, clearing the search query, or checking another category.
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchQuery("")
                    setSelectedCategory("All")
                    setSelectedWorkplace("All")
                    setSelectedType("All")
                    setOnlySaved(false)
                  }}
                  className="mt-4"
                >
                  Reset Filters
                </Button>
              </div>
            ) : (
              <div className="space-x-4 flex ">
<div className="space-y-4">

{filteredJobs.map((job) => {
                  const isSaved = savedJobIds.includes(job.id)
                  const isApplied = appliedJobIds.includes(job.id)

                  return (
                    <div
                      key={job.id}
                      onClick={() => setActiveJob(job)}
                      className="cursor-pointer rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs transition-all hover:border-primary/40 hover:shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 group"
                    >
                      {/* Left: Logo & Job Details */}
                      <div className="flex items-start gap-4">
                        <CompanyLogo
                          company={job.company}
                          companyLogo={job.companyLogo}
                          companyColor={job.companyColor}
                          className="h-14 w-14 shrink-0 rounded-2xl text-lg shadow-sm group-hover:scale-105 transition-transform"
                        />

                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base sm:text-lg font-bold group-hover:text-primary transition-colors">
                              {job.title}
                            </h3>
                            {job.featured && (
                              <span className="rounded-full bg-white dark:bg-secondary px-2.5 py-0.5 text-[10px] font-bold text-primary dark:text-brand-accent">
                                Featured
                              </span>
                            )}
                            {job.matchScore && (
                              <span className="rounded-full bg-white dark:bg-secondary px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                                {job.matchScore}% Match
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                            <span className="font-semibold text-foreground">{job.company}</span>
                            <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {job.location}</span>
                            <span className="flex items-center gap-1"><DollarSign className="h-3.5 w-3.5" /> {job.salary}</span>
                            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {job.postedDate}</span>
                          </div>

                          {/* Tags */}
                          <div className="pt-2 flex flex-wrap gap-1.5">
                            <span className="rounded-md bg-white dark:bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground dark:text-foreground">
                              {job.workplaceType}
                            </span>
                            <span className="rounded-md bg-white dark:bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground dark:text-foreground">
                              {job.jobType}
                            </span>
                            {job.tags.slice(0, 4).map((tag, idx) => (
                              <span key={idx} className="rounded-md bg-white dark:bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground dark:text-foreground">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => handleToggleSave(job.id, e)}
                          className={`rounded-full h-9 w-9 ${isSaved ? "text-primary bg-white dark:bg-primary/20" : "text-muted-foreground"}`}
                        >
                          <Bookmark className={`h-4 w-4 ${isSaved ? "fill-primary text-primary" : ""}`} />
                        </Button>

                        <Button
                          size="sm"
                          variant={isApplied ? "outline" : "default"}
                          onClick={(e) => handleOpenApplyModal(job, e)}
                          className={`h-9 px-4 text-xs font-semibold gap-1.5 ${isApplied ? "border-emerald-500 text-emerald-600" : "bg-primary text-white hover:bg-primary-hover"
                            }`}
                        >
                          {isApplied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              Applied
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
                  )
                })}

</div>
                <div className="space-y-4">
                {filteredJobs.map((job) => {
                  const isSaved = savedJobIds.includes(job.id)
                  const isApplied = appliedJobIds.includes(job.id)

                  return (
                    <div
                      key={job.id}
                      onClick={() => setActiveJob(job)}
                      className="cursor-pointer rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs transition-all hover:border-primary/40 hover:shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 group"
                    >
                      {/* Left: Logo & Job Details */}
                      <div className="flex items-start gap-4">
                        <CompanyLogo
                          company={job.company}
                          companyLogo={job.companyLogo}
                          companyColor={job.companyColor}
                          className="h-14 w-14 shrink-0 rounded-2xl text-lg shadow-sm group-hover:scale-105 transition-transform"
                        />

                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base sm:text-lg font-bold group-hover:text-primary transition-colors">
                              {job.title}
                            </h3>
                            {job.featured && (
                              <span className="rounded-full bg-white dark:bg-secondary px-2.5 py-0.5 text-[10px] font-bold text-primary dark:text-brand-accent">
                                Featured
                              </span>
                            )}
                            {job.matchScore && (
                              <span className="rounded-full bg-white dark:bg-secondary px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                                {job.matchScore}% Match
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                            <span className="font-semibold text-foreground">{job.company}</span>
                            <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {job.location}</span>
                            <span className="flex items-center gap-1"><DollarSign className="h-3.5 w-3.5" /> {job.salary}</span>
                            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {job.postedDate}</span>
                          </div>

                          {/* Tags */}
                          <div className="pt-2 flex flex-wrap gap-1.5">
                            <span className="rounded-md bg-white dark:bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground dark:text-foreground">
                              {job.workplaceType}
                            </span>
                            <span className="rounded-md bg-white dark:bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground dark:text-foreground">
                              {job.jobType}
                            </span>
                            {job.tags.slice(0, 4).map((tag, idx) => (
                              <span key={idx} className="rounded-md bg-white dark:bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground dark:text-foreground">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => handleToggleSave(job.id, e)}
                          className={`rounded-full h-9 w-9 ${isSaved ? "text-primary bg-white dark:bg-primary/20" : "text-muted-foreground"}`}
                        >
                          <Bookmark className={`h-4 w-4 ${isSaved ? "fill-primary text-primary" : ""}`} />
                        </Button>

                        <Button
                          size="sm"
                          variant={isApplied ? "outline" : "default"}
                          onClick={(e) => handleOpenApplyModal(job, e)}
                          className={`h-9 px-4 text-xs font-semibold gap-1.5 ${isApplied ? "border-emerald-500 text-emerald-600" : "bg-primary text-white hover:bg-primary-hover"
                            }`}
                        >
                          {isApplied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              Applied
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
                  )
                })}
                {filteredJobs.map((job) => {
                  const isSaved = savedJobIds.includes(job.id)
                  const isApplied = appliedJobIds.includes(job.id)

                  return (
                    <div
                      key={job.id}
                      onClick={() => setActiveJob(job)}
                      className="cursor-pointer rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs transition-all hover:border-primary/40 hover:shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 group"
                    >
                      {/* Left: Logo & Job Details */}
                      <div className="flex items-start gap-4">
                        <CompanyLogo
                          company={job.company}
                          companyLogo={job.companyLogo}
                          companyColor={job.companyColor}
                          className="h-14 w-14 shrink-0 rounded-2xl text-lg shadow-sm group-hover:scale-105 transition-transform"
                        />

                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base sm:text-lg font-bold group-hover:text-primary transition-colors">
                              {job.title}
                            </h3>
                            {job.featured && (
                              <span className="rounded-full bg-white dark:bg-secondary px-2.5 py-0.5 text-[10px] font-bold text-primary dark:text-brand-accent">
                                Featured
                              </span>
                            )}
                            {job.matchScore && (
                              <span className="rounded-full bg-white dark:bg-secondary px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                                {job.matchScore}% Match
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                            <span className="font-semibold text-foreground">{job.company}</span>
                            <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {job.location}</span>
                            <span className="flex items-center gap-1"><DollarSign className="h-3.5 w-3.5" /> {job.salary}</span>
                            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {job.postedDate}</span>
                          </div>

                          {/* Tags */}
                          <div className="pt-2 flex flex-wrap gap-1.5">
                            <span className="rounded-md bg-white dark:bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground dark:text-foreground">
                              {job.workplaceType}
                            </span>
                            <span className="rounded-md bg-white dark:bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground dark:text-foreground">
                              {job.jobType}
                            </span>
                            {job.tags.slice(0, 4).map((tag, idx) => (
                              <span key={idx} className="rounded-md bg-white dark:bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground dark:text-foreground">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => handleToggleSave(job.id, e)}
                          className={`rounded-full h-9 w-9 ${isSaved ? "text-primary bg-white dark:bg-primary/20" : "text-muted-foreground"}`}
                        >
                          <Bookmark className={`h-4 w-4 ${isSaved ? "fill-primary text-primary" : ""}`} />
                        </Button>

                        <Button
                          size="sm"
                          variant={isApplied ? "outline" : "default"}
                          onClick={(e) => handleOpenApplyModal(job, e)}
                          className={`h-9 px-4 text-xs font-semibold gap-1.5 ${isApplied ? "border-emerald-500 text-emerald-600" : "bg-primary text-white hover:bg-primary-hover"
                            }`}
                        >
                          {isApplied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              Applied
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
                  )
                })}</div>
              </div>
            )}
          </section>

        </div>
      </main>

      {/* JOB DETAILS DRAWER / MODAL */}
      {activeJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/50 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200">
          <div className="flex h-full w-full max-w-2xl flex-col bg-background p-6 shadow-2xl sm:rounded-3xl overflow-y-auto">

            {/* Drawer Header */}
            <div className="flex items-start justify-between border-b pb-4">
              <div className="flex items-center gap-3">
                <CompanyLogo
                  company={activeJob.company}
                  companyLogo={activeJob.companyLogo}
                  companyColor={activeJob.companyColor}
                  className="h-14 w-14 rounded-2xl text-xl shadow-md"
                />
                <div>
                  <h2 className="text-xl font-bold tracking-tight">{activeJob.title}</h2>
                  <p className="text-xs text-muted-foreground">{activeJob.company} • {activeJob.department}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleToggleSave(activeJob.id)}
                  className="rounded-full h-8 w-8"
                >
                  <Bookmark className={`h-4 w-4 ${savedJobIds.includes(activeJob.id) ? "fill-primary text-primary" : ""}`} />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setActiveJob(null)}
                  className="rounded-full h-8 w-8"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl bg-muted/30 p-3 text-xs">
              <div>
                <span className="text-muted-foreground block text-[10px] uppercase font-bold">Salary</span>
                <span className="font-bold text-foreground">{activeJob.salary}</span>
              </div>
              <div>
                <span className="text-muted-foreground block text-[10px] uppercase font-bold">Location</span>
                <span className="font-bold text-foreground">{activeJob.location} ({activeJob.workplaceType})</span>
              </div>
              <div>
                <span className="text-muted-foreground block text-[10px] uppercase font-bold">Experience</span>
                <span className="font-bold text-foreground">{activeJob.experience}</span>
              </div>
            </div>

            {/* Match Insights */}
            {activeJob.matchReasons && activeJob.matchReasons.length > 0 && (
              <div className="mt-4 rounded-xl border border-border bg-white/70 dark:border-primary/30 dark:bg-primary/10 p-4 text-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-primary dark:text-brand-accent">
                    Why this matches your resume ({activeJob.matchScore}% Match):
                  </span>
                </div>
                <ul className="space-y-1.5 text-foreground dark:text-accent-muted">
                  {activeJob.matchReasons.map((reason, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Role Overview */}
            <div className="mt-6 space-y-6 text-xs text-muted-foreground leading-relaxed">
              <div>
                <h3 className="font-bold text-sm text-foreground mb-1.5">About the Role</h3>
                <p>{activeJob.description}</p>
              </div>

              <div>
                <h3 className="font-bold text-sm text-foreground mb-1.5">Key Responsibilities</h3>
                <ul className="list-disc ml-4 space-y-1">
                  {activeJob.responsibilities.map((resp, i) => (
                    <li key={i}>{resp}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-sm text-foreground mb-1.5">Requirements & Qualifications</h3>
                <ul className="list-disc ml-4 space-y-1">
                  {activeJob.requirements.map((req, i) => (
                    <li key={i}>{req}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-sm text-foreground mb-1.5">Benefits & Perks</h3>
                <ul className="list-disc ml-4 space-y-1">
                  {activeJob.benefits.map((ben, i) => (
                    <li key={i}>{ben}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="mt-8 pt-4 border-t flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {activeJob.applicantCount} applicants • Posted {activeJob.postedDate}
              </span>
              <Button
                onClick={() => handleOpenApplyModal(activeJob)}
                className="gap-1.5 bg-primary text-white hover:bg-primary-hover"
              >
                {appliedJobIds.includes(activeJob.id) ? "Applied" : "Apply with Oasian Resume"}
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

          </div>
        </div>
      )}

      {/* QUICK APPLY MODAL */}
      {isApplyModalOpen && activeJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-3xl border bg-background p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between border-b pb-4">
              <div>
                <span className="text-xs font-bold text-primary uppercase tracking-wider">Quick Application</span>
                <h3 className="text-xl font-bold tracking-tight mt-0.5">{activeJob.title}</h3>
                <p className="text-xs text-muted-foreground">{activeJob.company}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setIsApplyModalOpen(false)} className="rounded-full h-8 w-8">
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Resume Version Picker */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-foreground">Select Resume Version to Submit:</label>
              <div className="space-y-2">
                {resumeVersions.map((v) => (
                  <label
                    key={v.id}
                    className={`flex items-center justify-between rounded-xl border p-3 cursor-pointer text-xs transition-all ${selectedResumeVersion === v.versionName ? "border-primary bg-white/70 dark:bg-primary/10" : "hover:bg-muted/50"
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
                        <span className="font-bold text-foreground">{v.versionName}</span>
                        <p className="text-[11px] text-muted-foreground">Updated {new Date(v.updatedAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    {v.versionName.includes("v2") && (
                      <span className="rounded-full bg-white dark:bg-secondary px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                        Recommended (95 pts)
                      </span>
                    )}
                  </label>
                ))}
              </div>
            </div>

            {/* Applicant Profile preview */}
            {resume && (
              <div className="rounded-xl bg-muted/40 p-3.5 text-xs space-y-1">
                <span className="font-bold text-foreground block mb-1">Applicant Details:</span>
                <p className="text-muted-foreground">Name: <strong className="text-foreground">{resume.header.fullName}</strong></p>
                <p className="text-muted-foreground">Email: <strong className="text-foreground">{resume.header.email}</strong></p>
                <p className="text-muted-foreground">Location: <strong className="text-foreground">{resume.header.location}</strong></p>
              </div>
            )}

            <div className="pt-2 flex items-center justify-end gap-2">
              <Button variant="outline" onClick={() => setIsApplyModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleConfirmApply} className="gap-1.5 bg-primary text-white hover:bg-primary-hover">
                <CheckCircle2 className="h-4 w-4" />
                Submit Application
              </Button>
            </div>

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
        <div className="min-h-screen bg-white flex flex-col">
          <Navbar />
          <div className="flex-1 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        </div>
      }
    >
      <JobsPageContent />
    </Suspense>
  )
}
