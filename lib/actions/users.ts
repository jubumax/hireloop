'use server'

import type { UserRole } from "@/lib/types/users"
import { protectedMutation } from "../core/server";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

type UpdateUserRoleResponse = {
    matchedCount?: number
    modifiedCount?: number
    message?: string
}

export const updateUserRole = async (
    userId: string,
    role: UserRole
): Promise<UpdateUserRoleResponse> => {

    const api = `${BASE_URL}/users/${userId}/role`;
    const response = await protectedMutation(api, "PATCH", {role})

    const body = (await response.json().catch(() => null)) as
        | UpdateUserRoleResponse
        | null

    if (!response.ok) {
        throw new Error(
            body?.message ?? `Failed to update role (${response.status})`
        )
    }

    return body ?? {}
}
