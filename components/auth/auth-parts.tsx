"use client"

import Link from "next/link"

import { EyeIcon, EyeOffIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { cn } from "cn"

/* Shared auth styling ------------------------------------------------------- */

export function PasswordField({
  label,
  name,
  showForgot,
}: {
  label: string
  name: string
  showForgot?: boolean
}) {
  const [show, setShow] = useState(false)
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <Label htmlFor={name} className="text-sm text-white/90">
          {label}
        </Label>
        {showForgot && (
          <Link
            href="/reset-password"
            className="text-sm text-[#8F88FF] hover:text-[#a49eff]"
          >
            Forgot password?
          </Link>
        )}
      </div>
      <div className="relative">
        <Input
          id={name}
          name={name}
          type={show ? "text" : "password"}
          required
          autoComplete={showForgot ? "current-password" : "new-password"}
          placeholder="Your password"
          className="h-11 rounded-xl border-white/15 bg-[#0f0f11] pr-10 pl-4 text-white focus-visible:border-[#5C53FE] focus-visible:ring-[#5C53FE]/40"
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute top-1/2 right-3 -translate-y-1/2 text-white/50 transition-colors hover:text-white/80"
        >
          {show ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
        </button>
      </div>
    </div>
  )
}

export function CheckboxRow({
  name,
  align = "start",
  className,
  children,
}: {
  name: string
  align?: "start" | "center"
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "flex gap-2.5",
        align === "center" ? "items-center" : "items-start"
      )}
    >
      <Checkbox
        id={name}
        name={name}
        className={cn(
          "border-white/25 bg-transparent data-checked:border-[#5C53FE] data-checked:bg-[#5C53FE]",
          align === "center" ? "" : "mt-0.5"
        )}
      />
      <label
        htmlFor={name}
        className={cn(
          "text-sm leading-5 font-normal text-white/60",
          className
        )}
      >
        {children}
      </label>
    </div>
  )
}

export function SocialButtons() {
  return (
    <>
      <div className="flex items-center gap-4">
        <div aria-hidden="true" className="h-px flex-1 bg-white/15" />
        <div className="shrink-0 text-xs text-white/50">or continue with</div>
        <div aria-hidden="true" className="h-px flex-1 bg-white/15" />
      </div>

      <Button
        type="button"
        variant="outline"
        className="h-11 w-full rounded-xl border-white/15 bg-transparent text-sm text-white hover:border-white/25 hover:bg-white/5"
      >

        <svg
          className="size-5"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fill="#EA4335"
            d="M12 5.3c1.62 0 3.06.56 4.21 1.64l3.12-3.12C17.45 2.02 14.97 1 12 1 7.59 1 3.8 3.47 1.96 7.07l3.66 2.84C6.5 7.19 9 5.3 12 5.3Z"
          />
          <path
            fill="#4285F4"
            d="M23.5 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.45c-.28 1.48-1.12 2.73-2.39 3.57l3.72 2.88c2.17-2 3.72-4.96 3.72-8.69Z"
          />
          <path
            fill="#FBBC05"
            d="M5.62 14.09A7.07 7.07 0 0 1 5.24 12c0-.73.13-1.43.37-2.09L1.96 7.07A11 11 0 0 0 1 12c0 1.78.43 3.45 1.19 4.93l3.43-2.84Z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.72-2.88c-1.02.69-2.33 1.1-3.56 1.1-3 0-5.5-1.89-6.38-4.47l-3.43 2.84C3.8 20.53 7.59 23 12 23Z"
          />
        </svg>

        Continue with Google
      </Button>

    </>
  )
}

export function AuthSwitch({
  prompt,
  href,
  action,
}: {
  prompt: string
  href: string
  action: string
}) {
  return (
    <p className="text-center text-sm text-white/60">
      {prompt}{" "}
      <Link
        href={href}
        className="font-semibold text-[#8F88FF] transition-colors hover:text-[#a49eff]"
      >
        {action}
      </Link>
    </p>
  )
}

/** Collects raw FormData into a plain object. */
export function toObject(formData: FormData): Record<string, unknown> {
  return Object.fromEntries(formData.entries())
}

export const cardClass = cn(
  "w-full max-w-md rounded-3xl border border-white/10 bg-[#141416] p-8 shadow-2xl shadow-black/40"
)
