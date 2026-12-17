import { notFound } from "next/navigation"

import { SiteNavbar } from "@/components/site-navbar"
import { JobCompanySidebar } from "@/components/browse-jobs/job-company-sidebar"
import { JobContent } from "@/components/browse-jobs/job-content"
import { JobDetailsHeader } from "@/components/browse-jobs/job-details-header"
import { JobMetaGrid } from "@/components/browse-jobs/job-meta-grid"

import { getJob } from "@/lib/api/jobs"

export default async function JobDetailsPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params
    const job = await getJob(id)

    if (!job) notFound()

    return (
        <div className="min-h-svh bg-[#08080A]">
            <SiteNavbar />

            <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 pt-4 pb-16 md:px-6">
                <JobDetailsHeader job={job} />

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_397px]">
                    <div className="flex min-w-0 flex-col gap-6">
                        <JobMetaGrid job={job} />
                        <JobContent job={job} />
                    </div>

                    <JobCompanySidebar job={job} />
                </div>
            </main>
        </div>
    )
}