"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"

/* Shared helper for the Browse Jobs controls: copy the current query,
   apply the change, and navigate. Search and filter changes reset the page. */
export function useJobParams() {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()

    const updateParams = (
        mutate: (params: URLSearchParams) => void,
        { resetPage = true }: { resetPage?: boolean } = {}
    ) => {
        const params = new URLSearchParams(searchParams.toString())
        mutate(params)

        if (resetPage) params.delete("page")

        const query = params.toString()
        router.push(query ? `${pathname}?${query}` : pathname)
    }

    return { searchParams, updateParams }
}
