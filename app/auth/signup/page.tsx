"use client"

import type React from "react"

import { useState } from "react"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Wallet, ArrowLeft } from "lucide-react"

export default function SignupPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    if (password !== confirmPassword) {
      setError("Passwords do not match")
      setLoading(false)
      return
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters")
      setLoading(false)
      return
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      if (data.user) {
        await supabase.from("user_settings").insert({
          user_id: data.user.id,
          currency: "EUR",
          language: "en",
          date_format: "DD.MM.YYYY",
          first_day_of_week: 1,
          notifications_enabled: true,
        })
      }
      setSuccess(true)
      setTimeout(() => {
        window.location.href = "/"
      }, 2000)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-[var(--color-background)] flex items-center justify-center p-4">
        <div className="bg-[var(--color-surface)] rounded-2xl p-8 border border-[var(--color-border)] max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full bg-[var(--color-income)]/20 flex items-center justify-center mx-auto mb-4">
            <Wallet className="w-8 h-8 text-[var(--color-income)]" />
          </div>
          <h2 className="text-xl font-bold text-[var(--color-foreground)] mb-2">Account Created!</h2>
          <p className="text-[var(--color-muted)]">Redirecting to your dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[var(--color-background)] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[var(--color-muted)] hover:text-[var(--color-foreground)] mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back to Home</span>
        </Link>

        <div className="bg-[var(--color-surface)] rounded-2xl p-8 border border-[var(--color-border)]">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-[var(--color-primary)]/20 flex items-center justify-center">
              <Wallet className="w-6 h-6 text-[var(--color-primary)]" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[var(--color-foreground)]">Get Started</h1>
              <p className="text-sm text-[var(--color-muted)]">Create your account</p>
            </div>
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-[var(--color-foreground)] mb-2 block">Email</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                className="w-full"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-[var(--color-foreground)] mb-2 block">Password</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full"
              />
              <p className="text-xs text-[var(--color-muted)] mt-1">At least 6 characters</p>
            </div>

            <div>
              <label className="text-sm font-medium text-[var(--color-foreground)] mb-2 block">Confirm Password</label>
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full"
              />
            </div>

            {error && (
              <div className="text-sm text-[var(--color-expense)] bg-[var(--color-expense)]/10 px-3 py-2 rounded-lg">
                {error}
              </div>
            )}

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Creating account..." : "Create Account"}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-[var(--color-muted)]">
              Already have an account?{" "}
              <Link href="/auth/login" className="text-[var(--color-primary)] hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
