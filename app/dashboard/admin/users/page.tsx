import type { Metadata } from "next"

import { redirect } from "next/navigation"

import { ManageUsers } from "@/components/admin/manage-users"
import { PageHeader } from "@/components/dashboard/page-header"
import { DashboardPage } from "@/components/dashboard/page-shell"

import { getUsers } from "@/lib/api/admin-users"
import { withRedirect } from "@/lib/auth-redirect"
import { getSession } from "@/lib/core/server"

export const metadata: Metadata = {
    title: "User Management — HireLoop",
}

/* Outside the component so the render itself stays pure. */
function getCurrentTime() {
    return Date.now()
}

export default async function AdminUsersPage() {
    const session = await getSession()
    const user = session?.user

    if (!user) {
        redirect(withRedirect("/sign-in", "/dashboard/admin/users"))
    }

    if (user.role !== "admin") {
        redirect("/dashboard")
    }

    const { users, total } = await getUsers()

    return (
        <DashboardPage>
            <PageHeader
                breadcrumb={[
                    { label: "Admin", href: "/dashboard/admin" },
                    { label: "User Management" },
                ]}
                title="User Management"
                description="Search, filter, and control the roles of everyone on HireLoop."
            />

            <ManageUsers users={users} total={total} now={getCurrentTime()} />
        </DashboardPage>
    )
}
