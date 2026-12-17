"use client"

import { useState } from "react"

import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import {
  AuthSwitch,
  CheckboxRow,
  PasswordField,
  SocialButtons,
  toObject,
} from "@/components/auth/auth-parts"

import { cardClass } from "@/components/auth/auth-parts"

import { getSafeRedirect, withRedirect } from "@/lib/auth-redirect"
import { signIn } from "@/lib/auth-client"

export function SignInForm({ redirectTo }: { redirectTo?: string }) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  // Where to go after a successful sign in (e.g. the job the user applied to).
  const destination = getSafeRedirect(redirectTo)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    const data = toObject(new FormData(event.currentTarget))

    setPending(true)
    const { error: authError } = await signIn.email({
      email: String(data.email),
      password: String(data.password),
      rememberMe: Boolean(data.remember),
    })
    setPending(false)

    if (authError) {
      setError(authError.message ?? "Sign in failed. Try again.")
      console.error("[signin] failed:", authError)
      return
    }

    router.push(destination)
    router.refresh()
  }

  return (
    <div className={cardClass}>
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="font-heading text-3xl font-bold text-white">
          Welcome back
        </h1>
        <p className="text-sm text-white/70">
          Sign in to your HireLoop account to continue your job search.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate={false}>
        <div className="flex flex-col gap-2">
          <Label htmlFor="email" className="text-sm text-white/90">
            Email
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="name@company.com"
            className="h-11 rounded-xl border-white/15 bg-[#0f0f11] px-4 text-white focus-visible:border-[#5C53FE] focus-visible:ring-[#5C53FE]/40"
          />
        </div>

        <PasswordField label="Password" name="password" showForgot />

        <CheckboxRow name="remember">Keep me signed in on this device</CheckboxRow>

        <Button
          type="submit"
          disabled={pending}
          className="h-12 w-full rounded-xl border border-[rgba(9,10,21,0.1)] bg-[#5C53FE] text-base font-semibold text-[#fafafa] shadow-[inset_0px_3px_10px_0px_rgba(255,255,255,0.2)] hover:bg-[#4941E6] disabled:opacity-60"
        >
          {pending ? "Signing in…" : "Sign In"}
        </Button>

        <SocialButtons />
      </form>

      {error && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
          {error}
        </p>
      )}

      <AuthSwitch
        prompt="Don't have an account?"
        href={withRedirect("/sign-up", destination)}
        action="Create one"
      />
    </div>
  )
}
