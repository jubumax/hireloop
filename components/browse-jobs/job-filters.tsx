"use client"

import { useJobParams } from "@/components/browse-jobs/use-job-params"

import type { JobFilterGroup } from "@/lib/types/jobs"

/* Sidebar filters from the Figma. Groups and counts are built from the jobs
   on the server; every selection is written to the URL as a search param. */
export function JobFilters({ groups }: { groups: JobFilterGroup[] }) {
    const { searchParams, updateParams } = useJobParams()

    const isSelected = (group: JobFilterGroup, value: string) =>
        group.multiple
            ? searchParams.getAll(group.name).includes(value)
            : searchParams.get(group.name) === value

    const handleChange = (
        group: JobFilterGroup,
        value: string,
        checked: boolean
    ) => {
        updateParams((params) => {
            if (group.multiple) {
                // Keep every other value, then re-add the toggled one.
                const values = params
                    .getAll(group.name)
                    .filter((item) => item !== value)

                if (checked) values.push(value)

                params.delete(group.name)
                values.forEach((item) => params.append(group.name, item))
            } else if (checked) {
                params.set(group.name, value)
            }
        })
    }

    /* Clicking the selected radio clears it, so a single filter can be removed. */
    const handleClick = (
        group: JobFilterGroup,
        value: string,
        selected: boolean,
        event: React.MouseEvent<HTMLInputElement>
    ) => {
        if (group.multiple || !selected) return

        event.preventDefault()
        updateParams((params) => params.delete(group.name))
    }

    return (
        <aside className="h-fit rounded-xl border border-white/[0.07] bg-[#141418] p-6 shadow-[0px_1px_2px_rgba(0,0,0,0.35),inset_0px_1px_0px_rgba(255,255,255,0.035)]">
            <h2 className="text-[22px] font-semibold leading-7 tracking-[-0.02em] text-[#EDEDEF]">
                Filters
            </h2>

            <div className="mt-6 flex flex-col gap-6">
                {groups.map((group) => (
                    <fieldset key={group.name} className="flex flex-col gap-4">
                        <legend className="text-base font-semibold leading-[27px] text-[#EDEDEF]">
                            {group.title}
                        </legend>

                        <div className="flex flex-col">
                            {group.options.map((option) => {
                                const selected = isSelected(
                                    group,
                                    option.value
                                )

                                return (
                                    <label
                                        key={option.value}
                                        className="flex cursor-pointer items-center gap-3 py-1"
                                    >
                                        <input
                                            type={
                                                group.multiple
                                                    ? "checkbox"
                                                    : "radio"
                                            }
                                            name={group.name}
                                            value={option.value}
                                            checked={selected}
                                            onChange={(event) =>
                                                handleChange(
                                                    group,
                                                    option.value,
                                                    event.currentTarget.checked
                                                )
                                            }
                                            onClick={(event) =>
                                                handleClick(
                                                    group,
                                                    option.value,
                                                    selected,
                                                    event
                                                )
                                            }
                                            className="peer sr-only"
                                        />

                                        {/* Custom box: dark by default, white + check when selected */}
                                        <span
                                            aria-hidden="true"
                                            className="relative flex size-5 shrink-0 items-center justify-center rounded border border-white/[0.07] bg-[#1A1A1F] transition-colors after:hidden after:size-2 after:-translate-y-px after:rotate-45 after:border-r-2 after:border-b-2 after:border-[#0B0B0C] after:content-[''] peer-checked:border-white peer-checked:bg-white peer-checked:after:block peer-focus-visible:ring-2 peer-focus-visible:ring-[#5C53FE]/50"
                                        />

                                        <span className="text-[13px] font-medium leading-5 text-[#A0A0AB]">
                                            {option.label}
                                        </span>

                                        <span className="ml-auto text-xs leading-5 text-[#6E6E78]">
                                            {option.count}
                                        </span>
                                    </label>
                                )
                            })}
                        </div>
                    </fieldset>
                ))}
            </div>
        </aside>
    )
}
