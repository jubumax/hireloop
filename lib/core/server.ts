// If user has done his payment, he would not pay twice. So this file has implemented.

import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { redirect } from "next/navigation";

export const getSession = async () => {
    "use server";
    const session = await auth.api.getSession({
        headers: await headers()
    })

    return session;
}

export const getToken = async () => {
    const session = await getSession();

    // No session (or no token) means the request cannot be authenticated.
    if (!session?.session?.token) {
        redirect("/unauthorized");
    }

    return session.session.token;
}

export const authFetch = async (api: string, init: RequestInit = {}) => {
    // getToken is async: without await the header becomes "Bearer [object Promise]",
    // which the API rejects with 401.
    const token = await getToken();

    const headers = new Headers(init.headers);
    headers.set("authorization", `Bearer ${token}`);

    return fetch(api, {
        ...init,
        headers,
    })
}

/* Same as authFetch, but for body-carrying mutations (POST/PATCH/DELETE).
   Delegates to authFetch so the token is always awaited. */
export const protectedMutation = async (api: string, method: string, data?: unknown) =>
    authFetch(api, {
        method,
        headers: data === undefined ? undefined : { 'content-type': 'application/json' },
        body: data === undefined ? null : JSON.stringify(data),
    })


    export const requireRole = async (role: string) => {
    const session = await getSession();

    if (!session || session?.user.role !== role) {
        redirect("/unauthorized");
    }

    return session;
}
