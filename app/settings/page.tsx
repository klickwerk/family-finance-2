"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { User, Mail, Lock, Globe, DollarSign, Calendar, Bell, LogOut, Loader2 } from "lucide-react"

export default function SettingsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [settings, setSettings] = useState({
    currency: "EUR",
    language: "en",
    dateFormat: "DD.MM.YYYY",
    firstDayOfWeek: 1,
    notificationsEnabled: true,
  })
  const [email, setEmail] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    loadUserData()
  }, [])

  const loadUserData = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      router.push("/auth/login")
      return
    }

    setUser(user)
    setEmail(user.email || "")

    const { data: settingsData } = await supabase.from("user_settings").select("*").eq("user_id", user.id).single()

    if (settingsData) {
      setSettings({
        currency: settingsData.currency,
        language: settingsData.language,
        dateFormat: settingsData.date_format,
        firstDayOfWeek: settingsData.first_day_of_week,
        notificationsEnabled: settingsData.notifications_enabled,
      })
    }

    setLoading(false)
  }

  const updateSettings = async () => {
    if (!user) return

    setMessage("")
    setError("")

    const { error } = await supabase
      .from("user_settings")
      .update({
        currency: settings.currency,
        language: settings.language,
        date_format: settings.dateFormat,
        first_day_of_week: settings.firstDayOfWeek,
        notifications_enabled: settings.notificationsEnabled,
      })
      .eq("user_id", user.id)

    if (error) {
      setError("Failed to update settings")
    } else {
      setMessage("Settings updated successfully")
    }
  }

  const updatePassword = async () => {
    setMessage("")
    setError("")

    if (!newPassword || newPassword.length < 6) {
      setError("Password must be at least 6 characters")
      return
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match")
      return
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    })

    if (error) {
      setError(error.message)
    } else {
      setMessage("Password updated successfully")
      setNewPassword("")
      setConfirmPassword("")
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/auth/login")
    router.refresh()
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen px-4 pt-8 pb-24">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-foreground mb-8">Settings</h1>

        {message && <div className="mb-4 text-sm text-green-500 bg-green-500/10 px-4 py-3 rounded-lg">{message}</div>}

        {error && <div className="mb-4 text-sm text-red-500 bg-red-500/10 px-4 py-3 rounded-lg">{error}</div>}

        <div className="space-y-6">
          {/* Account Section */}
          <div className="bg-card rounded-2xl p-6 border border-border">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                <User className="w-5 h-5 text-primary" />
              </div>
              <h2 className="text-xl font-semibold text-foreground">Account</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email
                </label>
                <Input value={email} disabled className="bg-background" />
              </div>
            </div>
          </div>

          {/* Password Section */}
          <div className="bg-card rounded-2xl p-6 border border-border">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                <Lock className="w-5 h-5 text-primary" />
              </div>
              <h2 className="text-xl font-semibold text-foreground">Change Password</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">New Password</label>
                <Input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Confirm Password</label>
                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              <Button onClick={updatePassword} className="w-full">
                Update Password
              </Button>
            </div>
          </div>

          {/* Preferences Section */}
          <div className="bg-card rounded-2xl p-6 border border-border">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                <Globe className="w-5 h-5 text-primary" />
              </div>
              <h2 className="text-xl font-semibold text-foreground">Preferences</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  Currency
                </label>
                <select
                  value={settings.currency}
                  onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="EUR">Euro (€)</option>
                  <option value="USD">US Dollar ($)</option>
                  <option value="GBP">British Pound (£)</option>
                  <option value="CHF">Swiss Franc (Fr)</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  Language
                </label>
                <select
                  value={settings.language}
                  onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="en">English</option>
                  <option value="de">Deutsch</option>
                  <option value="es">Español</option>
                  <option value="fr">Français</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Date Format
                </label>
                <select
                  value={settings.dateFormat}
                  onChange={(e) => setSettings({ ...settings, dateFormat: e.target.value })}
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="DD.MM.YYYY">DD.MM.YYYY</option>
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  First Day of Week
                </label>
                <select
                  value={settings.firstDayOfWeek}
                  onChange={(e) => setSettings({ ...settings, firstDayOfWeek: Number(e.target.value) })}
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value={0}>Sunday</option>
                  <option value={1}>Monday</option>
                </select>
              </div>

              <div className="flex items-center justify-between py-2">
                <label className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Bell className="w-4 h-4" />
                  Notifications
                </label>
                <button
                  onClick={() => setSettings({ ...settings, notificationsEnabled: !settings.notificationsEnabled })}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.notificationsEnabled ? "bg-primary" : "bg-border"
                  }`}
                >
                  <div
                    className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                      settings.notificationsEnabled ? "translate-x-6" : ""
                    }`}
                  />
                </button>
              </div>

              <Button onClick={updateSettings} className="w-full">
                Save Preferences
              </Button>
            </div>
          </div>

          {/* Logout Section */}
          <div className="bg-card rounded-2xl p-6 border border-border">
            <Button
              onClick={handleLogout}
              variant="outline"
              className="w-full text-red-500 hover:text-red-600 bg-transparent"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
