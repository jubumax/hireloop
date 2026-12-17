"use client"

import {
    BookmarkIcon,
    BriefcaseIcon,
    GlobeIcon,
    WalletIcon,
} from "lucide-react"

import { CATEGORY_COLORS, getJobTypeLabel } from "@/lib/constants/jobs"
import { formatCompensation } from "@/lib/format"
import { isRemoteJob } from "@/lib/jobs-filters"
import type { JobRow } from "@/lib/types/jobs"

import { cn } from "cn"
import { useRouter } from "next/navigation"

/* Job card from the Figma: logo tile, title + company line, and chips. */
export function JobCard({ job }: { job: JobRow }) {
    const remote = isRemoteJob(job)
    const categoryColor = CATEGORY_COLORS[job.category] ?? "text-[#A1A4AA]"
    const location = remote ? `${job.location} (Remote)` : job.location

    const router = useRouter();
    const handleViewJobDetail = (jobId: string) => {
        router.push(`/browse-jobs/${jobId}`)
    }

    return (
        <article className="flex gap-5 rounded-xl border border-white/[0.07] bg-[#141418] p-6 shadow-[0px_1px_2px_rgba(0,0,0,0.35),inset_0px_1px_0px_rgba(255,255,255,0.035)]">
            <div
                className={cn(
                    "flex size-16 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-[#222228]",
                    categoryColor
                )}
            >
                <BriefcaseIcon className="size-8" aria-hidden="true" />
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-6">
                <div className="flex items-start justify-between gap-4">
                    <div
                        onClick={() => handleViewJobDetail(job._id)}
                        className="flex min-w-0 flex-col gap-2">
                        <h3 className="text-[22px] font-semibold leading-7 tracking-[-0.02em] text-[#EDEDEF]">
                            {job.title}
                        </h3>
                        
                        <p className="text-base font-semibold leading-[27px] text-[#6E6E78]">
                            {job.company} · {location}
                        </p>
                    </div>

                    <button
                        type="button"
                        aria-label={`Save ${job.title}`}
                        className="flex size-10 shrink-0 items-center justify-center rounded-lg text-[#8E9192] transition-colors hover:bg-white/5 hover:text-white"
                    >
                        <BookmarkIcon className="size-4" aria-hidden="true" />
                    </button>
                </div>

                <div className="flex flex-wrap gap-3">
                    <CardChip icon={WalletIcon}>
                        {formatCompensation(
                            job.minSalary,
                            job.maxSalary,
                            job.frequency
                        )}
                    </CardChip>

                    <CardChip icon={BriefcaseIcon}>
                        {getJobTypeLabel(job.jobType)}
                    </CardChip>

                    {remote && (
                        <CardChip icon={GlobeIcon} tone="green">
                            Remote
                        </CardChip>
                    )}
                </div>
            </div>
        </article>
    )
}

/* Small pill used for the card's metadata chips */
function CardChip({
    icon: Icon,
    tone = "neutral",
    children,
}: {
    icon: React.ComponentType<{ className?: string }>
    tone?: "neutral" | "green"
    children: React.ReactNode
}) {
    return (
        <span
            className={cn(
                "flex items-center gap-2 rounded-lg border px-3 py-1 text-[13px] font-medium leading-5",
                tone === "green"
                    ? "border-[#22C55E]/30 bg-[#22C55E]/10 text-[#22C55E]"
                    : "border-white/10 bg-[#1A1A1F] text-[#EDEDEF]"
            )}
        >
            <Icon className="size-3.5" aria-hidden="true" />
            {children}
        </span>
    )
}
