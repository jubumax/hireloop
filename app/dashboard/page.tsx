import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Dashboard — HireLoop",
}

export default function DashboardPage() {
  return (
    <div className="p-8">
      <h1 className="font-heading text-3xl font-bold text-white">Dashboard</h1>
      <p className="mt-2 text-white/70">Placeholder — replace with the dashboard UI.</p>
    </div>
  )
}
