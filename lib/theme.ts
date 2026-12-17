export type ThemeMode = "light" | "dark" | "system"
export type ResolvedTheme = "light" | "dark"

export const THEME_STORAGE_KEY = "theme"
export const THEME_MEDIA_QUERY = "(prefers-color-scheme: dark)"

export function getSystemTheme(): ResolvedTheme {
    if (typeof window === "undefined") return "light"
    return window.matchMedia(THEME_MEDIA_QUERY).matches ? "dark" : "light"
}

/*
 * Runs in <head> before the first paint so the saved theme is applied
 * without a flash. Mirrors the logic in `theme-provider.tsx`.
 */
export function getThemeInitScript() {
    return `(function(){try{var m=window.matchMedia("${THEME_MEDIA_QUERY}").matches?"dark":"light",s=localStorage.getItem("${THEME_STORAGE_KEY}"),r=s==="light"||s==="dark"?s:m,e=document.documentElement;e.classList.remove("light","dark");e.classList.add(r);e.style.colorScheme=r}catch(e){}})()`
}
