import type { JOB_TYPES } from "@/lib/constants/jobs"

/* Every job-related type lives here so pages and components
   never have to import types from another page file. */

export type JobType = (typeof JOB_TYPES)[number]["value"]

export type JobStatus = "active" | "expired"

/* The payload collected by the "Post a New Job" form */
export type JobFormData = {
    title: string
    company: string
    companyId?: string
    recruiterId: string
    category: string
    jobType: JobType
    isRemote: boolean
    location: string
    deadline: string
    minSalary: number
    maxSalary: number
    frequency: string
    responsibilities: string
    requirements: string
    applicants: number
    status: JobStatus
    /* Recruiter (user id) who published this job */
    postedBy?: string
}

/* A table row = the same shape we collect on the New Job page,
   plus the database/listing fields the table needs */
export type JobRow = JobFormData & {
    _id: string
    postedAgo: string
}

/* Where the work happens — shown as "Full-time • Remote" in My Applications */
export type WorkSetup = "remote" | "hybrid" | "on-site"

/* Progress of a seeker's application, in the order shown on the dashboard */
export type ApplicationStatus =
    | "applied"
    | "review"
    | "shortlisted"
    | "interview"
    | "offered"
    | "rejected"

/*
 * One document in the `applications` collection.
 *
 * The job fields are a snapshot taken when the seeker applies, so the row
 * still renders correctly after the original job is edited or deleted.
 */
export type JobApplication = {
    /* Present on documents read from the API; used as the row key. */
    _id?: string
    jobId: string
    userId: string
    email: string

    /* Applicant snapshot (used by the recruiter applications view) */
    applicantName: string

    /* Job snapshot (shown in the My Applications table) */
    jobTitle: string
    companyName: string
    category: string
    jobType: JobType
    workSetup: WorkSetup
    location: string

    /* Application progress */
    status: ApplicationStatus
    archived: boolean
    appliedAt: string
    updatedAt: string
}

/* Browse Jobs filters */
export type JobFilterOption = {
    value: string
    label: string
    count: number
}

/* Single-select by default; set `multiple` for checkbox-style filters. */
export type JobFilterGroup = {
    name: string
    title: string
    multiple?: boolean
    options: JobFilterOption[]
}

/* Filter values read from the URL and applied to the job list */
export type JobFilterValues = {
    search?: string
    jobType?: string
    category?: string
    workSetup?: string[]
}
