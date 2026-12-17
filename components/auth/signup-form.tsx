"use client"

import Link from "next/link"

import { useRouter } from "next/navigation"

import React, { useEffect, useRef, useState } from "react"

import { BriefcaseBusinessIcon, UserSearchIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import { UserAvatar } from "@/components/user-avatar"

import {
  AuthSwitch,
  CheckboxRow,
  PasswordField,
  SocialButtons,
  cardClass,
  toObject,
} from "@/components/auth/auth-parts"

import { signUp } from "@/lib/auth-client"
import { setInitialRole } from "@/lib/actions/signup"
import { getSafeRedirect, withRedirect } from "@/lib/auth-redirect"
import { cn } from "cn"

/* Roles anyone may choose at sign-up. Admin accounts are promoted by an
   existing admin from the Users Management page. */
const ROLES = [
  { value: "seeker", label: "Job Seeker", icon: UserSearchIcon },
  { value: "recruiter", label: "Recruiter", icon: BriefcaseBusinessIcon },
] as const

type Role = (typeof ROLES)[number]["value"]

export function SignUpForm({ redirectTo }: { redirectTo?: string }) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  /* Profile image: preview locally right away, then upload to imgbb. */
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const previewUrl = useRef<string | null>(null)
  /* Increments on every file pick, so a slow upload cannot overwrite a newer one. */
  const uploadId = useRef(0)

  useEffect(
    () => () => {
      // Release the object URL when the form unmounts.
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current)
    },
    []
  )

  async function startUpload(file: File) {
    // Any upload already running becomes stale.
    uploadId.current += 1
    const currentUpload = uploadId.current

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY

    if (!apiKey) {
      setImageError("Image upload is not configured (missing IMGBB API key).")
      return
    }

    setImageUrl(null)
    setImageError(null)
    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append("image", file)

      const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
        method: "POST",
        body: formData,         // FormData: imgbb expects multipart, so do NOT stringify the body.
      })

      const result = await res.json().catch(() => null)

      // The user picked another file while this one was uploading.
      if (currentUpload !== uploadId.current) return

      const uploadedUrl: string | undefined = result?.data?.url

      if (!res.ok || !result?.success || !uploadedUrl) {
        throw new Error(
          result?.error?.message ?? `Image upload failed (${res.status}).`
        )
      }

      setImageUrl(uploadedUrl)
      // Show the hosted image instead of the local blob.
      setImagePreview(uploadedUrl)

      if (previewUrl.current) {
        URL.revokeObjectURL(previewUrl.current)
        previewUrl.current = null
      }
    } catch (uploadError) {
      if (currentUpload !== uploadId.current) return

      setImageError(
        uploadError instanceof Error
          ? uploadError.message
          : "Image upload failed. Please try again."
      )
    } finally {
      if (currentUpload === uploadId.current) setIsUploading(false)
    }
  }

  async function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null

    // Cancel a running upload and drop the old preview.
    uploadId.current += 1

    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current)

    const nextPreview = file ? URL.createObjectURL(file) : null
    previewUrl.current = nextPreview

    setImageFile(file)
    setImagePreview(nextPreview)
    setImageUrl(null)
    setImageError(null)

    if (!file) {
      setIsUploading(false)
      return
    }

    if (!file.type.startsWith("image/")) {
      setImageError("Please choose an image file (PNG, JPG, WebP…).")
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError("The image must be 5 MB or smaller.")
      return
    }

    await startUpload(file)
  }

  // Where to go after a successful sign up (e.g. the job the user applied to).
  const destination = getSafeRedirect(redirectTo)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (isUploading) {
      setError("Please wait for the profile image to finish uploading.")
      return
    }

    const data = toObject(new FormData(event.currentTarget))
    const selectedRole = (String(data.role) || "seeker") as Role

    setPending(true)

    // The admin plugin owns `role`, so it must not be sent here: Better Auth
    // rejects it with FIELD_NOT_ALLOWED. The account is created as a seeker,
    // then the chosen role is applied server-side below.
    const { error: authError } = await signUp.email({
      name: String(data.name),
      email: String(data.email),
      password: String(data.password),
      // Custom user field declared in lib/auth.ts (profile picture URL).
      ...(imageUrl ? { imageUrl } : {}),
    })

    if (authError) {
      setPending(false)
      setError(authError.message ?? "Sign up failed. Try again.")
      console.error("[signup] failed:", authError)
      return
    }

    try {
      await setInitialRole(selectedRole)
    } catch (roleError) {
      // The account exists, so don't block the user — but be honest about it.
      console.error("[signup] role update failed:", roleError)
      toast.add({
        title: "Role not applied",
        description:
          "Your account was created as a Job Seeker. An admin can change your role.",
        type: "error",
      })
    }

    setPending(false)
    router.push(destination)
    router.refresh()
  }

  return (
    <div className={cardClass}>
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="font-heading text-3xl font-bold text-white">
          Create your account
        </h1>
        <p className="text-sm text-white/70">
          In minutes, you are connected with 12,000+ companies hiring right now.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">

        {/* user role */}
        <div className="flex flex-col gap-2">
          <Label className="text-sm text-white/90">Joining HireLoop as</Label>
          <div
            role="radiogroup"
            aria-label="Account type"
            className="grid grid-cols-2 gap-2"
          >
            {ROLES.map((role) => (
              <label key={role.value} className="cursor-pointer">
                <input
                  type="radio"
                  name="role"
                  value={role.value}
                  defaultChecked={role.value === "seeker"}
                  className="peer sr-only"
                />
                <span className="flex w-full flex-col items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f0f11] px-2 py-3 text-center text-xs font-medium leading-4 text-white/60 transition-colors peer-checked:border-[#5C53FE] peer-checked:bg-[#5C53FE]/15 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-[#5C53FE]/40 hover:border-white/25">
                  <role.icon className="size-5" aria-hidden="true" />
                  {role.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* profile image — uploaded to imgbb as soon as it is chosen */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="avatar">Profile image</Label>
          <div className="flex items-center gap-3">
            <UserAvatar
              src={imagePreview}
              name={undefined}
              className="size-12"
            />
            <div className="flex min-w-0 flex-col gap-1.5">
              <label
                htmlFor="avatar"
                className="inline-flex h-9 w-fit cursor-pointer items-center rounded-lg border border-white/15 bg-[#0f0f11] px-3 text-xs font-medium text-white/80 transition-colors hover:border-white/25 hover:text-white"
              >
                {imageFile ? "Change image" : "Choose image"}
              </label>
              <input
                id="avatar"
                name="image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="sr-only"
              />
              <p
                className={cn(
                  "truncate text-xs leading-4",
                  imageError ? "text-red-300" : "text-white/50"
                )}
                aria-live="polite"
              >
                {imageError
                  ? imageError
                  : isUploading
                    ? "Uploading image…"
                    : imageUrl
                      ? "Image uploaded."
                      : imageFile
                        ? imageFile.name
                        : "PNG or JPG, up to 5 MB."}
              </p>

              {imageError && imageFile && !isUploading && (
                <button
                  type="button"
                  onClick={() => void startUpload(imageFile)}
                  className="w-fit text-xs font-medium text-[#8F88FF] underline-offset-4 hover:underline"
                >
                  Try again
                </button>
              )}
            </div>
          </div>
        </div>

        {/* user info */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="name" className="text-sm text-white/90">
            Full name
          </Label>
          <Input
            id="name"
            name="name"
            type="text"
            required
            autoComplete="name"
            placeholder="Alex Johnson"
            className="h-11 rounded-xl border-white/15 bg-[#0f0f11] px-4 text-white focus-visible:border-[#5C53FE] focus-visible:ring-[#5C53FE]/40"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="signup-email" className="text-sm text-white/90">
            Email
          </Label>
          <Input
            id="signup-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="name@company.com"
            className="h-11 rounded-xl border-white/15 bg-[#0f0f11] px-4 text-white focus-visible:border-[#5C53FE] focus-visible:ring-[#5C53FE]/40"
          />
        </div>

        <PasswordField label="Password" name="password" />

        <CheckboxRow name="terms" className="whitespace-nowrap">
          I agree to HireLoop&apos;s{" "}
          <Link
            href="/terms"
            className="text-[#8F88FF] transition-colors hover:text-[#a49eff]"
          >
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            className="text-[#8F88FF] transition-colors hover:text-[#a49eff]"
          >
            Privacy Policy
          </Link>
        </CheckboxRow>

        <Button
          type="submit"
          disabled={pending || isUploading}
          className="h-12 w-full rounded-xl border border-[rgba(9,10,21,0.1)] bg-[#5C53FE] text-base font-semibold text-[#fafafa] shadow-[inset_0px_3px_10px_0px_rgba(255,255,255,0.2)] hover:bg-[#4941E6] disabled:opacity-60"
        >
          {pending
            ? "Creating account…"
            : isUploading
              ? "Uploading image…"
              : "Create account"}
        </Button>

        <SocialButtons />
      </form>

      {error && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
          {error}
        </p>
      )}

      <AuthSwitch
        prompt="Already have an account?"
        href={withRedirect("/sign-in", destination)}
        action="Sign in"
      />
    </div>
  )
}
