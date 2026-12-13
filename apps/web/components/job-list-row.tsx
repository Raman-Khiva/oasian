import type { ReactNode } from "react"
import Link from "next/link"
import { DollarSign, MapPin } from "lucide-react"

export function JobListRow({
  jobId,
  title,
  company,
  companyLogo,
  location,
  salary,
  detail,
  badges = [],
  children,
}: {
  /** When the listing still exists, the row links to its details */
  jobId?: string
  title: string
  company?: string
  companyLogo?: string | null
  location?: string | null
  salary?: string | null
  detail?: string
  badges?: string[]
  children?: ReactNode
}) {
  const showLogo = Boolean(companyLogo?.startsWith("http"))
  const titleClass = "text-base font-bold text-foreground"

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-white p-5 shadow-xs transition-all hover:border-primary/40 hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl text-base font-black text-white">
          {showLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={companyLogo!}
              alt={company ? `${company} logo` : "Company logo"}
              className="h-full w-full object-contain"
            />
          ) : (
            company?.slice(0, 2).toUpperCase() || "·"
          )}
        </div>
        <div className="space-y-1">
          {jobId ? (
            <Link
              href={`/jobs?jobId=${jobId}`}
              className={`${titleClass} transition-colors hover:text-primary`}
            >
              {title}
            </Link>
          ) : (
            <p className={titleClass}>{title}</p>
          )}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {company && (
              <span className="font-semibold text-foreground">{company}</span>
            )}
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
      {children && (
        <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
          {children}
        </div>
      )}
    </div>
  )
}
