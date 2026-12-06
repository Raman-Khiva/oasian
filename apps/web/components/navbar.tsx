"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@workspace/ui/components/button"
import { Briefcase, User, Menu, X, FileText, ClipboardList, Bookmark } from "lucide-react"
import { SignInButton, SignUpButton, UserButton, Show } from "@clerk/nextjs"

export function Navbar() {
  const pathname = usePathname()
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
                      : "text-white hover:bg-secondary hover:text-foreground"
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
          <Link href="/resume">
            <Button className="gap-2 bg-white text-black shadow-md shadow-primary/20 hover:opacity-95">
              <FileText className="h-4 w-4" />
              Analyze Resume
            </Button>
          </Link>

          <Show when="signed-out">
            <SignInButton mode="modal">
              <Button
                variant="ghost"
                size="sm"
                className="font-semibold text-white -foreground hover:text-foreground"
              >
                Sign In
              </Button>
            </SignInButton>
            <SignUpButton mode="modal">
              <Button
                size="sm"
                className="bg-white text-black hover:bg-primary-hover shadow-sm font-semibold"
              >
                Sign Up
              </Button>
            </SignUpButton>
          </Show>

          <Show when="signed-in">
            <div className="flex items-center gap-3 pl-1">
              <UserButton
                userProfileMode="modal"
                appearance={{
                  elements: {
                    avatarBox:
                      "h-9 w-9 ring-2 ring-primary/20 hover:ring-primary/50 transition-all",
                  },
                }}
              />
            </div>
          </Show>
        </div>

        <div className="flex lg:hidden items-center gap-2">
          <Show when="signed-in">
            <UserButton userProfileMode="modal" />
          </Show>
          <Link href="/resume">
            <Button
              size="sm"
              className="bg-primary text-primary-foreground hover:bg-primary-hover h-8 px-3 text-xs"
            >
              Analyze
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
            className="h-9 w-9"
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
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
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
            <Show when="signed-out">
              <SignInButton mode="modal">
                <Button variant="outline" className="w-full justify-center">
                  Sign In
                </Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button className="w-full justify-center bg-primary text-primary-foreground hover:bg-primary-hover">
                  Sign Up Free
                </Button>
              </SignUpButton>
            </Show>
          </div>
        </div>
      )}
    </header>
  )
}
