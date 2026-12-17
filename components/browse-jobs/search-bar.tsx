"use client"

import { SearchIcon } from "lucide-react"

import { useJobParams } from "@/components/browse-jobs/use-job-params"

/* Search card from the Figma. Submitting writes `?search=` to the URL;
   the page then applies it to the job list. */
export function JobSearchBar() {
    const { searchParams, updateParams } = useJobParams()
    const currentSearch = searchParams.get("search") ?? ""

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        const search = String(
            new FormData(event.currentTarget).get("search") ?? ""
        ).trim()

        updateParams((params) => {
            if (search) params.set("search", search)
            else params.delete("search")
        })
    }

    return (
        <form
            role="search"
            onSubmit={handleSubmit}
            className="flex flex-col gap-4 rounded-xl border border-white/[0.07] bg-[#141418] p-6 shadow-[0px_1px_2px_rgba(0,0,0,0.35),inset_0px_1px_0px_rgba(255,255,255,0.035)] sm:flex-row sm:items-center"
        >
            <div className="relative flex-1">
                <SearchIcon
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-[#8E9192]"
                />

                <input
                    key={currentSearch}
                    type="search"
                    name="search"
                    defaultValue={currentSearch}
                    placeholder="Search by job title, keywords..."
                    aria-label="Search jobs"
                    className="h-14 w-full rounded-lg border border-white/[0.07] bg-[#1A1A1F] pr-4 pl-[43px] text-[13px] text-white placeholder:text-[#A0A0AB] focus-visible:border-[#5C53FE] focus-visible:ring-2 focus-visible:ring-[#5C53FE]/30 focus-visible:outline-none"
                />
            </div>

            <button
                type="submit"
                className="h-14 shrink-0 rounded-lg bg-white px-6 text-base font-semibold text-[#2F3131] transition-colors hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:outline-none"
            >
                Search Jobs
            </button>
        </form>
    )
}
