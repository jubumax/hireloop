"use client"

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { useJobParams } from "@/components/browse-jobs/use-job-params"

import { cn } from "cn"

type PageItem = number | "ellipsis"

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

/* Pagination from the Figma. The current page lives in the URL. */
export function JobPagination({
    page = 1,
    totalPages,
}: {
    page?: number
    totalPages: number
}) {
    const { updateParams } = useJobParams()

    if (totalPages <= 1) return null

    const goTo = (next: number) => {
        if (next < 1 || next > totalPages || next === page) return

        updateParams(
            (params) => {
                if (next <= 1) params.delete("page")
                else params.set("page", String(next))
            },
            { resetPage: false }
        )
    }

    return (
        <nav
            aria-label="Pagination"
            className="flex items-center justify-center gap-1.5 pt-6"
        >
            <PageArrow
                label="Previous page"
                disabled={page === 1}
                onClick={() => goTo(page - 1)}
            >
                <ChevronLeftIcon className="size-4" aria-hidden="true" />
            </PageArrow>

            {getPageItems(page, totalPages).map((item, index) =>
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
                        aria-current={item === page ? "page" : undefined}
                        onClick={() => goTo(item)}
                        className={cn(
                            "flex size-8 items-center justify-center rounded-lg border text-[13px] font-medium leading-5 transition-colors",
                            item === page
                                ? "border-white bg-white text-[#0B0B0C]"
                                : "border-white/[0.08] text-[#A0A0AB] hover:border-white/20 hover:text-white"
                        )}
                    >
                        {item}
                    </button>
                )
            )}

            <PageArrow
                label="Next page"
                disabled={page === totalPages}
                onClick={() => goTo(page + 1)}
            >
                <ChevronRightIcon className="size-4" aria-hidden="true" />
            </PageArrow>
        </nav>
    )
}

function PageArrow({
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
