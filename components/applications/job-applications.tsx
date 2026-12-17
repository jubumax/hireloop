"use client"

import { useMemo, useState } from "react"

import { SearchIcon, UsersIcon } from "lucide-react"

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { toast } from "@/components/ui/toast"

import { updateApplicationStatus } from "@/lib/actions/applications"
import {
    APPLICATION_STATUS_META,
    APPLICATION_STATUS_OPTIONS,
} from "@/lib/constants/applications"
import { formatDate, formatRelativeTime, getInitials } from "@/lib/format"
import type { ApplicationStatus, JobApplication } from "@/lib/types/jobs"

import { cn } from "cn"

const headerCell =
    "px-4 py-3.5 text-left text-xs font-semibold tracking-[0.06em] text-[#A0A0AB] uppercase whitespace-nowrap"
const bodyCell = "px-4 py-4 align-middle whitespace-nowrap"

/* Recruiter view of everyone who applied to one job.
   Status changes are local until the update endpoint is wired up. */
export function JobApplications({
    applications,
    now,
}: {
    applications: JobApplication[]
    now: number
}) {
    const [search, setSearch] = useState("")

    /* Draft statuses sit on top of the server data, so a search that hides a
       row does not throw away a change the recruiter just made. */
    const [statusDrafts, setStatusDrafts] = useState<
        Record<string, ApplicationStatus>
    >({})

    const handleStatusChange = async (
        key: string,
        status: ApplicationStatus
    ) => {
        try {
            await updateApplicationStatus(key, { status })

            setStatusDrafts((current) => ({ ...current, [key]: status }))

            toast.add({
                title: "Status updated",
                description: `Application moved to ${APPLICATION_STATUS_META[status].label}.`,
            })
        } catch (error) {
            toast.add({
                title: "Could not update status",
                description:
                    error instanceof Error
                        ? error.message
                        : "Something went wrong. Please try again.",
                type: "error",
            })
        }
    }

    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase()
        if (!query) return applications

        return applications.filter((application) =>
            `${application.applicantName} ${application.email}`
                .toLowerCase()
                .includes(query)
        )
    }, [applications, search])

    return (
        <section className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="flex items-center gap-2 text-[13px] leading-5 text-[#A0A0AB]">
                    <UsersIcon
                        className="size-4 text-[#C3C0FF]"
                        aria-hidden="true"
                    />
                    <span>
                        <span className="font-semibold text-white">
                            {applications.length}
                        </span>{" "}
                        {applications.length === 1
                            ? "applicant"
                            : "applicants"}{" "}
                        so far
                    </span>
                </p>

                <div className="relative w-full sm:w-72">
                    <SearchIcon
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#828997]"
                    />
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search by name or email..."
                        aria-label="Search applicants"
                        className="h-10 w-full rounded-lg border border-white/10 bg-[#0C0C0F] pr-3 pl-9 text-[13px] text-[#EDEDEF] transition-colors placeholder:text-[#828997] focus-visible:border-[#5C53FE] focus-visible:ring-2 focus-visible:ring-[#5C53FE]/30 focus-visible:outline-none"
                    />
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#232327] bg-[#151516] shadow-[0px_8px_10px_-6px_rgba(0,0,0,0.1),0px_20px_25px_-5px_rgba(0,0,0,0.1)]">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] border-collapse">
                        <thead>
                            <tr className="border-b border-[#232327] bg-[#0B0B0C]">
                                <th className={`${headerCell} pl-5`}>
                                    Applicant
                                </th>
                                <th className={headerCell}>Applied</th>
                                <th className={`${headerCell} pr-5 text-right`}>
                                    Status
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {filtered.map((application) => {
                                const key = getApplicationKey(application)

                                return (
                                    <ApplicantRow
                                        key={key}
                                        application={application}
                                        status={
                                            statusDrafts[key] ??
                                            application.status
                                        }
                                        onStatusChange={(status) =>
                                            handleStatusChange(key, status)
                                        }
                                        now={now}
                                    />
                                )
                            })}

                            {filtered.length === 0 && (
                                <tr className="border-t border-[#232327]">
                                    <td
                                        colSpan={3}
                                        className="px-6 py-16 text-center"
                                    >
                                        <p className="text-[13px] leading-5 text-[#A0A0AB]">
                                            {search
                                                ? `No applicants match "${search}".`
                                                : "No one has applied to this job yet."}
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="border-t border-[#232327] bg-[#0B0B0C] px-5 py-3">
                    <p className="text-[13px] leading-5 text-[#A0A0AB]">
                        Showing {filtered.length} of {applications.length}{" "}
                        {applications.length === 1
                            ? "application"
                            : "applications"}
                    </p>
                </div>
            </div>
        </section>
    )
}

function ApplicantRow({
    application,
    status,
    onStatusChange,
    now,
}: {
    application: JobApplication
    status: ApplicationStatus
    onStatusChange: (status: ApplicationStatus) => void
    now: number
}) {
    const statusMeta = APPLICATION_STATUS_META[status]

    return (
        <tr className="border-t border-[#232327] transition-colors hover:bg-white/[0.02] first:border-t-0">
            {/* Applicant */}
            <td className={`${bodyCell} pl-5`}>
                <div className="flex items-center gap-3">
                    <span
                        aria-hidden="true"
                        className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#232327] text-xs font-semibold text-[#C3C0FF]"
                    >
                        {getInitials(
                            application.applicantName,
                            application.email
                        )}
                    </span>

                    <div className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-semibold leading-5 text-white">
                            {application.applicantName || "Unnamed applicant"}
                        </span>
                        <span className="truncate text-xs leading-5 text-[#A0A0AB]">
                            {application.email || "No email provided"}
                        </span>
                    </div>
                </div>
            </td>

            {/* Applied */}
            <td className={bodyCell}>
                <div className="flex flex-col">
                    <span className="text-[13px] font-medium leading-5 text-white">
                        {formatRelativeTime(application.appliedAt, now)}
                    </span>
                    <span className="text-[11px] leading-5 text-[#5A5A60]">
                        {formatDate(application.appliedAt)}
                    </span>
                </div>
            </td>

            {/* Status */}
            <td className={`${bodyCell} pr-5 text-right`}>
                <div className="flex justify-end">
                    <Select
                        value={status}
                        onValueChange={(value) =>
                            onStatusChange(value as ApplicationStatus)
                        }
                        items={APPLICATION_STATUS_OPTIONS}
                    >
                        <SelectTrigger
                            aria-label={`Status for ${application.applicantName || application.email}`}
                            className={cn(
                                "h-8 min-w-[132px] rounded-full px-3 text-xs font-medium",
                                statusMeta.className
                            )}
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-[#1E1E21] text-white">
                            {APPLICATION_STATUS_OPTIONS.map((option) => (
                                <SelectItem
                                    key={option.value}
                                    value={option.value}
                                >
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </td>
        </tr>
    )
}

/* Stable row key: Mongo id when present, otherwise the unique per-job pair. */
function getApplicationKey(application: JobApplication) {
    return application._id ?? `${application.userId}-${application.jobId}`
}
