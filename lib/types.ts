export type TransactionType = "income" | "expense"
export type TransactionStatus = "inbox" | "scheduled" | "completed"
export type RecurringType = "none" | "daily" | "weekly" | "monthly" | "yearly"
export type Language = "en" | "de" | "es" | "fr"

export interface Transaction {
  id: string
  title: string
  amount: number
  type: TransactionType
  status: TransactionStatus
  category: string
  date?: Date // Payment date (when it was actually paid)
  dueDate?: Date // Due date (when it should be paid)
  recurring: RecurringType
  notes?: string
  createdAt: Date
  budgetId?: string // Link to budget if this transaction is part of a budget
  tags?: Tag[]
  attachmentUrl?: string
  attachmentName?: string
}

export interface CashflowSummary {
  income: number
  expenses: number
  balance: number
  month: string
}

export interface Budget {
  id: string
  name: string
  category: string
  monthlyLimit: number
  type: "income" | "expense"
  color: string
  recurring: boolean
  createdAt: Date
  tags?: Tag[]
}

export interface BudgetExpense {
  id: string
  budgetId: string
  amount: number
  description: string
  date: Date
  month: string // Format: "YYYY-MM"
  budgetLimitSnapshot: number // Captures the budget limit when this expense was recorded
}

export interface UserSettings {
  currency: string
  language: string
  dateFormat: string
  firstDayOfWeek: number
  notificationsEnabled: boolean
  activeFamilyId?: string
}

export interface Tag {
  id: string
  name: string
  color: string
  userId?: string
  createdAt: Date
}

export interface BoardFilters {
  tags: string[] // Tag IDs to filter by
  categories: string[] // Categories to filter by
  types: TransactionType[] // Income or expense
  minAmount?: number
  maxAmount?: number
  searchQuery: string
}
