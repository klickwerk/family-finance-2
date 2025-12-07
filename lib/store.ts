"use client"

import { create } from "zustand"
import type { Transaction, TransactionStatus, Budget, BudgetExpense, Language, Tag, BoardFilters } from "./types"
import { supabase } from "./supabase"

interface FinanceStore {
  transactions: Transaction[]
  budgets: Budget[]
  budgetExpenses: BudgetExpense[]
  tags: Tag[]
  loading: boolean
  language: Language

  loadData: () => Promise<void>
  loadLanguage: () => Promise<void>
  setLanguage: (lang: Language) => void
  addTransaction: (transaction: Omit<Transaction, "id" | "createdAt">) => Promise<void>
  updateTransaction: (id: string, updates: Partial<Transaction>) => Promise<void>
  deleteTransaction: (id: string) => Promise<void>
  moveTransaction: (id: string, status: TransactionStatus) => Promise<void>
  addBudget: (budget: Omit<Budget, "id" | "createdAt">) => Promise<void>
  updateBudget: (id: string, updates: Partial<Budget>) => Promise<void>
  deleteBudget: (id: string) => Promise<void>
  addBudgetExpense: (expense: Omit<BudgetExpense, "id">) => Promise<void>
  deleteBudgetExpense: (id: string) => Promise<void>
  addTag: (name: string, color: string) => Promise<Tag | null>
  updateTransactionTags: (transactionId: string, tags: Tag[]) => Promise<void>
  applyFilters: (transactions: Transaction[], filters: BoardFilters) => Transaction[]
}

export const useFinanceStore = create<FinanceStore>((set, get) => ({
  transactions: [],
  budgets: [],
  budgetExpenses: [],
  tags: [],
  loading: true,
  language: "en",

  loadLanguage: async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) return

      const { data } = await supabase.from("user_settings").select("language").eq("user_id", user.id).single()

      if (data?.language) {
        set({ language: data.language as Language })
      }
    } catch (error) {
      console.error("[v0] Error loading language:", error)
    }
  },

  setLanguage: (lang: Language) => {
    set({ language: lang })
  },

  loadData: async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        set({ loading: false })
        return
      }

      const [transactionsRes, budgetsRes, expensesRes, tagsRes, transactionTagsRes, budgetTagsRes] = await Promise.all([
        supabase.from("transactions").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
        supabase.from("budgets").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
        supabase.from("budget_expenses").select("*").order("date", { ascending: false }),
        supabase.from("tags").select("*").eq("user_id", user.id).order("name", { ascending: true }),
        supabase.from("transaction_tags").select("transaction_id, tag_id"),
        supabase.from("budget_tags").select("budget_id, tag_id"),
      ])

      const tags = (tagsRes.data || []).map((t) => ({
        id: t.id,
        name: t.name,
        color: t.color,
        userId: t.user_id,
        createdAt: new Date(t.created_at),
      }))

      const transactionTagsMap = new Map<string, string[]>()
      ;(transactionTagsRes.data || []).forEach((tt) => {
        if (!transactionTagsMap.has(tt.transaction_id)) {
          transactionTagsMap.set(tt.transaction_id, [])
        }
        transactionTagsMap.get(tt.transaction_id)!.push(tt.tag_id)
      })

      const budgetTagsMap = new Map<string, string[]>()
      ;(budgetTagsRes.data || []).forEach((bt) => {
        if (!budgetTagsMap.has(bt.budget_id)) {
          budgetTagsMap.set(bt.budget_id, [])
        }
        budgetTagsMap.get(bt.budget_id)!.push(bt.tag_id)
      })

      const transactions = (transactionsRes.data || []).map((t) => ({
        id: t.id,
        title: t.title,
        amount: Number(t.amount),
        type: t.type as "income" | "expense",
        status: t.status as TransactionStatus,
        category: t.category,
        dueDate: t.due_date ? new Date(t.due_date) : undefined,
        date: t.date ? new Date(t.date) : undefined,
        recurring: t.recurring as Transaction["recurring"],
        notes: t.notes || undefined,
        createdAt: new Date(t.created_at),
        tags: tags.filter((tag) => transactionTagsMap.get(t.id)?.includes(tag.id)),
      }))

      const budgets = (budgetsRes.data || []).map((b) => ({
        id: b.id,
        name: b.name,
        category: b.category,
        monthlyLimit: Number(b.monthly_limit),
        type: (b.type || "expense") as "income" | "expense",
        color: b.color,
        recurring: b.recurring,
        createdAt: new Date(b.created_at),
        tags: tags.filter((tag) => budgetTagsMap.get(b.id)?.includes(tag.id)),
      }))

      const budgetExpenses = (expensesRes.data || []).map((e) => ({
        id: e.id,
        budgetId: e.budget_id,
        amount: Number(e.amount),
        description: e.description || undefined,
        date: new Date(e.date),
        month: e.month,
        budgetLimitSnapshot: Number(e.budget_limit_snapshot || 0),
      }))

      set({ transactions, budgets, budgetExpenses, tags, loading: false })
    } catch (error) {
      console.error("[v0] Error loading data:", error)
      set({ loading: false })
    }
  },

  addTransaction: async (transaction) => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from("transactions")
      .insert({
        user_id: user.id,
        title: transaction.title,
        amount: transaction.amount,
        type: transaction.type,
        status: transaction.status,
        category: transaction.category,
        due_date: transaction.dueDate?.toISOString(),
        date: transaction.date?.toISOString(),
        recurring: transaction.recurring,
        notes: transaction.notes,
      })
      .select()
      .single()

    if (error) {
      console.error("[v0] Error adding transaction:", error)
      return
    }

    if (data) {
      const newTransaction: Transaction = {
        id: data.id,
        title: data.title,
        amount: Number(data.amount),
        type: data.type as "income" | "expense",
        status: data.status as TransactionStatus,
        category: data.category,
        dueDate: data.due_date ? new Date(data.due_date) : undefined,
        date: data.date ? new Date(data.date) : undefined,
        recurring: data.recurring as Transaction["recurring"],
        notes: data.notes || undefined,
        createdAt: new Date(data.created_at),
        tags: [],
      }
      set((state) => ({ transactions: [newTransaction, ...state.transactions] }))
    }
  },

  updateTransaction: async (id, updates) => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase
      .from("transactions")
      .update({
        ...(updates.title && { title: updates.title }),
        ...(updates.amount !== undefined && { amount: updates.amount }),
        ...(updates.type && { type: updates.type }),
        ...(updates.status && { status: updates.status }),
        ...(updates.category && { category: updates.category }),
        ...(updates.dueDate !== undefined && { due_date: updates.dueDate?.toISOString() || null }),
        ...(updates.date !== undefined && { date: updates.date?.toISOString() || null }),
        ...(updates.recurring && { recurring: updates.recurring }),
        ...(updates.notes !== undefined && { notes: updates.notes }),
      })
      .eq("id", id)

    if (error) {
      console.error("[v0] Error updating transaction:", error)
      return
    }

    set((state) => ({
      transactions: state.transactions.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }))
  },

  deleteTransaction: async (id) => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase.from("transactions").delete().eq("id", id)

    if (error) {
      console.error("[v0] Error deleting transaction:", error)
      return
    }

    set((state) => ({
      transactions: state.transactions.filter((t) => t.id !== id),
    }))
  },

  moveTransaction: async (id, status) => {
    await get().updateTransaction(id, { status })
  },

  addBudget: async (budget) => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from("budgets")
      .insert({
        user_id: user.id,
        name: budget.name,
        category: budget.category,
        monthly_limit: budget.monthlyLimit,
        type: budget.type,
        color: budget.color,
        recurring: budget.recurring,
      })
      .select()
      .single()

    if (error) {
      console.error("[v0] Error adding budget:", error)
      return
    }

    if (data) {
      const newBudget: Budget = {
        id: data.id,
        name: data.name,
        category: data.category,
        monthlyLimit: Number(data.monthly_limit),
        type: (data.type || "expense") as "income" | "expense",
        color: data.color,
        recurring: data.recurring,
        createdAt: new Date(data.created_at),
      }
      set((state) => ({ budgets: [newBudget, ...state.budgets] }))
    }
  },

  updateBudget: async (id, updates) => {
    const { error } = await supabase
      .from("budgets")
      .update({
        ...(updates.name && { name: updates.name }),
        ...(updates.category && { category: updates.category }),
        ...(updates.monthlyLimit !== undefined && { monthly_limit: updates.monthlyLimit }),
        ...(updates.type && { type: updates.type }),
        ...(updates.color && { color: updates.color }),
        ...(updates.recurring !== undefined && { recurring: updates.recurring }),
      })
      .eq("id", id)

    if (error) {
      console.error("[v0] Error updating budget:", error)
      return
    }

    if (updates.tags !== undefined) {
      await supabase.from("budget_tags").delete().eq("budget_id", id)

      if (updates.tags.length > 0) {
        const inserts = updates.tags.map((tag) => ({
          budget_id: id,
          tag_id: tag.id,
        }))

        const { error: tagError } = await supabase.from("budget_tags").insert(inserts)

        if (tagError) {
          console.error("[v0] Error updating budget tags:", tagError)
        }
      }
    }

    set((state) => ({
      budgets: state.budgets.map((b) => (b.id === id ? { ...b, ...updates } : b)),
    }))
  },

  deleteBudget: async (id) => {
    const { error } = await supabase.from("budgets").delete().eq("id", id)

    if (error) {
      console.error("[v0] Error deleting budget:", error)
      return
    }

    set((state) => ({
      budgets: state.budgets.filter((b) => b.id !== id),
      budgetExpenses: state.budgetExpenses.filter((e) => e.budgetId !== id),
    }))
  },

  addBudgetExpense: async (expense) => {
    const budget = get().budgets.find((b) => b.id === expense.budgetId)
    if (!budget) {
      console.error("[v0] Budget not found for expense")
      return
    }

    const { data, error } = await supabase
      .from("budget_expenses")
      .insert({
        budget_id: expense.budgetId,
        amount: expense.amount,
        description: expense.description,
        date: expense.date.toISOString(),
        month: expense.month,
        budget_limit_snapshot: budget.monthlyLimit,
      })
      .select()
      .single()

    if (error) {
      console.error("[v0] Error adding budget expense:", error)
      return
    }

    if (data) {
      const newExpense: BudgetExpense = {
        id: data.id,
        budgetId: data.budget_id,
        amount: Number(data.amount),
        description: data.description || undefined,
        date: new Date(data.date),
        month: data.month,
        budgetLimitSnapshot: Number(data.budget_limit_snapshot),
      }
      set((state) => ({ budgetExpenses: [newExpense, ...state.budgetExpenses] }))
    }
  },

  deleteBudgetExpense: async (id) => {
    const { error } = await supabase.from("budget_expenses").delete().eq("id", id)

    if (error) {
      console.error("[v0] Error deleting budget expense:", error)
      return
    }

    set((state) => ({
      budgetExpenses: state.budgetExpenses.filter((e) => e.id !== id),
    }))
  },

  addTag: async (name: string, color: string) => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return null

    const { data, error } = await supabase
      .from("tags")
      .insert({
        user_id: user.id,
        name,
        color,
      })
      .select()
      .single()

    if (error) {
      console.error("[v0] Error adding tag:", error)
      return null
    }

    if (data) {
      const newTag: Tag = {
        id: data.id,
        name: data.name,
        color: data.color,
        userId: data.user_id,
        createdAt: new Date(data.created_at),
      }
      set((state) => ({ tags: [...state.tags, newTag] }))
      return newTag
    }

    return null
  },

  updateTransactionTags: async (transactionId: string, tags: Tag[]) => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from("transaction_tags").delete().eq("transaction_id", transactionId)

    if (tags.length > 0) {
      const inserts = tags.map((tag) => ({
        transaction_id: transactionId,
        tag_id: tag.id,
      }))

      const { error } = await supabase.from("transaction_tags").insert(inserts)

      if (error) {
        console.error("[v0] Error updating transaction tags:", error)
        return
      }
    }

    set((state) => ({
      transactions: state.transactions.map((t) => (t.id === transactionId ? { ...t, tags } : t)),
    }))
  },

  applyFilters: (transactions: Transaction[], filters: BoardFilters) => {
    let filtered = [...transactions]

    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase()
      filtered = filtered.filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.category.toLowerCase().includes(query) ||
          t.notes?.toLowerCase().includes(query),
      )
    }

    if (filters.tags.length > 0) {
      filtered = filtered.filter((t) => t.tags?.some((tag) => filters.tags.includes(tag.id)))
    }

    if (filters.categories.length > 0) {
      filtered = filtered.filter((t) => filters.categories.includes(t.category))
    }

    if (filters.types.length > 0) {
      filtered = filtered.filter((t) => filters.types.includes(t.type))
    }

    if (filters.minAmount !== undefined) {
      filtered = filtered.filter((t) => t.amount >= filters.minAmount!)
    }
    if (filters.maxAmount !== undefined) {
      filtered = filtered.filter((t) => t.amount <= filters.maxAmount!)
    }

    return filtered
  },
}))
