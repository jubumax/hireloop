import { SearchXIcon } from "lucide-react"

import { JobCard } from "@/components/browse-jobs/job-card"
import { SortSelect } from "@/components/browse-jobs/sort-select"

import type { JobRow } from "@/lib/types/jobs"

/* Result header + job card list, or an empty state when nothing matches. */
export function JobResults({
    jobs,
    total,
}: {
    jobs: JobRow[]
    total: number
}) {
    const count = total.toLocaleString("en-US")

    return (
        <section className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-[22px] font-semibold leading-7 tracking-[-0.02em] text-[#EDEDEF]">
                    Found {count} Professional {count === "1" ? "Job" : "Jobs"}
                </h2>

                <SortSelect />
            </div>

            {jobs.length === 0 ? (
                <div className="flex flex-col items-center gap-3 rounded-xl border border-white/[0.07] bg-[#141418] px-6 py-16 text-center">
                    <SearchXIcon
                        className="size-8 text-[#6E6E78]"
                        aria-hidden="true"
                    />
                    <p className="text-base font-semibold text-[#EDEDEF]">
                        No jobs found
                    </p>
                    <p className="text-[13px] leading-5 text-[#A0A0AB]">
                        Try adjusting your search or filters.
                    </p>
                </div>
            ) : (
                <div className="flex flex-col gap-4">
                    {jobs.map((job) => (
                        <JobCard key={job._id} job={job} />
                    ))}
                </div>
            )}
        </section>
    )
}
