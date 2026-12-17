import type { Metadata } from "next"

import { SignInForm } from "@/components/auth/signin-form"

export const metadata: Metadata = {
  title: "Sign In — HireLoop",
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string }>
}) {
  const { redirectTo } = await searchParams

  return <SignInForm redirectTo={redirectTo} />
}
