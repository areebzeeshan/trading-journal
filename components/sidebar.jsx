"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const nav = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/add-trade", label: "Add Trade" },
  { href: "/trades", label: "Trades List" },
  { href: "/analytics", label: "Analytics" },
  { href: "/settings", label: "Settings" },
]

export default function Sidebar() {
  const pathname = usePathname()
  return (
    <aside className="hidden md:flex w-60 shrink-0 border-r border-border bg-sidebar text-sidebar-foreground">
      <div className="flex flex-col w-full h-dvh">
        <div className="px-4 py-4 border-b border-border">
          <Link href="/dashboard" className="text-lg font-semibold text-pretty">
            Trader ERP
          </Link>
          <p className="text-xs text-muted-foreground mt-1">Journal & Analytics</p>
        </div>
        <nav className="flex-1 overflow-y-auto p-2">
          <ul className="space-y-1">
            {nav.map((item) => {
              const active = pathname?.startsWith(item.href)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "block rounded-md px-3 py-2 text-sm transition-colors",
                      active
                        ? "bg-sidebar-primary text-sidebar-primary-foreground ring-1 ring-sidebar-ring/50"
                        : "hover:bg-sidebar-accent",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
        <div className="mt-auto p-2 text-xs text-muted-foreground">
          <p className="px-2 py-2">v0 • Next.js</p>
        </div>
      </div>
    </aside>
  )
}
