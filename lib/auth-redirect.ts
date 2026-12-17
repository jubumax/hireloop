/*
 * Post-auth redirects must stay on this site. Only accept a path that starts
 * with a single "/" so a crafted ?redirectTo= can't send users off-site.
 */
export function getSafeRedirect(
    value: string | null | undefined,
    fallback = "/"
) {
    if (!value) return fallback
    if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
        return fallback
    }

    return value
}

/* Adds ?redirectTo= to an auth page link when there is somewhere to return to. */
export function withRedirect(path: string, redirectTo: string) {
    return redirectTo === "/"
        ? path
        : `${path}?redirectTo=${encodeURIComponent(redirectTo)}`
}
