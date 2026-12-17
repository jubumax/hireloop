import type { ReactNode } from "react"

import { SiteLogo } from "@/components/site-navbar"

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-[#0b0b0c]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[480px]"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgb(143 136 255 / 0.4) 1px, transparent 1.5px)",
          backgroundSize: "120px 110px",
          maskImage:
            "radial-gradient(ellipse 75% 90% at 50% 0%, black 25%, transparent 100%)",
        }}
      />
      <header className="relative z-10 flex items-center justify-center px-6 pt-10">
        <SiteLogo className="h-10 w-139" />
      </header>
      <main className="relative z-10 flex grow flex-col items-center justify-center px-6 py-10">
        {children}
      </main>
      <footer className="relative z-10 px-6 pb-8 text-center text-sm text-white/50">
        © 2026 HireLoop. All rights reserved.
      </footer>
    </div>
  )
}
