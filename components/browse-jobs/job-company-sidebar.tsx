import Link from "next/link"

import { ArrowRightIcon } from "lucide-react"

import { formatDeadline } from "@/lib/format"
import { isRemoteJob } from "@/lib/jobs-filters"
import type { JobRow } from "@/lib/types/jobs"

/* Company overview card from the Figma sidebar. */
export function JobCompanySidebar({ job }: { job: JobRow }) {
    const remote = isRemoteJob(job)

    const rows = [
        { label: "Category", value: job.category },
        {
            label: "Location",
            value: remote ? `${job.location} (Remote)` : job.location,
        },
        { label: "Deadline", value: formatDeadline(job.deadline) },
    ]

    return (
        <aside className="flex h-fit flex-col gap-6 rounded-xl border border-white/[0.07] bg-[#141418] p-6 shadow-[0px_1px_2px_rgba(0,0,0,0.35),inset_0px_1px_0px_rgba(255,255,255,0.035)]">
            <h2 className="text-[22px] font-semibold leading-7 tracking-[-0.02em] text-[#EDEDEF]">
                Company Overview
            </h2>

            <div className="flex h-[204px] items-center justify-center overflow-hidden rounded-xl border border-white/[0.07] bg-gradient-to-br from-[#5C53FE]/30 via-[#1A1A1F] to-[#0B0B0C]">
                <span className="text-5xl font-semibold tracking-[-0.02em] text-white/90">
                    {getInitials(job.company)}
                </span>
            </div>

            <div className="flex flex-col">
                {rows.map((row) => (
                    <div
                        key={row.label}
                        className="flex items-center justify-between gap-4 border-b border-white/[0.07] py-3 last:border-b-0"
                    >
                        <span className="text-[13px] uppercase leading-5 tracking-[-0.005em] text-[#A0A0AB]">
                            {row.label}
                        </span>
                        <span className="max-w-[65%] text-right text-base leading-6 text-[#EDEDEF]">
                            {row.value || "Not specified"}
                        </span>
                    </div>
                ))}
            </div>

            <Link
                href="/browse-jobs"
                className="flex h-11 items-center justify-center gap-2 rounded-[10px] border border-white/10 bg-white/[0.04] text-[13px] font-medium leading-5 text-[#EDEDEF] transition-colors hover:bg-white/[0.08]"
            >
                Browse More Jobs
                <ArrowRightIcon className="size-4" aria-hidden="true" />
            </Link>
        </aside>
    )
}

/* "CloudScale AI" → "CA" */
function getInitials(company: string) {
    return company
        .split(/\s+/)
        .filter(Boolean)
        .map((word) => word[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
}
