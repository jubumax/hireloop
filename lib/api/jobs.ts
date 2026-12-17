'use server'

// [Create for data mutation - create / modify / delete]

import { protectedMutation } from "../core/server";
import { JobFormData, JobRow } from "../types/jobs";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export const getJobs = async(query = ''): Promise<JobRow[]> => {
    const res = await fetch(`${BASE_URL}/jobs?${query}`);
    return res.json();
}

/* Count used by the recruiter job-post limit. */
export const getJobCount = async (query = ''): Promise<number> => {
    const res = await fetch(`${BASE_URL}/jobs/count?${query}`, {
        cache: "no-store",
    });

    if (!res.ok) {
        throw new Error(`Could not load job count (${res.status})`);
    }

    const data = (await res.json()) as { count?: number };
    return data.count ?? 0;
}

/* The API has no single-job endpoint yet, so look the job up in the list. */
export const getJob = async (id: string): Promise<JobRow | undefined> => {
    const jobs = await getJobs();
    return jobs.find((job) => job._id === id);
}

export const getJobById = async (jobId: string): Promise<JobRow | null> => {
    const res = await fetch(`${BASE_URL}/jobs/${jobId}`);

    if (!res.ok) return null;

    return res.json()
}


export const createJob = async (data: JobFormData) => {
    const api = `${BASE_URL}/jobs`
    const res = await protectedMutation(api, "POST", data)
    return res.json()
}

export const deleteJob = async (jobId: string) => {
    const res = await fetch(`${BASE_URL}/jobs/${jobId}`, {
        method: "DELETE",
    })
    return res.json()
}