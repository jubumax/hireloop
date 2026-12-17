import type { Metadata } from "next"

import { redirect } from "next/navigation"

import { getSession } from "@/lib/core/server"
import { getJobCount } from "@/lib/api/jobs"
import { getUserPremiumById } from "@/lib/api/users"
import { withRedirect } from "@/lib/auth-redirect"
import { FREE_RECRUITER_JOB_LIMIT } from "@/lib/plans"

import { NewJobForm } from "./new-job-form"

export const metadata: Metadata = {
    title: "Post a New Job — Hireloop",
}

export default async function NewJobPage() {
    const session = await getSession()
    const user = session?.user

    if (!user) {
        redirect(withRedirect("/sign-in", "/dashboard/recruiter/jobs/new"))
    }

    if (user.role !== "recruiter") {
        redirect("/dashboard")
    }

    const isPremium = await getUserPremiumById(user.id)
        .then((status) => Boolean(status?.premium))
        .catch(() => false)

    /* Free recruiters can publish 5 jobs; RecruiterPro removes the cap. */
    if (!isPremium) {
        const count = await getJobCount(
            `postedBy=${encodeURIComponent(user.id)}`
        ).catch(() => 0)

        if (count >= FREE_RECRUITER_JOB_LIMIT) {
            redirect("/payment?plan=recruiter")
        }
    }

    return <NewJobForm userId={user.id} />
}
