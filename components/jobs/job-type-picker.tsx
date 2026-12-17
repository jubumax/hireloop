import { JOB_TYPES } from "@/lib/constants/jobs"

import { cn } from "cn"

/* The 4-up job type radio pills from the Figma.
   Uncontrolled: submits `name=jobType` with the selected value. */
export function JobTypePicker({
    name = "jobType",
    defaultValue = "full-time",
}: {
    name?: string
    defaultValue?: string
}) {
    return (
        <div
            role="radiogroup"
            aria-label="Job Type"
            className="grid grid-cols-2 gap-2 sm:grid-cols-4"
        >
            {JOB_TYPES.map((type) => (
                <label key={type.value} className="cursor-pointer">
                    <input
                        type="radio"
                        name={name}
                        value={type.value}
                        defaultChecked={type.value === defaultValue}
                        required
                        className="peer sr-only"
                    />
                    <span
                        className={cn(
                            "flex h-11 w-full items-center justify-center rounded-xl bg-[#1E1E21] text-sm text-[#A0A0AB] transition-colors",
                            "hover:text-white",
                            "peer-checked:border peer-checked:border-[rgba(92,83,254,0.5)] peer-checked:bg-[#232327] peer-checked:text-white",
                            "peer-focus-visible:ring-2 peer-focus-visible:ring-[#5C53FE]/40"
                        )}
                    >
                        {type.label}
                    </span>
                </label>
            ))}
        </div>
    )
}
