"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Briefcase, ClipboardList, Trash2 } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { JobListRow } from "@/components/job-list-row"
import { Button } from "@workspace/ui/components/button"
import { useAppSelector } from "@/store/hooks"
import {
  useDeleteApplicationMutation,
  useListApplicationsQuery,
  useUpdateApplicationMutation,
} from "@/features/applications/applications.api"
import { getJobApplications, removeJobApplication, type JobApplication } from "@/lib/storage"

const STATUS_LABELS: Record<string, string> = {
  applied: "Applied",
  interview: "Interview",
  offer: "Offer",
  rejected: "Rejected",
}

function formatDate(value?: string | null) {
  if (!value) return ""
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString()
}

export default function ApplicationsPage() {
  const userId = useAppSelector((s) => s.auth.userId)
  const { data, isLoading } = useListApplicationsQuery(undefined, { skip: !userId })
  const [updateApplication] = useUpdateApplicationMutation()
  const [deleteApplication] = useDeleteApplicationMutation()
  const [localApps, setLocalApps] = useState<JobApplication[]>([])

  useEffect(() => {
    if (!userId) setLocalApps(getJobApplications())
  }, [userId])

  const serverApps = (data?.items ?? []).filter((a) => a.status !== "saved")
  const count = userId ? serverApps.length : localApps.length

  return (
    <div className="flex min-h-svh flex-col bg-white text-foreground">
      <Navbar />
      <main className="flex-1 py-8">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-primary mb-2">
              <ClipboardList className="h-3.5 w-3.5" />
              Track your applications
            </div>
            <h1 className="text-3xl font-bold tracking-tight">My Applications ({count})</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Jobs you’ve applied to, with their current status.
            </p>
          </div>

          {userId && isLoading ? (
            <p className="py-12 text-center text-sm text-muted-foreground">Loading your applications…</p>
          ) : count === 0 ? (
            <div className="rounded-2xl border border-border bg-white p-6 text-center sm:p-12">
              <Briefcase className="mx-auto h-12 w-12 text-muted-foreground" />
              <h2 className="mt-3 text-lg font-bold">No applications yet</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                When you apply to a job it will show up here.
              </p>
              <Link href="/jobs">
                <Button className="mt-4">Browse Jobs</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {userId
                ? serverApps.map((app) => (
                    <JobListRow
                      key={app.id}
                      jobId={app.job ? app.jobId : undefined}
                      title={app.job?.title ?? "Job listing unavailable"}
                      company={app.job?.company}
                      companyLogo={app.job?.companyLogo}
                      location={app.job?.location}
                      salary={app.job?.salary}
                      detail={[
                        `Applied ${formatDate(app.appliedAt)}`,
                        app.notes && !app.notes.startsWith("http") ? `Resume: ${app.notes}` : null,
                      ]
                        .filter(Boolean)
                        .join(" • ")}
                      badges={[STATUS_LABELS[app.status] ?? app.status]}
                    >
                      <select
                        value={app.status}
                        onChange={(e) =>
                          updateApplication({ applicationId: app.id, status: e.target.value })
                        }
                        aria-label="Application status"
                        className="h-9 rounded-xl border border-border bg-white px-2 text-xs font-medium shadow-xs"
                      >
                        {Object.entries(STATUS_LABELS).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteApplication(app.id)}
                        aria-label="Remove application"
                        className="h-9 w-9 rounded-full text-muted-foreground hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </JobListRow>
                  ))
                : localApps.map((app) => (
                    <JobListRow
                      key={app.jobId}
                      jobId={app.jobId}
                      title={app.jobTitle}
                      company={app.company}
                      detail={`Applied ${app.appliedAt} • Resume: ${app.resumeVersion}`}
                      badges={["Applied"]}
                    >
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setLocalApps(removeJobApplication(app.jobId))}
                        aria-label="Remove application"
                        className="h-9 w-9 rounded-full text-muted-foreground hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </JobListRow>
                  ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
