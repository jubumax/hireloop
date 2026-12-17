'use server'

import { authFetch, protectedMutation } from "../core/server";
import type { JobApplication } from "../types/jobs";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

/*
 * GET /applications accepts ?jobId=, ?userId= and ?email= filters.
 * The API returns the newest applications first.
 */
export const getApplications = async (
    query = ""
): Promise<JobApplication[]> => {
    const api = `${BASE_URL}/applications${query}`
    const res = await authFetch(api);

    if (!res.ok) {
        throw new Error(`Could not load applications (${res.status})`);
    }

    return res.json();
};

/* Applications for one job, used by the recruiter review page. */
export const getApplicationsByJob = async (jobId: string) =>
    getApplications(`?jobId=${encodeURIComponent(jobId)}`);

export const getApplicationsCount = async (
    query = ""
): Promise<{ count: number }> => {
    const res = await fetch(`${BASE_URL}/applications/count${query}`);

    return res.json();
};

/* Runs on the server so the httpOnly session token can be sent as a Bearer
   header. The API message is returned (not thrown) so the toast can show it,
   e.g. "You have already applied to this job." on a 409. */
export type CreateApplicationResult =
    | { ok: true; insertedId?: string }
    | { ok: false; message: string }

export const createApplication = async (
    data: JobApplication
): Promise<CreateApplicationResult> => {
    const api = `${BASE_URL}/applications`
    const res = await protectedMutation(api, "POST", data)

    const body = (await res.json().catch(() => null)) as
        | { insertedId?: string; message?: string }
        | null

    if (!res.ok) {
        return {
            ok: false,
            message: body?.message ?? `Failed to apply (${res.status})`,
        }
    }

    return { ok: true, insertedId: body?.insertedId }
};
