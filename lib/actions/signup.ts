"use server"

import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import { updateUserRole } from "@/lib/actions/users"
import type { UserRole } from "@/lib/types/users"

/* Better Auth's admin plugin owns `role` and rejects it during sign-up
   (`FIELD_NOT_ALLOWED`). New accounts are created with the plugin's default
   "seeker" role, then this action applies the role the user picked.
   Admin is deliberately excluded: admins are promoted by an existing admin. */
const SELF_SELECTABLE_ROLES: readonly UserRole[] = ["seeker", "recruiter"]

export async function setInitialRole(role: UserRole) {
    if (!SELF_SELECTABLE_ROLES.includes(role)) {
        throw new Error("That role cannot be selected during sign-up.")
    }

    const session = await auth.api.getSession({
        headers: await headers(),
    })

    if (!session?.user) {
        throw new Error("You must be signed in to choose a role.")
    }

    // "seeker" is already the default, so there is nothing to write.
    if (role === "seeker" || session.user.role === role) {
        return
    }

    await updateUserRole(session.user.id, role)
}
