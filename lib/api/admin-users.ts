import { headers } from "next/headers"

import { auth } from "../auth"
import type { ManagedUser, UserRole } from "../types/users"

/* Server-only helpers for the admin Users Management page.
   This module uses next/headers, so never import it from a Client Component. */

/* Better Auth stores the default role as "seeker"; older accounts may have
   no role field at all, so fall back to the default here. */
function normalizeRole(role?: string | null): UserRole {
    return role === "admin" || role === "recruiter" ? role : "seeker"
}

function normalizeDate(value: Date | string): string {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? new Date(0).toISOString() : date.toISOString()
}

/* Admin-only: every registered user, newest first. */
export const getUsers = async (): Promise<{
    users: ManagedUser[]
    total: number
}> => {
    const result = await auth.api.listUsers({
        query: {
            sortBy: "createdAt",
            sortDirection: "desc",
            limit: 100,
        },
        // This endpoint requires the admin session cookies.
        headers: await headers(),
    })

    return {
        total: result.total ?? result.users.length,
        users: result.users.map((user) => ({
            id: user.id,
            name: user.name?.trim() || user.email.split("@")[0],
            email: user.email,
            role: normalizeRole(user.role),
            emailVerified: Boolean(user.emailVerified),
            banned: Boolean(user.banned),
            createdAt: normalizeDate(user.createdAt),
        })),
    }
}
