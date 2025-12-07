"use client"

import type React from "react"
import { BottomNav } from "@/components/bottom-nav"
import { DataLoader } from "@/components/data-loader"
import { AuthGuard } from "@/components/auth-guard"
import { FloatingActionButton } from "@/components/floating-action-button"
import { GlobalSearch } from "@/components/global-search"
import { usePathname } from "next/navigation"
import { useEffect } from "react"

function LayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isAuthPage = pathname?.startsWith("/auth")

  return (
    <>
      <DataLoader />
      <GlobalSearch />
      {children}
      {!isAuthPage && <BottomNav />}
      {!isAuthPage && <FloatingActionButton />}
    </>
  )
}

export function ClientLayout({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    document.documentElement.classList.add("dark")
  }, [])

  return (
    <AuthGuard>
      <LayoutContent>{children}</LayoutContent>
    </AuthGuard>
  )
}
