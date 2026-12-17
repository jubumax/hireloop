import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

import { cn } from "cn"

/* Shared field styling from the Figma (inputs: #1E1E21, h-11, rounded-xl) */
export const inputClass =
    "h-11 rounded-xl border-transparent bg-[#1E1E21] px-4 text-sm text-white placeholder:text-white/40 dark:bg-[#1E1E21] hover:border-transparent focus-visible:border-[#5C53FE] focus-visible:ring-[#5C53FE]/40"

export const textareaClass =
    "min-h-32 rounded-xl border-transparent bg-[#1E1E21] px-4 py-3 text-sm leading-[22px] text-white placeholder:text-white/40 dark:bg-[#1E1E21] focus-visible:border-[#5C53FE] focus-visible:ring-[#5C53FE]/40"

export const selectTriggerClass = cn(inputClass, "w-full justify-between")
export const selectContentClass = "bg-[#1E1E21] text-white"

/* Label + control wrapper */
export function FormField({
    label,
    name,
    children,
}: {
    label: string
    name: string
    children: React.ReactNode
}) {
    return (
        <div className="flex flex-col gap-1.5">
            <Label htmlFor={name} className="text-sm font-medium text-zinc-100">
                {label}
            </Label>
            {children}
        </div>
    )
}

/* Card section with the violet dot heading */
export function FormSection({
    title,
    children,
}: {
    title: string
    children: React.ReactNode
}) {
    return (
        <section className="flex w-full flex-col gap-5 rounded-2xl bg-[#151516] p-6">
            <h2 className="flex items-center gap-2.5 text-base font-medium leading-6 text-white">
                <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-[#5C53FE]" />
                {title}
            </h2>
            {children}
        </section>
    )
}

/* Uncontrolled shadcn Select that submits through a hidden input */
export function FormSelect({
    name,
    defaultValue,
    options,
}: {
    name: string
    defaultValue?: string
    options: readonly string[]
}) {
    return (
        <Select name={name} defaultValue={defaultValue}>
            <SelectTrigger className={selectTriggerClass}>
                <SelectValue />
            </SelectTrigger>
            <SelectContent className={selectContentClass}>
                {options.map((option) => (
                    <SelectItem key={option} value={option}>
                        {option}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    )
}

/* Uncontrolled textarea with the shared styling */
export function FormTextarea({
    className,
    ...props
}: React.ComponentProps<typeof Textarea>) {
    return <Textarea className={cn(textareaClass, className)} {...props} />
}

/* Uncontrolled input with the shared styling */
export function FormInput({
    className,
    ...props
}: React.ComponentProps<typeof Input>) {
    return <Input className={cn(inputClass, className)} {...props} />
}
