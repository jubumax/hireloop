import type { ApplicationStatus } from "@/lib/types/jobs"

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

type UpdateApplicationResponse = {
    matchedCount?: number
    modifiedCount?: number
    message?: string
}

export const updateApplicationStatus = async (
    id: string,
    data: { status: ApplicationStatus }
): Promise<UpdateApplicationResponse> => {
    const response = await fetch(`${BASE_URL}/applications/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
    });

    const body = (await response.json().catch(() => null)) as
        | UpdateApplicationResponse
        | null

    if (!response.ok) {
        throw new Error(
            body?.message ?? `Failed to update application (${response.status})`
        )
    }

    return body ?? {}
}
