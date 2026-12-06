import type { ReactNode } from "react"
import Link from "next/link"
import { DollarSign, MapPin } from "lucide-react"

export function JobListRow({
  jobId,
  title,
  company,
  location,
  salary,
  detail,
  badges = [],
  children,
}: {
  jobId: string
  title: string
  company: string
  location?: string | null
  salary?: string | null
  detail?: string
  badges?: string[]
  children?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-white p-5 shadow-xs transition-all hover:border-primary/40 hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-base font-black text-white">
          {company.slice(0, 2).toUpperCase()}
        </div>
        <div className="space-y-1">
          <Link
            href={`/jobs?jobId=${jobId}`}
            className="text-base font-bold transition-colors hover:text-primary"
          >
            {title}
          </Link>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">{company}</span>
            {location && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> {location}
              </span>
            )}
            {salary && salary !== "Not disclosed" && (
              <span className="flex items-center gap-1">
                <DollarSign className="h-3.5 w-3.5" /> {salary}
              </span>
            )}
            {detail && <span>{detail}</span>}
          </div>
          {badges.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {badges.map((badge) => (
                <span
                  key={badge}
                  className="rounded-md bg-surface-secondary px-2 py-0.5 text-[11px] font-medium text-foreground"
                >
                  {badge}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
      {children && <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">{children}</div>}
    </div>
  )
}
