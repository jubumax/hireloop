import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { MyApplications } from "@/components/applications/my-applications"
import { DashboardPage } from "@/components/dashboard/page-shell"

import { getApplications } from "@/lib/api/applications"
import { getSession } from "@/lib/core/server"
import { withRedirect } from "@/lib/auth-redirect"

export const metadata: Metadata = {
    title: "My Applications — HireLoop",
}

/* Outside the component so the render itself stays pure. */
function getCurrentTime() {
    return Date.now()
}

export default async function SeekerApplicationsPage() {
    const session = await getSession()
    const user = session?.user

    if (!user) {
        redirect(withRedirect("/sign-in", "/dashboard/seeker/applications"))
    }

    /* Real rows from the `applications` collection, newest first.
       The GET is authenticated server-side, so the httpOnly session token
       is sent as a Bearer header. */
    const applications = await getApplications(
        `?userId=${encodeURIComponent(user.id)}`
    )

    return (
        <DashboardPage className="bg-[#0E0E11] p-8">
            <MyApplications applications={applications} now={getCurrentTime()} />
        </DashboardPage>
    )
}
