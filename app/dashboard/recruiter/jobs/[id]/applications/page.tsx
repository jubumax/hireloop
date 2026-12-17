import type { Metadata } from "next"

import { notFound, redirect } from "next/navigation"

import { JobApplications } from "@/components/applications/job-applications"
import { PageHeader } from "@/components/dashboard/page-header"
import { DashboardPage } from "@/components/dashboard/page-shell"

import { getApplicationsByJob } from "@/lib/api/applications"
import { getJobById } from "@/lib/api/jobs"
import { withRedirect } from "@/lib/auth-redirect"
import { getSession } from "@/lib/core/server"

export const metadata: Metadata = {
    title: "Applicant Review — HireLoop",
}

/* Outside the component so the render itself stays pure. */
function getCurrentTime() {
    return Date.now()
}

export default async function JobApplicationsPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params

    const session = await getSession()
    const user = session?.user

    if (!user) {
        redirect(
            withRedirect("/sign-in", `/dashboard/recruiter/jobs/${id}/applications`)
        )
    }

    if (user.role !== "recruiter") {
        redirect("/dashboard")
    }

    const job = await getJobById(id).catch(() => null)

    /* Recruiters can only review applicants for their own job posts. */
    if (!job || job.postedBy !== user.id) {
        notFound()
    }

    const applications = await getApplicationsByJob(id)

    /* One clock for the whole table so relative dates stay consistent. */
    const now = getCurrentTime()

    return (
        <DashboardPage>
            <PageHeader
                breadcrumb={[
                    { label: "Manage Jobs", href: "/dashboard/recruiter/jobs" },
                    { label: job.title },
                    { label: "Applications" },
                ]}
                title="Applicants"
                description={`Review everyone who applied to ${job.title} at ${job.company}.`}
            />

            <JobApplications applications={applications} now={now} />
        </DashboardPage>
    )
}
