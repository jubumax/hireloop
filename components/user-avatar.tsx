import { UserRoundIcon } from "lucide-react"

import { cn } from "cn"

/*
 * Avatar used by the site navbar and the dashboard sidebar.
 * Shows the user's picture when a URL exists, otherwise a neutral
 * placeholder. A plain <img> is used because upload URLs are unknown at
 * build time (next/image needs every remote host in next.config.ts).
 */
export function UserAvatar({
    src,
    name,
    className,
}: {
    src?: string | null
    name?: string | null
    className?: string
}) {
    const url = src?.trim()

    if (url) {
        return (
            // eslint-disable-next-line @next/next/no-img-element -- user-supplied URL
            <img
                src={url}
                alt={name ? `${name}'s profile picture` : "Profile picture"}
                className={cn(
                    "size-9 shrink-0 rounded-full border border-white/15 object-cover",
                    className
                )}
            />
        )
    }

    return (
        <span
            aria-label="No profile picture"
            className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#2A2A31] text-[#A0A0AB]",
                className
            )}
        >
            <UserRoundIcon className="size-4" aria-hidden="true" />
        </span>
    )
}
