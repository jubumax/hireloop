import { cn } from "cn"

/* The outer wrapper every dashboard page shares:
   dark surface, page padding, consistent vertical rhythm. */
export function DashboardPage({
    className,
    ...props
}: React.ComponentProps<"div">) {
    return (
        <div
            className={cn(
                "flex w-full flex-col gap-6 bg-[#131314] p-6",
                className
            )}
            {...props}
        />
    )
}
