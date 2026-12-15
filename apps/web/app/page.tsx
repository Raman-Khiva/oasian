import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { Hero } from "@/components/hero"
import { PayButton } from "@/components/pay-button"
import { Button } from "@workspace/ui/components/button"
import {
  Briefcase,
  RefreshCw,
  TrendingUp,
  Layers,
  ArrowRight,
} from "lucide-react"

export default function Page() {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <Hero />

        <section id="features" className="py-14 border-t sm:py-20 border-border bg-surface-secondary/40">
          <div className="container mx-auto px-4 md:px-8">
            <div className="text-center max-w-3xl mx-auto space-y-3 mb-10 sm:mb-16">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3.5 py-1 text-xs font-bold text-primary">
                Next-Gen Career Launchpad
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                Designed to Analyze, Optimize, and Land Offers
              </h2>
              <p className="text-muted-foreground text-base">
                Oasian merges intelligent resume diagnostics, profile synchronization, and precision job matchmaking into one fluid workflow.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  icon: TrendingUp,
                  title: "AI Resume Analyser",
                  body: "Instant ATS score, section-by-section breakdown (strong vs weak points), error audits, and missing metric detection.",
                  href: "/resume",
                  cta: "Try Analyser",
                },
                {
                  icon: Layers,
                  title: "Insights & Score",
                  body: "Upload or paste your resume to get clear scoring across ATS, impact, brevity, and skills — with actionable insights.",
                  href: "/resume",
                  cta: "Run Analysis",
                },
                {
                  icon: RefreshCw,
                  title: "Profile Auto-Sync",
                  body: "Seamless two-way sync keeps your public profile and tailored resume versions updated without duplicate manual editing.",
                  href: "/profile",
                  cta: "View Profile",
                },
                {
                  icon: Briefcase,
                  title: "Smart Job Matches",
                  body: "Top 4 personalized recommendations based on your profile, plus curated full-time and remote tech openings.",
                  href: "/jobs",
                  cta: "Explore Jobs",
                },
              ].map((feature) => {
                const Icon = feature.icon
                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-border bg-surface-secondary/70 p-6 shadow-xs hover:border-primary/40 hover:bg-surface transition-all hover:shadow-md flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/80 text-secondary mb-4">
                        <Icon className="h-6 w-6" />
                      </div>
                      <h3 className="font-bold text-lg text-foreground">{feature.title}</h3>
                      <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                        {feature.body}
                      </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-border">
                      <Link
                        href={feature.href}
                        className="text-xs font-semibold text-text flex items-center gap-1 hover:underline"
                      >
                        {feature.cta} <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="-mx-4 mt-12 flex flex-col items-start justify-between gap-6 rounded-none bg-primary/90 p-6 text-white shadow-xl sm:p-12 md:mx-0 md:flex-row md:items-center md:rounded-3xl">
              <div className="space-y-2 text-left">
                <h3 className="text-2xl sm:text-3xl font-black">
                  Ready to upgrade your resume and get hired?
                </h3>
                <p className="text-white/80 text-sm max-w-xl">
                  Upload your resume in seconds, review your diagnostic score, and explore live tech roles tailored to you. Premium unlock for just ₹99.
                </p>
              </div>
              <div className="flex w-full flex-col gap-3 sm:flex-row md:w-auto md:shrink-0">
                <Link href="/resume">
                  <Button
                    size="lg"
                    className="h-12 w-full bg-card text-primary font-bold hover:bg-accent shadow-md sm:w-auto"
                  >
                    Start Resume Scan
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/jobs">
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-12 w-full border-white/40 bg-transparent text-white hover:bg-white/10 sm:w-auto"
                  >
                    Browse All Jobs
                  </Button>
                </Link>
                <PayButton className="h-12 w-full border-white/40 bg-transparent px-8 font-bold text-white shadow-md hover:bg-white/10 sm:w-auto" />
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
