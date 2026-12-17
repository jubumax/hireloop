import {
    CalendarClockIcon,
    ClockIcon,
    MapPinIcon,
    WalletIcon,
} from "lucide-react"

import { getJobTypeLabel } from "@/lib/constants/jobs"
import { formatCompensation, formatDeadline } from "@/lib/format"
import { isRemoteJob } from "@/lib/jobs-filters"
import type { JobRow } from "@/lib/types/jobs"

/* Four small info cards under the hero, as in the Figma. */
export function JobMetaGrid({ job }: { job: JobRow }) {
    const remote = isRemoteJob(job)

    const items = [
        {
            label: "Salary Range",
            value: formatCompensation(
                job.minSalary,
                job.maxSalary,
                job.frequency
            ),
            icon: WalletIcon,
        },
        {
            label: "Location",
            value: remote ? `${job.location} (Remote)` : job.location,
            icon: MapPinIcon,
        },
        {
            label: "Job Type",
            value: getJobTypeLabel(job.jobType),
            icon: ClockIcon,
        },
        {
            label: "Deadline",
            value: formatDeadline(job.deadline),
            icon: CalendarClockIcon,
        },
    ]

    return (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {items.map(({ label, value, icon: Icon }) => (
                <div
                    key={label}
                    className="flex flex-col rounded-xl border border-white/[0.07] bg-[#141418] p-6 shadow-[0px_1px_2px_rgba(0,0,0,0.35),inset_0px_1px_0px_rgba(255,255,255,0.035)]"
                >
                    <Icon
                        className="size-5 text-[#C4C7C8]"
                        aria-hidden="true"
                    />
                    <span className="mt-1 text-[13px] font-medium uppercase leading-5 text-[#A0A0AB]">
                        {label}
                    </span>
                    <span className="mt-0.5 text-base font-semibold leading-[27px] text-[#EDEDEF]">
                        {value || "Not specified"}
                    </span>
                </div>
            ))}
        </div>
    )
}
