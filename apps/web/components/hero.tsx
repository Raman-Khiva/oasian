import Link from "next/link"
import Image from "next/image"
import { Button } from "@workspace/ui/components/button"
import { ArrowRight } from "lucide-react"

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-background pt-16 pb-14 md:pt-16 lg:pt-14">
      {/* Soft cream glow + maroon corner washes (matches brand art) */}
      <div className="pointer-events-none absolute -left-24 -top-28 h-72 w-72 rounded-full bg-brand-accent/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />

      <div className="container mx-auto px-4 md:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-8">
          <div className="flex flex-col justify-center space-y-8 text-center lg:text-left">
            <div className="space-y-4">
              <div className="inline-flex items-center rounded-full border border-border bg-surface px-3 py-1 text-sm font-medium text-foreground shadow-xs">
                <span className="relative mr-3 flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-accent opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                </span>
                <span>The Ultimate Platform for Students & Pros</span>
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl xl:text-6xl/none">
                Skill Up & Get Hired with{" "}
                <span className="text-brand-gradient relative inline-block">
                  Oasian
                  <span className="absolute -bottom-1 left-0 h-1 w-full rounded-full bg-brand-gradient opacity-70" />
                </span>
              </h1>
              <p className="mx-auto max-w-[600px] text-lg text-muted-foreground sm:text-xl lg:mx-0">
                Oasian is your all-in-one platform to upgrade your skills,
                participate in hackathons, and land your dream job or
                internship. Like Internshala and Unstop, but built for the
                future.
              </p>
            </div>

            <div className="flex flex-col justify-center gap-3 min-[400px]:flex-row lg:justify-start">
              <Link href="/resume">
                <Button
                  size="lg"
                  className="group h-12 w-full min-[400px]:w-auto bg-brand-gradient px-8 text-white shadow-lg shadow-primary/25 hover:opacity-95"
                >
                  Analyze Resume Free
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link href="/jobs">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 w-full min-[400px]:w-auto border-border bg-surface px-8 text-foreground hover:bg-secondary"
                >
                  Explore 20+ Jobs
                </Button>
              </Link>
            </div>

            <div className="mx-auto flex w-fit items-center justify-center gap-4 border-t border-border pt-4 text-sm text-muted-foreground lg:mx-0 lg:justify-start">
              <div className="flex -space-x-2">
                {[
                  "from-[#8D192D] to-[#6C061E]",
                  "from-[#B69B98] to-[#8D192D]",
                  "from-[#6C061E] to-[#4A0213]",
                  "from-[#EEDACF] to-[#B69B98]",
                ].map((grad, i) => (
                  <div
                    key={i}
                    className="inline-block h-8 w-8 overflow-hidden rounded-full ring-2 ring-background"
                  >
                    <div className={`h-full w-full bg-gradient-to-br ${grad}`} />
                  </div>
                ))}
              </div>
              <p>
                Join{" "}
                <span className="font-semibold text-foreground">10,000+</span>{" "}
                students waiting
              </p>
            </div>
          </div>

          <div className="relative mx-auto flex w-full max-w-[500px] items-center justify-center lg:max-w-none lg:justify-end">
            <div className="absolute top-1/2 left-1/2 -z-10 h-[120%] w-[120%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-accent/10 blur-3xl" />

            <div className="relative aspect-square w-full max-w-[600px]">
              <Image
                src="/hero-illustration.svg"
                alt="Student jumping with graduation cap and briefcase"
                fill
                priority
                className="animate-in object-contain drop-shadow-2xl duration-1000 fade-in zoom-in"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
          </div>
        </div>

        <div className="mt-16 flex animate-in justify-center text-center delay-300 duration-1000 fade-in slide-in-from-bottom-4">
          <div className="max-w-2xl border-t border-border pt-2">
            <p className="text-lg text-muted-foreground italic">
              &quot;First impression is the last impression.&quot;
            </p>
            <p className="mt-2 text-end font-semibold text-foreground/70">
              - Naman Jain,{" "}
              <span className="font-normal text-muted-foreground">Founder</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
