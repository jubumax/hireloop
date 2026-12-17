import { SiteNavbar } from "@/components/site-navbar"
import { Hero } from "@/components/home/hero"

export default function Page() {
  return (
    <div className="bg-[#0b0b0c]">
      <SiteNavbar />
      <main>
        <Hero />
      </main>
    </div>
  )
}
