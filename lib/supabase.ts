import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://slhbpytgkkotbcsukopm.supabase.co"
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_7_NevoF18Pndz1vcKxvbyQ_w86_L9Kx"

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
})

export type Database = {
  public: {
    Tables: {
      transactions: {
        Row: {
          id: string
          user_id: string
          family_id: string | null
          title: string
          amount: number
          type: "income" | "expense"
          status: "inbox" | "scheduled" | "completed"
          category: string
          due_date: string | null
          date: string | null
          recurring: "none" | "daily" | "weekly" | "monthly" | "yearly"
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database["public"]["Tables"]["transactions"]["Row"], "id" | "created_at" | "updated_at">
        Update: Partial<Database["public"]["Tables"]["transactions"]["Insert"]>
      }
      budgets: {
        Row: {
          id: string
          user_id: string
          family_id: string | null
          name: string
          category: string
          monthly_limit: number
          color: string
          recurring: boolean
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database["public"]["Tables"]["budgets"]["Row"], "id" | "created_at" | "updated_at">
        Update: Partial<Database["public"]["Tables"]["budgets"]["Insert"]>
      }
      budget_expenses: {
        Row: {
          id: string
          budget_id: string
          amount: number
          description: string | null
          date: string
          month: string
          created_at: string
        }
        Insert: Omit<Database["public"]["Tables"]["budget_expenses"]["Row"], "id" | "created_at">
        Update: Partial<Database["public"]["Tables"]["budget_expenses"]["Insert"]>
      }
      user_settings: {
        Row: {
          id: string
          user_id: string
          currency: string
          language: string
          date_format: string
          first_day_of_week: number
          notifications_enabled: boolean
          active_family_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database["public"]["Tables"]["user_settings"]["Row"], "id" | "created_at" | "updated_at">
        Update: Partial<Database["public"]["Tables"]["user_settings"]["Insert"]>
      }
      families: {
        Row: {
          id: string
          name: string
          owner_id: string
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database["public"]["Tables"]["families"]["Row"], "id" | "created_at" | "updated_at">
        Update: Partial<Database["public"]["Tables"]["families"]["Insert"]>
      }
      family_members: {
        Row: {
          id: string
          family_id: string
          user_id: string
          role: "owner" | "editor" | "viewer"
          joined_at: string
        }
        Insert: Omit<Database["public"]["Tables"]["family_members"]["Row"], "id" | "joined_at">
        Update: Partial<Database["public"]["Tables"]["family_members"]["Insert"]>
      }
      invitations: {
        Row: {
          id: string
          family_id: string
          email: string
          role: "editor" | "viewer"
          token: string
          invited_by: string
          status: "pending" | "accepted" | "declined" | "expired"
          expires_at: string
          created_at: string
        }
        Insert: Omit<Database["public"]["Tables"]["invitations"]["Row"], "id" | "created_at">
        Update: Partial<Database["public"]["Tables"]["invitations"]["Insert"]>
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          family_id: string
          type: string
          title: string
          message: string
          related_id: string | null
          actor_id: string | null
          read: boolean
          created_at: string
        }
        Insert: Omit<Database["public"]["Tables"]["notifications"]["Row"], "id" | "created_at">
        Update: Partial<Database["public"]["Tables"]["notifications"]["Insert"]>
      }
    }
  }
}
