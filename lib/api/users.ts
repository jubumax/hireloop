'use server'

import { authFetch } from "../core/server";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

type PremiumStatus = { premium?: boolean; _id?: string } | null

/* Client-safe: called from Client Components such as JobDetailsHeader.
   Admin user listing lives in lib/api/admin-users.ts (server-only). */
export const getUserPremiumById = async (userId: string): Promise<PremiumStatus> => {
    try {
        const response = await fetch(`${BASE_URL}/users/${userId}/premium`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
            },
        });
        if (!response.ok) {
            throw new Error(`Could not load premium status (${response.status}).`)
        }
        const result = (await response.json()) as PremiumStatus;
        return result;

    } catch (error) {
        console.error('Error fetching user premium status:', error);
        throw error;
    }
}


export const getUsers = async() => {
    const res = await authFetch (`${BASE_URL}/users`)
    return res.json()
}
