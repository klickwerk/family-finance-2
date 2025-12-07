"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { useRouter, usePathname } from "next/navigation"
import { Loader2 } from "lucide-react"

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [loading, setLoading] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)

  useEffect(() => {
    checkAuth()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setAuthenticated(!!session)
      if (session && pathname.startsWith("/auth")) {
        router.push("/")
      } else if (!session && !pathname.startsWith("/auth")) {
        router.push("/auth/login")
      }
    })

    return () => subscription.unsubscribe()
  }, [router, pathname])

  const checkAuth = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    setAuthenticated(!!user)
    setLoading(false)

    if (user && pathname.startsWith("/auth")) {
      router.push("/")
    } else if (!user && !pathname.startsWith("/auth")) {
      router.push("/auth/login")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-background)]">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--color-primary)]" />
      </div>
    )
  }

  if (!authenticated && !pathname.startsWith("/auth")) {
    return null
  }

  return <>{children}</>
}
