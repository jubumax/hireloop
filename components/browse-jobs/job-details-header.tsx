"use client"

import {
    BadgeCheckIcon,
    BookmarkIcon,
    BriefcaseIcon,
} from "lucide-react"

import { CATEGORY_COLORS } from "@/lib/constants/jobs"
import { isRemoteJob } from "@/lib/jobs-filters"
import type { JobApplication, JobRow } from "@/lib/types/jobs"

import { cn } from "cn"
import { useSession } from "@/lib/auth-client"
import { useRouter } from "next/navigation"
import { toast } from "@/components/ui/toast"
import {
    createApplication,
    getApplicationsCount,
} from "@/lib/api/applications"
import { getUserPremiumById } from "@/lib/api/users"

/* Hero card from the Figma: logo, title, company and the apply actions. */
export function JobDetailsHeader({ job }: { job: JobRow }) {
    const categoryColor = CATEGORY_COLORS[job.category] ?? "text-[#A1A4AA]"
    const isActive = job.status === "active"
    const isExpired = job.status === "expired"

    const { data: session, isPending } = useSession()
    const user = session?.user
    const router = useRouter()

    const handleApplyNow = async () => {
        if (!user) {
            router.push(`/sign-in?redirectTo=/browse-jobs/${job._id}`)
            return
        }

        if (user.role !== "seeker") {
            toast.add({
                title: "Seeker accounts only",
                description: "Only job seekers can apply to a job.",
                type: "error",
            })
            return
        }

        try {

            // Check premium user
            const premiumResult = await getUserPremiumById(user.id)

            const { count } = await getApplicationsCount(`?userId=${user.id}`)              // no of jobs applied by this user

            /* Non-premium seekers can apply to at most 2 jobs. Premium is unlimited. */
            if (!premiumResult?.premium && count >= 2) {
                router.push("/payment")
                return
            }

            /* Snapshot everything My Applications needs, so the row still renders
               if the job is edited or removed later. */
            const now = new Date().toISOString()
            const application: JobApplication = {
                jobId: job._id,
                userId: user.id,
                email: user.email,
                applicantName: user.name,
                jobTitle: job.title,
                companyName: job.company,
                category: job.category,
                jobType: job.jobType,
                workSetup: isRemoteJob(job) ? "remote" : "on-site",
                location: job.location,
                status: "applied",
                archived: false,
                appliedAt: now,
                updatedAt: now,
            }

            const result = await createApplication(application)

            if (!result.ok) {
                toast.add({
                    title: "Could not apply",
                    description: result.message,
                    type: "error",
                })
                return
            }

            toast.add({
                title: "Application submitted",
                description: `Your application for ${job.title} was sent.`,
                type: "success",
            })
            router.push("/browse-jobs")
        } catch (error) {
            toast.add({
                title: "Could not apply",
                description:
                    error instanceof Error
                        ? error.message
                        : "Something went wrong. Please try again.",
                type: "error",
            })
        }
    }

    return (
        <section className="relative flex flex-wrap items-center justify-between gap-6 overflow-hidden rounded-xl border border-white/[0.07] bg-[#141418] p-8 shadow-[0px_1px_2px_rgba(0,0,0,0.35),inset_0px_1px_0px_rgba(255,255,255,0.035)]">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-32 right-28 size-64 rounded-full bg-white/5 blur-[64px]"
            />

            <div className="relative flex min-w-0 items-center gap-6">
                <div
                    className={cn(
                        "flex size-20 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-[#1A1A1F]",
                        categoryColor
                    )}
                >
                    <BriefcaseIcon className="size-9" aria-hidden="true" />
                </div>

                <div className="min-w-0">
                    <h1 className="text-[32px] font-semibold leading-10 tracking-[-0.02em] text-[#EDEDEF]">
                        {job.title}
                    </h1>

                    <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-2">
                        <p className="text-[22px] font-semibold leading-7 tracking-[-0.02em] text-[#A0A0AB]">
                            {job.company}
                        </p>

                        {isActive && (
                            <span className="flex items-center gap-2 text-base font-semibold leading-[27px] text-[#22C55E]">
                                <BadgeCheckIcon
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                Actively Hiring
                            </span>
                        )}

                        {isExpired && (
                            <span className="text-base font-semibold leading-[27px] text-[#A0A0AB]">
                                Applications Closed
                            </span>
                        )}
                    </div>
                </div>
            </div>

            <div className="relative flex items-center gap-3">
                <button
                    type="button"
                    aria-label={`Save ${job.title}`}
                    className="flex size-12 items-center justify-center rounded-lg border border-white/[0.07] bg-[#222228] text-[#E5E2E3] transition-colors hover:bg-[#2A2A31]"
                >
                    <BookmarkIcon className="size-4" aria-hidden="true" />
                </button>

                <button
                    type="button"
                    onClick={handleApplyNow}
                    disabled={isExpired || isPending}
                    className="h-12 rounded-lg bg-[#FAFAFA] px-4 text-base font-medium text-[#0B0B0C] shadow-[0px_1px_2px_rgba(0,0,0,0.35)] transition-colors hover:bg-white disabled:pointer-events-none disabled:opacity-50"
                >
                    Apply Now
                </button>
            </div>
        </section>
    )
}