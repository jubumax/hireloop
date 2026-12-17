"use client"

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar"
import { useSession } from "@/lib/auth-client"
import { getUserImageUrl } from "@/lib/user-image"
import { UserAvatar } from "@/components/user-avatar"
import {
    ArrowLeftIcon,
    BookmarkIcon,
    BriefcaseBusinessIcon,
    BriefcaseIcon,
    Building2Icon,
    CreditCardIcon,
    FileTextIcon,
    LayoutDashboardIcon,
    PlusCircle,
    SettingsIcon,
    UsersIcon,
    WalletIcon,
    type LucideIcon,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

export type DashboardRole = "seeker" | "recruiter" | "admin"

/* Friendly labels for the role shown in the sidebar header. */
const ROLE_LABELS: Record<DashboardRole, string> = {
    seeker: "Job Seeker",
    recruiter: "Recruiter",
    admin: "Admin",
}

export type MenuItem = {
    id: string
    name: string
    url: string
    icon: LucideIcon
}

/* Menu items per role, from the dashboard sidebars in the Figma
   ("Hireloop 2.0" page, Nav · * instances):
     Seeker:    Dashboard, Jobs, Saved Jobs, Applications, Billing, Settings
     Recruiter: Dashboard, My Company, Manage Jobs, Applications, Settings
     Admin:     Dashboard, Users, Companies, Jobs, Payments, Settings */
export const menuItemsByRole: Record<DashboardRole, MenuItem[]> = {
    seeker: [
        { id: "dashboard", name: "Dashboard", url: "/dashboard", icon: LayoutDashboardIcon },
        { id: "jobs", name: "Jobs", url: "/dashboard/seeker/jobs", icon: BriefcaseIcon },
        { id: "saved-jobs", name: "Saved Jobs", url: "/dashboard/seeker/saved-jobs", icon: BookmarkIcon },
        { id: "applications", name: "Applications", url: "/dashboard/seeker/applications", icon: FileTextIcon },
        { id: "billing", name: "Billing", url: "/dashboard/seeker/billing", icon: CreditCardIcon },
        { id: "settings", name: "Settings", url: "/dashboard/seeker/settings", icon: SettingsIcon },
    ],
    recruiter: [
        { id: "dashboard", name: "Dashboard", url: "/dashboard", icon: LayoutDashboardIcon },
        { id: "my-company", name: "My Company", url: "/dashboard/recruiter/my-company", icon: Building2Icon },
        { id: "manage-jobs", name: "Manage Jobs", url: "/dashboard/recruiter/jobs", icon: BriefcaseBusinessIcon },
        { id: "add-job", name: "Add Job", url: "/dashboard/recruiter/jobs/new", icon: PlusCircle },
        { id: "applications", name: "Applications", url: "/dashboard/recruiter/applications", icon: FileTextIcon },
        { id: "settings", name: "Settings", url: "/dashboard/recruiter/settings", icon: SettingsIcon },
    ],
    admin: [
        { id: "dashboard", name: "Dashboard", url: "/dashboard", icon: LayoutDashboardIcon },
        { id: "users", name: "Users", url: "/dashboard/admin/users", icon: UsersIcon },
        { id: "companies", name: "Companies", url: "/dashboard/admin/companies", icon: Building2Icon },
        { id: "jobs", name: "Jobs", url: "/dashboard/admin/jobs", icon: BriefcaseIcon },
        { id: "payments", name: "Payments", url: "/dashboard/admin/payments", icon: WalletIcon },
        { id: "settings", name: "Settings", url: "/dashboard/admin/settings", icon: SettingsIcon },
    ],
}


export function DashBoardSidebar() {

    const { data: session } = useSession();
    const pathname = usePathname();
    const role = (session?.user?.role || 'seeker') as DashboardRole;

    return (
        <Sidebar>
            <SidebarHeader className="gap-3 border-b border-white/[0.07] p-3">
                {/* Quick way back to the public site from any dashboard. */}
                <Link
                    href="/"
                    className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] font-medium text-[#A0A0AB] transition-colors hover:bg-[#1A1A1F] hover:text-white"
                >
                    <ArrowLeftIcon className="size-4" aria-hidden="true" />
                    Back to Home
                </Link>

                {/* Signed-in account: picture, name and role. */}
                <div className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#141418] px-3 py-2.5">
                    <UserAvatar
                        src={getUserImageUrl(session?.user)}
                        name={session?.user?.name}
                    />

                    <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#EDEDEF]">
                            {session?.user?.name ?? "Account"}
                        </p>
                        <p className="truncate text-[11px] font-medium tracking-[0.06em] text-[#A0A0AB] uppercase">
                            {ROLE_LABELS[role]}
                        </p>
                    </div>
                </div>
            </SidebarHeader>
            <SidebarContent>
                <SidebarGroup />
                <SidebarGroup />

                <SidebarGroup>
                    <SidebarMenu>
                        {
                            menuItemsByRole[role].map((item) => {
                                const isActive =
                                    item.url === "/dashboard"
                                        ? pathname === item.url
                                        : pathname.startsWith(item.url)

                                return (
                                    <SidebarMenuItem key={item.id}>
                                        <SidebarMenuButton
                                            render={<Link href={item.url} />}
                                            isActive={isActive}
                                            className="text-[#A0A0AB] hover:bg-[#1A1A1F] hover:text-white data-active:bg-[#222228] data-active:text-white"
                                        >
                                            <item.icon />
                                            <span>{item.name}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                )
                            })
                        }
                    </SidebarMenu>
                </SidebarGroup>

            </SidebarContent>
            <SidebarFooter />
        </Sidebar>
    )
}
