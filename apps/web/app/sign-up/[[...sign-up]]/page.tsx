import Link from "next/link"
import { FileText } from "lucide-react"
import { AuthForm } from "@/components/auth-modal"

export default function SignUpPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 py-12">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-secondary via-background to-background dark:from-primary/15 dark:via-background dark:to-background" />
      <Link href="/" className="group mb-8 inline-flex items-center gap-2.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-md shadow-primary/20 transition-transform group-hover:scale-105">
          <FileText className="h-5 w-5" />
        </div>
        <span className="text-3xl font-black tracking-tight">oasian</span>
      </Link>
      <AuthForm initialMode="sign-up" />
    </div>
  )
}
