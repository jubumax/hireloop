"use client"

import { useMemo, useState } from "react"
import Link from "next/link"

import {
    BriefcaseIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    FileDownIcon,
    SearchIcon,
} from "lucide-react"

import {
    APPLICATION_STATUS_META,
    WORK_SETUP_LABELS,
} from "@/lib/constants/applications"
import { CATEGORY_COLORS, getJobTypeLabel } from "@/lib/constants/jobs"
import { formatRelativeTime } from "@/lib/format"
import type { ApplicationStatus, JobApplication } from "@/lib/types/jobs"

import { cn } from "cn"

type Tab = "active" | "archived"
type PageItem = number | "ellipsis"

const PAGE_SIZE = 5

/* First page, last page, and the pages around the current one. */
function getPageItems(page: number, totalPages: number): PageItem[] {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, index) => index + 1)
    }

    const pages = [...new Set([1, totalPages, page - 1, page, page + 1])]
        .filter((item) => item >= 1 && item <= totalPages)
        .sort((a, b) => a - b)

    return pages.flatMap((item, index) =>
        index > 0 && item - pages[index - 1] > 1
            ? (["ellipsis", item] as PageItem[])
            : [item]
    )
}

/*
 * Seeker / My Applications, from the Figma frame (0:2030).
 * Search, the Active/Archived switch and pagination are client-side because
 * the data arrives already loaded from the server.
 */
export function MyApplications({
    applications,
    now,
}: {
    applications: JobApplication[]
    now: number
}) {
    const [tab, setTab] = useState<Tab>("active")
    const [search, setSearch] = useState("")
    const [page, setPage] = useState(1)

    const stats = useMemo(() => {
        const total = applications.length
        const shortlisted = applications.filter(
            (application) => application.status === "shortlisted"
        ).length
        const interviews = applications.filter(
            (application) => application.status === "interview"
        ).length
        const offered = applications.filter(
            (application) => application.status === "offered"
        ).length
        const successRate = total
            ? Math.floor((offered / total) * 100)
            : 0

        return { total, shortlisted, interviews, successRate }
    }, [applications])

    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase()

        return applications
            .filter((application) =>
                tab === "active" ? !application.archived : application.archived
            )
            .filter((application) => {
                if (!query) return true

                return `${application.jobTitle} ${application.companyName}`
                    .toLowerCase()
                    .includes(query)
            })
            .sort(
                (a, b) =>
                    new Date(b.appliedAt).getTime() -
                    new Date(a.appliedAt).getTime()
            )
    }, [applications, search, tab])

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
    const currentPage = Math.min(page, totalPages)
    const start = (currentPage - 1) * PAGE_SIZE
    const rows = filtered.slice(start, start + PAGE_SIZE)

    const changeTab = (nextTab: Tab) => {
        setTab(nextTab)
        setPage(1)
    }

    const changeSearch = (value: string) => {
        setSearch(value)
        setPage(1)
    }

    const statsCards = [
        { label: "Total Applied", value: stats.total, tone: "text-[#EDEDEF]" },
        {
            label: "Shortlisted",
            value: stats.shortlisted,
            tone: "text-[#EDEDEF]",
        },
        {
            label: "Interviews",
            value: stats.interviews,
            tone: "text-[#F59E0B]",
        },
        {
            label: "Success Rate",
            value: `${stats.successRate}%`,
            tone: "text-[#22C55E]",
        },
    ]

    return (
        <div className="flex w-full flex-col gap-6">
            {/* Page heading, search, view switch and export */}
            <header className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col gap-2">
                    <h1 className="text-[22px] leading-7 font-semibold tracking-[-0.018em] text-[#EDEDEF]">
                        My Applications
                    </h1>
                    <p className="text-[13px] leading-5 text-[#A0A0AB]">
                        Track your job applications and interview progress in
                        real-time.
                    </p>
                </div>

                <div className="flex w-full flex-wrap items-center gap-3 lg:w-auto">
                    <div className="relative w-full sm:w-72">
                        <SearchIcon
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#828997]"
                        />
                        <input
                            type="search"
                            value={search}
                            onChange={(event) =>
                                changeSearch(event.target.value)
                            }
                            placeholder="Search applications..."
                            aria-label="Search applications"
                            className="h-10 w-full rounded-lg border border-white/10 bg-[#0C0C0F] pr-3 pl-9 text-[13px] text-[#EDEDEF] transition-colors placeholder:text-[#828997] focus-visible:border-[#5C53FE] focus-visible:ring-2 focus-visible:ring-[#5C53FE]/30 focus-visible:outline-none"
                        />
                    </div>

                    <div className="flex items-center gap-1 rounded-lg border border-white/[0.07] bg-[#1A1A1F] p-1">
                        {(["active", "archived"] as const).map((item) => (
                            <button
                                key={item}
                                type="button"
                                aria-pressed={tab === item}
                                onClick={() => changeTab(item)}
                                className={cn(
                                    "rounded-md px-4 py-1.5 text-[13px] leading-5 transition-colors",
                                    tab === item
                                        ? "border border-white/10 bg-[#1A1A1F] text-[#EDEDEF]"
                                        : "border border-transparent text-[#A0A0AB] hover:text-white"
                                )}
                            >
                                {item === "active" ? "Active" : "Archived"}
                            </button>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="flex h-[42px] items-center gap-2 rounded-lg bg-[#FAFAFA] px-4 text-[13px] font-medium text-[#0B0B0C] shadow-[0px_1px_2px_rgba(0,0,0,0.35)] transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:outline-none"
                    >
                        <FileDownIcon
                            className="size-3.5"
                            aria-hidden="true"
                        />
                        Export PDF
                    </button>
                </div>
            </header>

            {/* Overview cards */}
            <section
                aria-label="Application overview"
                className="grid grid-cols-2 gap-4 xl:grid-cols-4"
            >
                {statsCards.map((card) => (
                    <div
                        key={card.label}
                        className="flex flex-col gap-2 rounded-xl border border-white/[0.07] bg-[#141418] px-6 py-3 shadow-[0px_1px_2px_rgba(0,0,0,0.35),inset_0px_1px_0px_rgba(255,255,255,0.035)]"
                    >
                        <span className="text-[13px] leading-5 text-[#A0A0AB]">
                            {card.label}
                        </span>
                        <span
                            className={cn(
                                "text-[26px] leading-8 font-semibold tracking-[-0.02em]",
                                card.tone
                            )}
                        >
                            {card.value}
                        </span>
                    </div>
                ))}
            </section>

            {/* Applications table */}
            <section className="overflow-hidden rounded-xl border border-white/[0.07] bg-[#141418] shadow-[0px_1px_2px_rgba(0,0,0,0.35),inset_0px_1px_0px_rgba(255,255,255,0.035)]">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[960px] border-collapse">
                        <thead>
                            <tr className="bg-[#1A1A1F] text-left">
                                <th className="h-11 w-[336px] px-4 text-[12px] leading-4 font-medium text-[#6E6E78]">
                                    Job Title
                                </th>
                                <th className="h-11 w-[224px] px-4 text-[12px] leading-4 font-medium text-[#6E6E78]">
                                    Company
                                </th>
                                <th className="h-11 w-[168px] px-4 text-[12px] leading-4 font-medium text-[#6E6E78]">
                                    Applied
                                </th>
                                <th className="h-11 w-[196px] px-4 text-[12px] leading-4 font-medium text-[#6E6E78]">
                                    Status
                                </th>
                                <th className="h-11 w-[170px] px-4 text-right text-[12px] leading-4 font-medium text-[#6E6E78]">
                                    Action
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {rows.map((application) => (
                                <ApplicationRow
                                    key={`${application.jobId}-${application.appliedAt}`}
                                    application={application}
                                    now={now}
                                />
                            ))}

                            {rows.length === 0 && (
                                <tr className="border-t border-white/[0.07]">
                                    <td
                                        colSpan={5}
                                        className="px-6 py-16 text-center"
                                    >
                                        <p className="text-[13px] leading-5 text-[#A0A0AB]">
                                            {search
                                                ? `No applications match "${search}".`
                                                : `No ${tab} applications yet.`}
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Table footer / pagination */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] bg-[#1A1A1F] px-6 py-4">
                    <p className="text-[13px] leading-5 text-[#A0A0AB]">
                        Showing{" "}
                        {filtered.length === 0 ? 0 : start + 1}-
                        {Math.min(start + PAGE_SIZE, filtered.length)} of{" "}
                        {filtered.length} applications
                    </p>

                    {totalPages > 1 && (
                        <nav
                            aria-label="Applications pagination"
                            className="flex items-center gap-1.5"
                        >
                            <PaginationArrow
                                label="Previous page"
                                disabled={currentPage === 1}
                                onClick={() => setPage(currentPage - 1)}
                            >
                                <ChevronLeftIcon
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </PaginationArrow>

                            {getPageItems(currentPage, totalPages).map(
                                (item, index) =>
                                    item === "ellipsis" ? (
                                        <span
                                            key={`ellipsis-${index}`}
                                            className="flex size-8 items-center justify-center text-[13px] leading-5 text-[#A0A0AB]"
                                        >
                                            …
                                        </span>
                                    ) : (
                                        <button
                                            key={item}
                                            type="button"
                                            aria-label={`Page ${item}`}
                                            aria-current={
                                                item === currentPage
                                                    ? "page"
                                                    : undefined
                                            }
                                            onClick={() => setPage(item)}
                                            className={cn(
                                                "flex size-8 items-center justify-center rounded-lg border text-[13px] leading-5 font-medium transition-colors",
                                                item === currentPage
                                                    ? "border-white bg-white text-[#0B0B0C]"
                                                    : "border-white/[0.08] text-[#A0A0AB] hover:border-white/20 hover:text-white"
                                            )}
                                        >
                                            {item}
                                        </button>
                                    )
                            )}

                            <PaginationArrow
                                label="Next page"
                                disabled={currentPage === totalPages}
                                onClick={() => setPage(currentPage + 1)}
                            >
                                <ChevronRightIcon
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </PaginationArrow>
                        </nav>
                    )}
                </div>
            </section>
        </div>
    )
}

function ApplicationRow({
    application,
    now,
}: {
    application: JobApplication
    now: number
}) {
    const categoryColor =
        CATEGORY_COLORS[application.category] ?? "text-[#A1A4AA]"

    return (
        <tr className="border-t border-white/[0.07] transition-colors hover:bg-white/[0.02]">
            <td className="h-16 px-4">
                <div className="flex items-center gap-3">
                    <span
                        aria-hidden="true"
                        className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded bg-[#222228]",
                            categoryColor
                        )}
                    >
                        <BriefcaseIcon className="size-4" />
                    </span>

                    <div className="flex min-w-0 flex-col">
                        <span className="truncate text-[13px] leading-5 font-medium text-[#EDEDEF]">
                            {application.jobTitle}
                        </span>
                        <span className="text-[12px] leading-5 text-[#A0A0AB]">
                            {getJobTypeLabel(application.jobType)} •{" "}
                            {WORK_SETUP_LABELS[application.workSetup]}
                        </span>
                    </div>
                </div>
            </td>

            <td className="px-4 text-[13px] leading-5 text-[#EDEDEF]">
                {application.companyName}
            </td>

            <td className="px-4 text-[13px] leading-5 text-[#A0A0AB]">
                {formatRelativeTime(application.appliedAt, now)}
            </td>

            <td className="px-4">
                <ApplicationStatusPill status={application.status} />
            </td>

            <td className="px-4 text-right">
                <Link
                    href={`/browse-jobs/${application.jobId}`}
                    className="text-[13px] leading-5 text-[#EDEDEF] underline-offset-4 transition-colors hover:text-white hover:underline"
                >
                    Details
                </Link>
            </td>
        </tr>
    )
}

function ApplicationStatusPill({ status }: { status: ApplicationStatus }) {
    const meta = APPLICATION_STATUS_META[status]

    return (
        <span
            className={cn(
                "inline-flex items-center rounded-full border px-2.5 py-1 text-[12px] leading-4 font-medium",
                meta.className
            )}
        >
            {meta.label}
        </span>
    )
}

function PaginationArrow({
    label,
    disabled,
    onClick,
    children,
}: {
    label: string
    disabled: boolean
    onClick: () => void
    children: React.ReactNode
}) {
    return (
        <button
            type="button"
            aria-label={label}
            disabled={disabled}
            onClick={onClick}
            className="flex size-8 items-center justify-center rounded-lg border border-white/[0.08] text-[#C4C7C8] transition-colors hover:border-white/20 hover:text-white disabled:pointer-events-none disabled:opacity-40"
        >
            {children}
        </button>
    )
}
