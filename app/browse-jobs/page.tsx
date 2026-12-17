import { SiteNavbar } from "@/components/site-navbar"
import { JobFilters } from "@/components/browse-jobs/job-filters"
import { JobPagination } from "@/components/browse-jobs/job-pagination"
import { JobResults } from "@/components/browse-jobs/job-results"
import { JobSearchBar } from "@/components/browse-jobs/search-bar"

import { getJobs } from "@/lib/api/jobs"
import { buildJobFilters, filterJobs, sortJobs } from "@/lib/jobs-filters"
import type { JobRow } from "@/lib/types/jobs"

const PAGE_SIZE = 8

/* URL params arrive as a string or an array of strings. */
function first(value: string | string[] | undefined) {
    return Array.isArray(value) ? value[0] : value
}

function list(value: string | string[] | undefined) {
    return Array.isArray(value) ? value : value ? [value] : []
}

export default async function BrowseJobsPage({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const search = await searchParams

    const jobs: JobRow[] = await getJobs()
    const filters = buildJobFilters(jobs)

    // The URL drives what the visitor sees on this page.
    const filteredJobs = filterJobs(jobs, {
        search: first(search.search),
        jobType: first(search.jobType),
        category: first(search.category),
        workSetup: list(search.workSetup),
    })
    const sortedJobs = sortJobs(filteredJobs, first(search.sort))

    const totalPages = Math.max(1, Math.ceil(sortedJobs.length / PAGE_SIZE))
    const currentPage = Math.min(
        Math.max(1, Number(first(search.page)) || 1),
        totalPages
    )
    const visibleJobs = sortedJobs.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE
    )

    return (
        <div className="min-h-svh bg-[#08080A]">
            <SiteNavbar />

            <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 pt-4 pb-16 md:px-6">
                <JobSearchBar />

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[296px_1fr]">
                    <JobFilters groups={filters} />
                    <JobResults jobs={visibleJobs} total={sortedJobs.length} />
                </div>

                <JobPagination page={currentPage} totalPages={totalPages} />
            </main>
        </div>
    )
}
