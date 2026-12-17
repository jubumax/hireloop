import Link from "next/link"

import { ChevronRightIcon } from "lucide-react"

import { cn } from "cn"

export type BreadcrumbItem = {
    label: string
    href?: string
}

/* Breadcrumb + page heading, used by every dashboard page.
   `separator` adds the bottom border used on the form pages. */
export function PageHeader({
    breadcrumb,
    title,
    description,
    actions,
    separator = false,
}: {
    breadcrumb: BreadcrumbItem[]
    title?: string
    description?: string
    actions?: React.ReactNode
    separator?: boolean
}) {
    return (
        <header className="flex flex-col gap-6">
            <div
                className={cn(
                    "flex flex-wrap items-center justify-between gap-4",
                    separator && "border-b border-[rgba(42,42,43,0.4)] pb-6"
                )}
            >
                <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px]">
                    {breadcrumb.map((item, index) => {
                        const isLast = index === breadcrumb.length - 1

                        return (
                            <span key={item.label} className="flex items-center gap-2">
                                {item.href && !isLast ? (
                                    <Link
                                        href={item.href}
                                        className="text-[#A0A0AB] transition-colors hover:text-white"
                                    >
                                        {item.label}
                                    </Link>
                                ) : (
                                    <span
                                        className={cn(
                                            isLast
                                                ? "font-medium text-[#C3C0FF]"
                                                : "text-[#A0A0AB]"
                                        )}
                                    >
                                        {item.label}
                                    </span>
                                )}

                                {!isLast && (
                                    <ChevronRightIcon
                                        className="size-3 text-[#A0A0AB]"
                                        aria-hidden="true"
                                    />
                                )}
                            </span>
                        )
                    })}
                </nav>
            </div>

            {(title || description || actions) && (
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-col gap-1.5">
                        {title && (
                            <h1 className="text-[32px] font-medium leading-[42px] tracking-[-0.02em] text-white">
                                {title}
                            </h1>
                        )}
                        {description && (
                            <p className="text-[13px] leading-[22px] text-[#A0A0AB]">
                                {description}
                            </p>
                        )}
                    </div>

                    {actions}
                </div>
            )}
        </header>
    )
}
