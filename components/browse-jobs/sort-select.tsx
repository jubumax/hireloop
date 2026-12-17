"use client"

import { ChevronDownIcon } from "lucide-react"

import { useJobParams } from "@/components/browse-jobs/use-job-params"

import { JOB_SORT_OPTIONS } from "@/lib/constants/jobs"

/* "Sort by:" select from the Figma. The choice is stored in the URL. */
export function SortSelect() {
    const { searchParams, updateParams } = useJobParams()
    const defaultValue = JOB_SORT_OPTIONS[0].value
    const value = searchParams.get("sort") ?? defaultValue

    return (
        <div className="flex items-center gap-3">
            <label
                htmlFor="job-sort"
                className="text-[13px] font-medium leading-5 text-[#6E6E78]"
            >
                Sort by:
            </label>

            <div className="relative">
                <select
                    id="job-sort"
                    name="sort"
                    value={value}
                    onChange={(event) => {
                        const next = event.target.value

                        updateParams((params) => {
                            if (next === defaultValue) params.delete("sort")
                            else params.set("sort", next)
                        })
                    }}
                    className="h-10 appearance-none rounded-lg border border-white/10 bg-[#0C0C0F] pr-10 pl-3 text-[13px] font-medium text-[#EDEDEF] focus-visible:border-[#5C53FE] focus-visible:ring-2 focus-visible:ring-[#5C53FE]/30 focus-visible:outline-none"
                >
                    {JOB_SORT_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>

                <ChevronDownIcon
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-[#A1A4AA]"
                />
            </div>
        </div>
    )
}
