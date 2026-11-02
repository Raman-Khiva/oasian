import { SignUp } from "@clerk/nextjs"
import Link from "next/link"
import { FileText } from "lucide-react"

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12 relative overflow-hidden">
      {/* Background glow decoration */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-secondary via-background to-background dark:from-primary/15 dark:via-background dark:to-background" />

      {/* Brand Header */}
      <div className="mb-8 text-center">
        <Link href="/" className="inline-flex items-center gap-2.5 group mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-md shadow-primary/20 group-hover:scale-105 transition-transform">
            <FileText className="h-5 w-5" />
          </div>
          <span className="bg-brand-gradient bg-clip-text text-3xl font-black tracking-tight text-transparent">
            oasian
          </span>
        </Link>
        <p className="text-sm text-muted-foreground">
          Create an account to unlock AI resume optimization and job matchmaking.
        </p>
      </div>

      <div className="w-full max-w-md flex justify-center">
        <SignUp
          appearance={{
            elements: {
              card: "shadow-xl border border-border bg-card/95 backdrop-blur-sm rounded-2xl",
              primaryButton: "bg-brand-gradient hover:opacity-95 text-white shadow-md shadow-primary/20",
              headerTitle: "text-foreground font-bold",
              headerSubtitle: "text-muted-foreground",
              formFieldLabel: "text-foreground font-medium",
              formButtonPrimary: "bg-primary hover:bg-primary-hover text-white",
              footerActionLink: "text-primary hover:text-primary-hover font-semibold"
            }
          }}
          routing="path"
          path="/sign-up"
        />
      </div>
    </div>
  )
}
