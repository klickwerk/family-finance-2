"use client"

import { Home, LayoutDashboard as LayoutBoard, Inbox, Wallet, Settings } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

export function BottomNav() {
  const pathname = usePathname()

  if (pathname.startsWith("/auth")) {
    return null
  }

  const links = [
    { href: "/", icon: Home, label: "Home" },
    { href: "/board", icon: LayoutBoard, label: "Board" },
    { href: "/inbox", icon: Inbox, label: "Inbox" },
    { href: "/budgets", icon: Wallet, label: "Budgets" },
    { href: "/settings", icon: Settings, label: "Settings" },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[var(--color-surface)] border-t border-[var(--color-border)] z-50">
      <div className="max-w-screen-xl mx-auto px-4">
        <div className="flex items-center justify-around h-16">
          {links.map((link) => {
            const Icon = link.icon
            const isActive = pathname === link.href

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                  isActive
                    ? "text-[var(--color-primary)]"
                    : /* Brighter inactive state for better visibility */
                      "text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-medium">{link.label}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
