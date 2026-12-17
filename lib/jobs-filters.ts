import { CATEGORIES, JOB_TYPES } from "@/lib/constants/jobs"
import type {
    JobFilterGroup,
    JobFilterValues,
    JobRow,
} from "@/lib/types/jobs"

/* Older rows store `isRemote` as "on" / "off" strings,
   newer ones as booleans — treat both the same. */
export function isRemoteJob(job: { isRemote: boolean | string }) {
    return job.isRemote === true || job.isRemote === "on"
}

/* Builds the sidebar filter groups (with counts) from the jobs
   that are currently loaded. Add a group here and it shows up
   in the UI automatically. */
export function buildJobFilters(jobs: JobRow[]): JobFilterGroup[] {
    const countBy = <T>(items: T[], matches: (item: T) => boolean) =>
        items.filter(matches).length

    return [
        {
            name: "jobType",
            title: "Job Type",
            options: JOB_TYPES.map((type) => ({
                value: type.value,
                label: type.label,
                count: countBy(jobs, (job) => job.jobType === type.value),
            })),
        },
        {
            name: "category",
            title: "Category",
            options: CATEGORIES.map((category) => ({
                value: category,
                label: category,
                count: countBy(jobs, (job) => job.category === category),
            })),
        },
        {
            name: "workSetup",
            title: "Work Setup",
            multiple: true,
            options: [
                {
                    value: "remote",
                    label: "Remote",
                    count: countBy(jobs, isRemoteJob),
                },
                {
                    value: "on-site",
                    label: "On-site",
                    count: countBy(jobs, (job) => !isRemoteJob(job)),
                },
            ],
        },
    ]
}

/* Search across the fields a visitor would type into the search bar. */
const SEARCH_FIELDS = ["title", "company", "category", "location"] as const

/* Applies the URL filter values to the fetched jobs. */
export function filterJobs(jobs: JobRow[], values: JobFilterValues) {
    const search = values.search?.trim().toLowerCase()
    const workSetup = values.workSetup ?? []

    return jobs.filter((job) => {
        if (search) {
            const haystack = SEARCH_FIELDS.map(
                (field) => job[field] ?? ""
            )
                .join(" ")
                .toLowerCase()

            if (!haystack.includes(search)) return false
        }

        if (values.jobType && job.jobType !== values.jobType) return false
        if (values.category && job.category !== values.category) return false

        if (workSetup.length > 0) {
            const setup = isRemoteJob(job) ? "remote" : "on-site"
            if (!workSetup.includes(setup)) return false
        }

        return true
    })
}

/* ObjectIds start with the creation timestamp — useful for "recent"/"oldest"
   because legacy rows don't store a createdAt field. */
function jobTimestamp(job: JobRow) {
    return /^[0-9a-f]{24}$/i.test(job._id)
        ? parseInt(job._id.slice(0, 8), 16)
        : 0
}

/* Applies the selected sort. Anything unmatched keeps newest-first order. */
export function sortJobs(jobs: JobRow[], sort?: string) {
    if (sort === "salary") {
        return [...jobs].sort(
            (a, b) => Number(b.maxSalary) - Number(a.maxSalary)
        )
    }

    if (sort === "oldest") {
        return [...jobs].sort(
            (a, b) => jobTimestamp(a) - jobTimestamp(b)
        )
    }

    return [...jobs].sort((a, b) => jobTimestamp(b) - jobTimestamp(a))
}
