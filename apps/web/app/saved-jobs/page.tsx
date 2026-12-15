"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Bookmark, Briefcase, Trash2 } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { JobListRow } from "@/components/job-list-row"
import { Button } from "@workspace/ui/components/button"
import { useAppSelector } from "@/store/hooks"
import {
  useDeleteApplicationMutation,
  useListApplicationsQuery,
} from "@/features/applications/applications.api"
import { useGetJobQuery } from "@/features/jobs/jobs.api"
import { mapApiJob } from "@/lib/api-mappers"
import { getSavedJobIds, toggleSaveJobId } from "@/lib/storage"

function SavedJobRow({
  jobId,
  onRemove,
}: {
  jobId: string
  onRemove: (jobId: string) => void
}) {
  const { data: apiJob, isLoading } = useGetJobQuery(jobId)
  if (isLoading) {
    return (
      <div className="rounded-2xl border border-border bg-white p-5 text-sm text-muted-foreground shadow-xs">
        Loading saved job…
      </div>
    )
  }
  if (!apiJob) {
    // The saved listing no longer exists on our API — say so and keep remove actionable
    return (
      <JobListRow title="Saved job" detail="Listing details are no longer available">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onRemove(jobId)}
          aria-label="Remove saved job"
          className="h-9 w-9 rounded-full text-muted-foreground hover:text-red-600"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </JobListRow>
    )
  }
  const job = mapApiJob(apiJob)
  return (
    <JobListRow
      jobId={job.id}
      title={job.title}
      company={job.company}
      companyLogo={job.companyLogo}
      location={job.location}
      salary={job.salary}
      badges={[job.workplaceType, job.jobType]}
    >
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onRemove(job.id)}
        aria-label="Remove saved job"
        className="h-9 w-9 rounded-full text-muted-foreground hover:text-red-600"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </JobListRow>
  )
}

export default function SavedJobsPage() {
  const userId = useAppSelector((s) => s.auth.userId)
  const { data, isLoading } = useListApplicationsQuery({ status: ["saved"] }, { skip: !userId })
  const [deleteApplication] = useDeleteApplicationMutation()
  const [localSavedIds, setLocalSavedIds] = useState<string[]>([])

  useEffect(() => {
    if (!userId) setLocalSavedIds(getSavedJobIds())
  }, [userId])

  const savedApps = data?.items ?? []
  const count = userId ? savedApps.length : localSavedIds.length

  return (
    <div className="flex min-h-svh flex-col bg-white text-foreground">
      <Navbar />
      <main className="flex-1 py-8">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-primary mb-2">
              <Bookmark className="h-3.5 w-3.5" />
              Bookmarked roles
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Saved Jobs ({count})</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Jobs you bookmarked — open one to view details and apply.
            </p>
          </div>

          {userId && isLoading ? (
            <p className="py-12 text-center text-sm text-muted-foreground">Loading your saved jobs…</p>
          ) : count === 0 ? (
            <div className="rounded-2xl border border-border bg-white p-6 text-center sm:p-12">
              <Briefcase className="mx-auto h-12 w-12 text-muted-foreground" />
              <h2 className="mt-3 text-lg font-bold">No saved jobs yet</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Tap the bookmark icon on any job to save it here.
              </p>
              <Link href="/jobs">
                <Button className="mt-4">Browse Jobs</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {userId
                ? savedApps.map((app) => {
                    const job = app.job ? mapApiJob(app.job) : null
                    return (
                      <JobListRow
                        key={app.id}
                        jobId={job ? app.jobId : undefined}
                        title={job?.title ?? "Job listing unavailable"}
                        company={job?.company}
                        companyLogo={job?.companyLogo}
                        location={job?.location}
                        salary={job?.salary}
                        badges={job ? [job.workplaceType, job.jobType] : []}
                      >
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteApplication(app.id)}
                          aria-label="Remove saved job"
                          className="h-9 w-9 rounded-full text-muted-foreground hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </JobListRow>
                    )
                  })
                : localSavedIds.map((jobId) => (
                    <SavedJobRow
                      key={jobId}
                      jobId={jobId}
                      onRemove={(id) => setLocalSavedIds(toggleSaveJobId(id))}
                    />
                  ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
