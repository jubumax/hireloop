"use client"

import * as React from "react"

import {
    getSystemTheme,
    THEME_STORAGE_KEY,
    type ResolvedTheme,
    type ThemeMode,
} from "@/lib/theme"

type ThemeContextValue = {
    theme: ThemeMode
    resolvedTheme: ResolvedTheme
    systemTheme: ResolvedTheme
    setTheme: (theme: ThemeMode) => void
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null)

/*
 * Small theme provider replacing `next-themes`.
 *
 * `next-themes` renders a <script> inside a Client Component, which React 19
 * warns about ("Encountered a script tag while rendering React component").
 * The no-flash init script now lives in `app/layout.tsx`, while this provider
 * owns the state and keeps the DOM in sync.
 */
export function ThemeProvider({
    children,
    defaultTheme = "system",
    storageKey = THEME_STORAGE_KEY,
}: {
    children: React.ReactNode
    defaultTheme?: ThemeMode
    storageKey?: string
}) {
    const [theme, setThemeState] = React.useState<ThemeMode>(
        () => readStoredTheme(storageKey) ?? defaultTheme
    )
    const [systemTheme, setSystemTheme] =
        React.useState<ResolvedTheme>(getSystemTheme)

    const resolvedTheme = theme === "system" ? systemTheme : theme

    const setTheme = React.useCallback(
        (nextTheme: ThemeMode) => {
            setThemeState(nextTheme)

            try {
                window.localStorage.setItem(storageKey, nextTheme)
            } catch {
                // Storage can be unavailable (private mode, blocked cookies).
            }
        },
        [storageKey]
    )

    // Keep the <html> class in sync after hydration and on theme changes.
    React.useEffect(() => {
        applyTheme(resolvedTheme)
    }, [resolvedTheme])

    // Follow the OS preference while the "system" theme is selected.
    React.useEffect(() => {
        if (theme !== "system") return

        const media = window.matchMedia("(prefers-color-scheme: dark)")
        const onChange = () => setSystemTheme(getSystemTheme())

        onChange()
        media.addEventListener("change", onChange)

        return () => media.removeEventListener("change", onChange)
    }, [theme])

    // Keep other open tabs in sync with this one.
    React.useEffect(() => {
        const onStorage = (event: StorageEvent) => {
            if (event.key !== storageKey) return
            setThemeState(readStoredTheme(storageKey) ?? defaultTheme)
        }

        window.addEventListener("storage", onStorage)

        return () => window.removeEventListener("storage", onStorage)
    }, [storageKey, defaultTheme])

    const value = React.useMemo(
        () => ({ theme, resolvedTheme, systemTheme, setTheme }),
        [theme, resolvedTheme, systemTheme, setTheme]
    )

    return (
        <ThemeContext.Provider value={value}>
            <ThemeHotkey />
            {children}
        </ThemeContext.Provider>
    )
}

export function useTheme() {
    const context = React.useContext(ThemeContext)

    if (!context) {
        throw new Error("useTheme must be used within a ThemeProvider")
    }

    return context
}

function readStoredTheme(storageKey: string): ThemeMode | null {
    try {
        const stored = window.localStorage.getItem(storageKey)

        return stored === "light" || stored === "dark" || stored === "system"
            ? stored
            : null
    } catch {
        return null
    }
}

function applyTheme(theme: ResolvedTheme) {
    const root = document.documentElement

    root.classList.remove("light", "dark")
    root.classList.add(theme)
    root.style.colorScheme = theme
}

function isTypingTarget(target: EventTarget | null) {
    if (!(target instanceof HTMLElement)) {
        return false
    }

    return (
        target.isContentEditable ||
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT"
    )
}

function ThemeHotkey() {
    const { resolvedTheme, setTheme } = useTheme()

    React.useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (event.defaultPrevented || event.repeat) {
                return
            }

            if (event.metaKey || event.ctrlKey || event.altKey) {
                return
            }

            if (event.key.toLowerCase() !== "d") {
                return
            }

            if (isTypingTarget(event.target)) {
                return
            }

            setTheme(resolvedTheme === "dark" ? "light" : "dark")
        }

        window.addEventListener("keydown", onKeyDown)

        return () => {
            window.removeEventListener("keydown", onKeyDown)
        }
    }, [resolvedTheme, setTheme])

    return null
}
