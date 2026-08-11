import Link from "next/link"
import { BarChart3 } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function PublicHeader({ variant = "default" }: { variant?: "default" | "landing" }) {
  const isLanding = variant === "landing"

  return (
    <header className={cn("border-b", isLanding ? "border-primary/20 bg-primary-foreground" : "border-border bg-background")}>
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 sm:px-6">
        {/* LINK 1: Logo */}
        <Link href="/" className="flex items-center gap-2 text-base font-bold tracking-tight">
          <span className="grid size-5 place-items-center rounded-[4px] bg-primary text-primary-foreground">
            <BarChart3 className="size-3.5" strokeWidth={2.5} />
          </span>
          <span>Mob<span className="text-primary">Search</span></span>
        </Link>

        {/*  LINK 2: Navigation Links  */}
        <nav className="hidden items-center gap-7 text-xs font-semibold text-muted-foreground sm:flex">
          <Link href="/#features" className="transition-colors hover:text-foreground">Features</Link>
          <Link href="/#pricing" className="transition-colors hover:text-foreground">Plans &amp; Pricing</Link>
        </nav>

        {/* LINK 3: Sign in / Sign up buttons  */}
        <div className="flex items-center gap-3">
          <Link href="/auth/sign-in" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "px-1.5 text-[10px]")}>Sign in</Link>
          <Link href="/auth/sign-up" className={cn(buttonVariants({ size: "sm" }), "h-8 px-4 text-[10px]")}>Get started</Link>
        </div>
      </div>
    </header>
  )
}
