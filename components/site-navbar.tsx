"use client"

import Image from "next/image"
import Link from "next/link"

import { useRouter } from "next/navigation"
import { useCallback, useState } from "react"
import { MenuIcon } from "lucide-react"
import logoPng from "@/app/images/logo.png"
import { authClient, signOut, useSession } from "@/lib/auth-client"
import { getUserImageUrl } from "@/lib/user-image"
import { UserAvatar } from "@/components/user-avatar"
import { Button } from "@/components/ui/button"

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

import { cn } from "cn"


/* Inset glow from the Figma style (Buttons frames) */
const insetGlow = "shadow-[inset_0px_3px_10px_0px_rgba(255,255,255,0.2)]"

function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Hireloop home"
      className={cn("relative block h-11 w-38 shrink-0", className)}
    >
      <Image
        src={logoPng}
        alt=""
        fill
        sizes="152px"
        className="object-contain object-left"
        priority
      />
    </Link>
  )
}

function NavLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="text-base tracking-[-0.2px] text-white/90 transition-colors hover:text-white"
    >
      {label}
    </Link>
  )
}

function Divider() {
  return (
    <span aria-hidden="true" className="hidden h-6 w-px bg-white/40 lg:block" />
  )
}

/** Signs the user out and returns to the landing page. */
function useSignOut() {
  const router = useRouter()
  return useCallback(async () => {
    // Same client instance as useSession() — its session atom notifies the
    // navbar, which flips to the signed-out state immediately.
    await signOut()
    // Session is now cleared — this returns { data: null }
    const { data: session } = await authClient.getSession()
    console.log("[auth] session after sign-out:", session)
    router.push("/") // navigates home when we're on another page
    router.refresh() // re-fetches server components for the cleared cookie
  }, [router])
}

function WelcomeText({ name }: { name: string }) {
  return (
    <span className="text-base tracking-[-0.2px] text-[#EDEDEF]">
      Welcome, {name}
    </span>
  )
}

function SignOutButton({ className }: { className?: string }) {
  const signOut = useSignOut()
  return (
    <Button
      type="button"
      onClick={signOut}
      variant="ghost"
      className={cn(
        "h-[52px] rounded-xl text-lg font-semibold text-[#5C53FE] hover:bg-white/5 hover:text-[#7d76ff]",
        className
      )}
    >
      Sign Out
    </Button>
  )
}

function DesktopNav() {
  // Reactive session — updates on sign-in/out, refetches on focus.
  const { data: session, isPending } = useSession()

  const navLinks = [
    { href: "/browse-jobs", label: "Browse Jobs" },
    { href: "/company", label: "Company" },
    { href: "/pricing", label: "Pricing" },
    { href: `/dashboard/${session?.user?.role || 'seeker'}`, label: "Dashboard" },        // roll based dashboard page loading
  ] as const

  return (
    <>
      <nav aria-label="Main" className="hidden items-center gap-10 md:flex">
        {navLinks.map((link) => (
          <NavLink key={link.href} {...link} />
        ))}
      </nav>

      {/* Placeholder while the session resolves, avoids a layout flash */}
      {isPending && (
        <div aria-hidden="true" className="hidden h-[52px] w-60 md:block" />
      )}

      {!isPending && session?.user ? (
        <div className="hidden items-center gap-4 md:flex">
          <Divider />
          <UserAvatar
            src={getUserImageUrl(session.user)}
            name={session.user.name}
          />
          <WelcomeText name={session.user.name} />
          <SignOutButton className="px-5" />
        </div>
      ) : (
        !isPending && (
          <div className="hidden items-center gap-4 md:flex">
            <Divider />

            <Button
              render={<Link href="/sign-in" />}
              nativeButton={false}
              variant="ghost"
              className={cn(
                "h-[52px] rounded-xl px-6 text-lg font-semibold text-[#5C53FE] hover:bg-white/5 hover:text-[#7d76ff]"
              )}
            >
              Sign In
            </Button>

            <Button
              render={<Link href="/sign-up" />}
              nativeButton={false}
              className={cn(
                "h-[52px] rounded-xl border border-[rgba(9,10,21,0.1)] bg-[#5C53FE] px-6 text-lg font-medium text-white hover:bg-[#4941e6]",
                insetGlow
              )}
            >
              Get Started
            </Button>
          </div>
        )
      )}
    </>
  )
}

function MobileNav() {
  const { data: session } = useSession()
  const signOut = useSignOut()
  // Controlled so the sign-out handler can close the sheet itself —
  // a custom onClick on SheetClose overrides Base UI's internal close.
  const [open, setOpen] = useState(false)

  const navLinks = [
    { href: "/browse-jobs", label: "Browse Jobs" },
    { href: "/company", label: "Company" },
    { href: "/pricing", label: "Pricing" },
    { href: `/dashboard/${session?.user?.role || 'seeker'}`, label: "Dashboard" },        // roll based dashboard page loading
  ] as const


  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            aria-label="Open menu"
            className="size-10 rounded-lg text-white hover:bg-white/10 hover:text-white md:hidden"
          />
        }
      >
        <MenuIcon />
      </SheetTrigger>

      <SheetContent
        side="right"
        showCloseButton
        className="w-80 gap-0 border-white/10 bg-[#222222] sm:max-w-80"
      >
        <SheetHeader className="border-b border-white/10 p-4">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <Logo />
        </SheetHeader>

        <nav aria-label="Mobile" className="flex flex-col gap-1 p-4">
          {navLinks.map((link) => (
            <SheetClose
              key={link.href}
              nativeButton={false}
              render={
                <Link
                  href={link.href}
                  className="rounded-lg px-3 py-3 text-base tracking-[-0.2px] text-white/90 transition-colors hover:bg-white/5 hover:text-white"
                />
              }
            >
              {link.label}
            </SheetClose>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-3 border-t border-white/10 p-4">
          {session?.user ? (
            <>
              <div className="flex items-center gap-3">
                <UserAvatar
                  src={getUserImageUrl(session.user)}
                  name={session.user.name}
                />
                <WelcomeText name={session.user.name} />
              </div>
              <Button
                type="button"
                onClick={() => {
                  setOpen(false)
                  signOut()
                }}
                variant="ghost"
                className={cn(
                  "h-[52px] w-full rounded-xl text-lg font-semibold text-[#5C53FE] hover:bg-white/5 hover:text-[#7d76ff]"
                )}
              >
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <SheetClose
                nativeButton={false}
                render={
                  <Button
                    render={<Link href="/sign-in" />}
                    nativeButton={false}
                    variant="ghost"
                    className={cn(
                      "h-[52px] w-full rounded-xl text-lg font-semibold text-[#5C53FE] hover:bg-white/5 hover:text-[#7d76ff]"
                    )}
                  />
                }
              >
                Sign In
              </SheetClose>
              <SheetClose
                nativeButton={false}
                render={
                  <Button
                    render={<Link href="/sign-up" />}
                    nativeButton={false}
                    className={cn(
                      "h-[52px] w-full rounded-xl border border-[rgba(9,10,21,0.1)] bg-[#5C53FE] text-lg font-medium text-white hover:bg-[#4941e6]",
                      insetGlow
                    )}
                  />
                }
              >
                Get Started
              </SheetClose>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

export function SiteNavbar({ className }: { className?: string }) {
  return (
    <header className={cn("sticky top-0 z-50 p-2 md:p-3", className)}>
      <div className="mx-auto flex h-[58px] w-full max-w-7xl items-center justify-between rounded-2xl bg-[#222222] py-2 pr-2 pl-4 md:h-[74px] md:pl-8">
        <Logo className="h-9 w-31 md:h-11 md:w-38" />
        <div className="flex items-center gap-6 md:gap-8">
          <DesktopNav />
          <MobileNav />
        </div>
      </div>
    </header>
  )
}

export { Logo as SiteLogo }
