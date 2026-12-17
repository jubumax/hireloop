'use client'

import { usePathname } from 'next/navigation'

export default function Loading() {
    const pathname = usePathname()
    const name = pathname.split('/')[1]?.replace(/-/g, ' ') || 'home'

    return (
        <div className="mx-auto max-w-6xl p-6">
            <p className="mb-4 capitalize text-gray-500">Loading {name}...</p>
            <div className="animate-pulse space-y-4">
                <div className="h-8 w-1/3 rounded bg-gray-300" />
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-48 rounded bg-gray-300" />
                    ))}
                </div>
            </div>
        </div>
    )
}