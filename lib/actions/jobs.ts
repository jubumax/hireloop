"use server"

import { authFetch } from "@/lib/core/server"

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

type JobApiResponse = {
    insertedId?: string
    deletedCount?: number
    message?: string
    code?: string
    [key: string]: unknown
}

/* Mutations run on the server through authFetch, because the session token
   lives in an httpOnly cookie and the Express API expects a Bearer token.
   Results are returned (not thrown) so the client can read the API message. */

export type MutateJobResult =
    | { ok: true; data: JobApiResponse }
    | { ok: false; code?: string; message: string }

export async function createJob(
    data: Record<string, unknown>
): Promise<MutateJobResult> {
    const res = await authFetch(`${BASE_URL}/jobs`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
    });

    const body = (await res.json().catch(() => null)) as JobApiResponse | null

    if (!res.ok) {
        return {
            ok: false,
            code: body?.code,
            message: body?.message ?? `Failed to create job (${res.status})`,
        }
    }

    return { ok: true, data: body ?? {} }
}

export async function deleteJob(jobId: string): Promise<MutateJobResult> {
    const res = await authFetch(`${BASE_URL}/jobs/${jobId}`, {
        method: "DELETE",
    });

    const body = (await res.json().catch(() => null)) as JobApiResponse | null

    if (!res.ok) {
        return {
            ok: false,
            message: body?.message ?? `Failed to delete job (${res.status})`,
        }
    }

    return { ok: true, data: body ?? {} }
}
