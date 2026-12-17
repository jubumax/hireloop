import Link from "next/link"

import { Button } from "@/components/ui/button"

import { cn } from "cn"

const primaryButtonClass =
    "h-10 gap-1 rounded-xl bg-[#5C53FE] px-5 text-sm font-bold text-white shadow-[0px_2px_4px_-2px_rgba(0,0,0,0.1),0px_4px_6px_-1px_rgba(0,0,0,0.1)] hover:bg-[#4941E6]"

/* The violet brand button. Renders a link when `href` is given,
   otherwise a plain submit/action button. */
export function PrimaryButton({
    href,
    className,
    children,
    ...props
}: React.ComponentProps<typeof Button> & { href?: string }) {
    if (href) {
        return (
            <Button
                render={<Link href={href} />}
                nativeButton={false}
                className={cn(primaryButtonClass, className)}
                {...props}
            >
                {children}
            </Button>
        )
    }

    return (
        <Button className={cn(primaryButtonClass, className)} {...props}>
            {children}
        </Button>
    )
}
