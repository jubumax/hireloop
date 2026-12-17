import {
    BriefcaseIcon,
    EllipsisVerticalIcon,
    Pencil,
    UsersIcon,
} from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"

import { DeleteJobDialog } from "@/components/jobs/delete-job-dialog"
import { StatusPill } from "@/components/jobs/status-pill"

import { CATEGORY_COLORS } from "@/lib/constants/jobs"
import { formatCompensation, formatDeadline } from "@/lib/format"
import type { JobRow } from "@/lib/types/jobs"

import { cn } from "cn"

const headerCell =
    "px-3 py-3.5 text-left text-xs font-semibold tracking-[0.06em] text-[#A0A0AB] uppercase whitespace-nowrap"
const bodyCell = "px-3 py-4 align-middle whitespace-nowrap"

/* Manage Jobs table: responsive card + horizontally scrollable table */
export function JobTable({ jobs }: { jobs: JobRow[] }) {
    return (
        <div className="overflow-hidden rounded-2xl border border-[#232327] bg-[#151516] shadow-[0px_8px_10px_-6px_rgba(0,0,0,0.1),0px_20px_25px_-5px_rgba(0,0,0,0.1)]">
            {/* Responsive: horizontal scroll on narrow screens */}
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1120px] border-collapse">
                    <thead>
                        <tr className="border-b border-[#232327] bg-[#0B0B0C]">
                            <th className={`${headerCell} pl-5`}>Job Title &amp; Dept</th>
                            <th className={headerCell}>Company &amp; Location</th>
                            <th className={headerCell}>Type</th>
                            <th className={headerCell}>Compensation</th>
                            <th className={headerCell}>Applicants</th>
                            <th className={headerCell}>Status</th>
                            <th className={headerCell}>Deadline</th>
                            <th className={`${headerCell} pr-5 text-right`}>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {jobs.map((job) => {
                            const categoryColor =
                                CATEGORY_COLORS[job.category] ?? "text-[#A1A4AA]"

                            return (
                                <tr
                                    key={job._id}
                                    className="border-t border-[#232327] transition-colors hover:bg-white/[0.02] first:border-t-0"
                                >
                                    {/* Title & dept */}
                                    <td className={`${bodyCell} pl-5`}>
                                        <div className="flex items-center gap-2">
                                            <span
                                                aria-hidden="true"
                                                className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#232327]"
                                            >
                                                <BriefcaseIcon
                                                    className={cn("size-4", categoryColor)}
                                                />
                                            </span>

                                            <div className="flex flex-col">
                                                <span className="text-sm font-semibold leading-5 text-white">
                                                    {job.title}
                                                </span>
                                                <span
                                                    className={cn(
                                                        "text-[11px] font-medium leading-5",
                                                        categoryColor
                                                    )}
                                                >
                                                    {job.category}
                                                </span>
                                            </div>
                                        </div>
                                    </td>

                                    {/* Company & location */}
                                    <td className={bodyCell}>
                                        <div className="flex items-center gap-2">
                                            <BuildingIcon />

                                            <div className="flex flex-col">
                                                <span className="text-[13px] font-medium leading-5 text-white">
                                                    {job.company}
                                                </span>
                                                <span className="text-xs leading-5 text-[#A0A0AB]">
                                                    {job.isRemote
                                                        ? `Remote (${job.location})`
                                                        : job.location}
                                                </span>
                                            </div>
                                        </div>
                                    </td>

                                    {/* Type */}
                                    <td className={bodyCell}>
                                        <span className="inline-flex rounded-full border border-[#232327] bg-[#1F1F1F] px-2.5 py-1 text-[11px] font-medium capitalize text-[#D4D4D8]">
                                            {job.jobType.replace("-", " ")}
                                        </span>
                                    </td>

                                    {/* Compensation */}
                                    <td className={bodyCell}>
                                        <span className="text-[13px] font-medium text-white">
                                            {formatCompensation(
                                                job.minSalary,
                                                job.maxSalary,
                                                job.frequency
                                            )}
                                        </span>
                                    </td>

                                    {/* Applicants */}
                                    <td className={bodyCell}>
                                        <div className="flex items-center gap-2">
                                            <UsersIcon
                                                className="size-4 text-[#C3C0FF]"
                                                aria-hidden="true"
                                            />
                                            <span className="text-[13px] font-semibold text-[#C3C0FF]">
                                                {job.applicants} Candidates
                                            </span>
                                        </div>
                                    </td>

                                    {/* Status */}
                                    <td className={bodyCell}>
                                        <StatusPill status={job.status} />
                                    </td>

                                    {/* Deadline */}
                                    <td className={bodyCell}>
                                        <div className="flex flex-col">
                                            <span
                                                className={cn(
                                                    "text-[13px] font-medium leading-5",
                                                    job.status === "active"
                                                        ? "text-white"
                                                        : "text-[#A0A0AB]"
                                                )}
                                            >
                                                {formatDeadline(job.deadline)}
                                            </span>
                                            <span className="text-[11px] leading-5 text-[#5A5A60]">
                                                {job.postedAgo}
                                            </span>
                                        </div>
                                    </td>

                                    {/* Actions */}
                                    <td className={`${bodyCell} pr-5`}>
                                        <div className="flex items-center justify-end gap-2">
                                            <Button
                                                render={
                                                    <Link
                                                        href={`/dashboard/recruiter/jobs/${job._id}/applications`}
                                                    />
                                                }
                                                nativeButton={false}
                                                aria-label={`View applications for ${job.title}`}
                                                className="h-8 rounded-lg bg-[#5C53FE] px-3 text-xs font-semibold text-white hover:bg-[#4941E6]"
                                            >
                                                <UsersIcon aria-hidden="true" />
                                                View Applications
                                            </Button>

                                            <Button className="h-8 rounded-lg bg-[#5C53FE]/20 px-3 text-xs font-semibold text-[#C3C0FF] hover:bg-[#5C53FE]/30">
                                                <Pencil />
                                                Update
                                            </Button>

                                            <DeleteJobDialog job={job} />

                                            <button
                                                type="button"
                                                aria-label={`More options for ${job.title}`}
                                                className="flex size-8 items-center justify-center rounded-lg text-[#A1A4AA] transition-colors hover:text-white"
                                            >
                                                <EllipsisVerticalIcon
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

/* Small inline icon for the company cell */
function BuildingIcon() {
    return (
        <span
            aria-hidden="true"
            className="flex size-5 shrink-0 items-center justify-center text-[#A0A0AB]"
        >
            <svg
                width="16"
                height="20"
                viewBox="0 0 16 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
            >
                <path d="M1 19V3a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M11 8h2a2 2 0 0 1 2 2v9M0 19h16M4 6h4M4 10h4M4 14h4" />
            </svg>
        </span>
    )
}
