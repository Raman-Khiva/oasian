"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@workspace/ui/components/button"
import { Briefcase, User, Menu, X, FileText, ClipboardList, Bookmark, LogOut } from "lucide-react"
import { Show, useClerk, useUser } from "@clerk/nextjs"
import { useAuthModal } from "@/components/auth-modal"
import { PayButton } from "@/components/pay-button"

function UserMenu() {
  const { user } = useUser()
  const clerk = useClerk()
  const router = useRouter()
  const [open, setOpen] = useState(false)

  if (!user) return null

  const initials =
    `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}` ||
    (user.primaryEmailAddress?.emailAddress.slice(0, 2).toUpperCase() ?? "U")

  const menuLinks = [
    { name: "My Applications", href: "/applications", icon: ClipboardList },
    { name: "Saved Jobs", href: "/saved-jobs", icon: Bookmark },
    { name: "Profile", href: "/profile", icon: User },
  ]

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Account menu"
        aria-expanded={open}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-sm font-bold text-black shadow-sm ring-2 ring-primary/20 transition-all hover:ring-primary/50"
      >
        {initials.toUpperCase()}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute top-full right-0 z-50 mt-2 w-56 animate-in rounded-2xl border border-border bg-white p-2 shadow-xl fade-in slide-in-from-top-1 duration-200">
            <div className="mb-1 border-b border-border px-3 py-2">
              <p className="truncate text-sm font-semibold text-foreground">{user.fullName || "Oasian user"}</p>
              <p className="truncate text-xs text-muted-foreground">
                {user.primaryEmailAddress?.emailAddress}
              </p>
            </div>
            {menuLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
              >
                <link.icon className="h-4 w-4 text-primary" />
                {link.name}
              </Link>
            ))}
            <button
              type="button"
              onClick={async () => {
                setOpen(false)
                await clerk.signOut()
                router.push("/")
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 transition-colors hover:bg-accent"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export function Navbar() {
  const pathname = usePathname()
  const { openAuth } = useAuthModal()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navLinks = [
    {
      name: "Resume Analyser",
      href: "/resume",
      icon: FileText,
    },
    {
      name: "Find Jobs",
      href: "/jobs",
      icon: Briefcase,
    },
    {
      name: "Applications",
      href: "/applications",
      icon: ClipboardList,
    },
    {
      name: "Saved Jobs",
      href: "/saved-jobs",
      icon: Bookmark,
    },
    {
      name: "Profile",
      href: "/profile",
      icon: User,
    },
  ]

  return (
    <header className="sticky top-0 z-50 flex w-full flex-col border-b border-border bg-white backdrop-blur supports-[backdrop-filter]:bg-black">
      <div className="container mx-auto flex h-16 w-full items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 group">
             <div className="h-9 w-9">
              <img src="logo-oasian.png" alt="logo"/>
            </div>
            <span className="text-2xl font-black tracking-tight text-white">
              Oasian
            </span>
          </Link>

          <nav className="hidden items-center gap-1 text-sm font-medium lg:flex ml-4">
            {navLinks.map((link) => {
              const isActive = pathname === link.href
              const Icon = link.icon
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`relative flex items-center gap-2 rounded-lg px-3.5 py-2 transition-all ${
                    isActive
                      ? "bg-white text-black font-semibold"
                      : "text-white hover:bg-accent hover:text-foreground"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${isActive ? "text-black" : "text-white"}`}
                  />
                  <span>{link.name}</span>
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <PayButton
            compact
            className="h-9 gap-1.5 bg-white px-3.5 text-xs font-semibold text-black shadow-sm hover:bg-white/90"
          />
          <Link href="/resume">
            <Button className="gap-2 bg-white text-black shadow-md shadow-primary/20 hover:opacity-95">
              <FileText className="h-4 w-4" />
              Analyze Resume
            </Button>
          </Link>

          <Show when="signed-out">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => openAuth("sign-in")}
              className="font-semibold text-white hover:bg-white/10 hover:text-white"
            >
              Sign In
            </Button>
            <Button
              size="sm"
              onClick={() => openAuth("sign-up")}
              className="bg-white text-black hover:bg-white/90 shadow-sm font-semibold"
            >
              Sign Up
            </Button>
          </Show>

          <Show when="signed-in">
            <div className="flex items-center gap-3 pl-1">
              <UserMenu />
            </div>
          </Show>
        </div>

        <div className="flex lg:hidden items-center gap-2">
          <Show when="signed-in">
            <UserMenu />
          </Show>
          <Link href="/resume">
            <Button
              size="sm"
              className="bg-primary text-primary-foreground hover:bg-primary/85 h-8 px-3 text-xs"
            >
              Analyze
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
            className="h-9 w-9 text-white hover:bg-white/10 hover:text-white"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-b border-border bg-background px-4 py-4 lg:hidden animate-in slide-in-from-top-2 duration-200">
          <nav className="flex flex-col gap-2">
            {navLinks.map((link) => {
              const isActive = pathname === link.href
              const Icon = link.icon
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? "bg-secondary text-primary font-semibold"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-primary" />
                    <span>{link.name}</span>
                  </div>
                </Link>
              )
            })}
          </nav>

          <div className="mt-4 pt-4 border-t border-border flex flex-col gap-2">
            <PayButton
              compact
              className="w-full justify-center bg-primary text-primary-foreground hover:bg-primary/85"
            />
            <Show when="signed-out">
              <Button
                variant="outline"
                className="w-full justify-center"
                onClick={() => {
                  setMobileMenuOpen(false)
                  openAuth("sign-in")
                }}
              >
                Sign In
              </Button>
              <Button
                className="w-full justify-center bg-primary text-primary-foreground hover:bg-primary/85"
                onClick={() => {
                  setMobileMenuOpen(false)
                  openAuth("sign-up")
                }}
              >
                Sign Up Free
              </Button>
            </Show>
          </div>
        </div>
      )}
    </header>
  )
}
