import { PlusIcon, SparklesIcon } from "lucide-react"

import { redirect } from "next/navigation"

import { DashboardPage } from "@/components/dashboard/page-shell"
import { PageHeader } from "@/components/dashboard/page-header"
import { PrimaryButton } from "@/components/dashboard/primary-button"
import { JobTable } from "@/components/jobs/job-table"

import { getSession } from "@/lib/core/server"
import { getJobs } from "@/lib/api/jobs"
import { getUserPremiumById } from "@/lib/api/users"
import { withRedirect } from "@/lib/auth-redirect"
import { FREE_RECRUITER_JOB_LIMIT } from "@/lib/plans"
import type { JobRow } from "@/lib/types/jobs"

/* Kept for backwards compatibility — the shared types now live in lib/types/jobs */
export type { JobRow, JobStatus } from "@/lib/types/jobs"

export default async function ManageJobsPage() {
    const session = await getSession()
    const user = session?.user

    if (!user) {
        redirect(withRedirect("/sign-in", "/dashboard/recruiter/jobs"))
    }

    if (user.role !== "recruiter") {
        redirect("/dashboard")
    }

    const jobs: JobRow[] = await getJobs(
        `postedBy=${encodeURIComponent(user.id)}`
    )

    const isPremium = await getUserPremiumById(user.id)
        .then((status) => Boolean(status?.premium))
        .catch(() => false)

    const atLimit = !isPremium && jobs.length >= FREE_RECRUITER_JOB_LIMIT

    return (
        <DashboardPage>
            <PageHeader
                breadcrumb={[
                    { label: "Manage Jobs", href: "/dashboard/recruiter/jobs" },
                    { label: "Job Listings & Postings" },
                ]}
                title="Manage Job Posts"
                description="Review live listings, monitor applicants, and update job details across your organization."
                actions={
                    atLimit ? (
                        <PrimaryButton href="/payment?plan=recruiter">
                            <SparklesIcon className="size-3.5" aria-hidden="true" />
                            Upgrade to RecruiterPro
                        </PrimaryButton>
                    ) : (
                        <PrimaryButton href="/dashboard/recruiter/jobs/new">
                            <PlusIcon className="size-3.5" aria-hidden="true" />
                            New Job Post
                        </PrimaryButton>
                    )
                }
            />

            {!isPremium && (
                <div className="flex flex-col gap-3 rounded-2xl border border-[#5C53FE]/25 bg-[#5C53FE]/[0.08] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                        <span
                            aria-hidden="true"
                            className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#5C53FE]/20 text-[#C3C0FF]"
                        >
                            <SparklesIcon className="size-4" />
                        </span>
                        <div>
                            <p className="text-sm font-semibold text-white">
                                {atLimit
                                    ? "You've used all your free job posts"
                                    : `${jobs.length} of ${FREE_RECRUITER_JOB_LIMIT} free job posts used`}
                            </p>
                            <p className="text-xs leading-5 text-[#A0A0AB]">
                                Upgrade to RecruiterPro for unlimited job posts,
                                priority placement, and applicant insights.
                            </p>
                        </div>
                    </div>

                    <PrimaryButton
                        href="/payment?plan=recruiter"
                        className="h-9 shrink-0"
                    >
                        Get RecruiterPro — $79/mo
                    </PrimaryButton>
                </div>
            )}

            <JobTable jobs={jobs} />
        </DashboardPage>
    )
}
