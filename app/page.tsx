"use client"

import type React from "react"

import { useFinanceStore } from "@/lib/store"
import { TrendingDown, TrendingUp, AlertCircle, CalendarDays, Calendar, CalendarRange } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  const transactions = useFinanceStore((state) => state.transactions)
  const budgets = useFinanceStore((state) => state.budgets)
  const budgetExpenses = useFinanceStore((state) => state.budgetExpenses)

  const getTransactionsInRange = (startDate: Date, endDate: Date) => {
    return transactions.filter((t) => {
      if (t.status === "completed") return false
      if (t.dueDate) {
        const dueDate = new Date(t.dueDate)
        return dueDate >= startDate && dueDate <= endDate
      }
      return false
    })
  }

  const getInboxItems = () => {
    return transactions.filter((t) => t.status === "inbox" || !t.dueDate)
  }

  const getBudgetTotalsForMonth = (monthStr: string) => {
    let totalPlannedExpense = 0
    let totalPlannedIncome = 0

    budgets.forEach((budget) => {
      const spent = budgetExpenses
        .filter((e) => e.budgetId === budget.id && e.month === monthStr)
        .reduce((sum, e) => sum + e.amount, 0)

      // Use exceeded amount if higher than planned
      const effectiveAmount = Math.max(spent, budget.monthlyLimit)

      if (budget.type === "expense") {
        totalPlannedExpense += effectiveAmount
      } else {
        totalPlannedIncome += effectiveAmount
      }
    })

    return { expenses: totalPlannedExpense, income: totalPlannedIncome }
  }

  const calculateCashflow = (txns: typeof transactions, budgetExpense = 0, budgetIncome = 0) => {
    const income = txns.filter((t) => t.type === "income").reduce((sum, t) => sum + t.amount, 0) + budgetIncome
    const expenses = txns.filter((t) => t.type === "expense").reduce((sum, t) => sum + t.amount, 0) + budgetExpense
    const balance = income - expenses
    return { income, expenses, balance, count: txns.length }
  }

  const now = new Date()
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const thisMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)

  const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  const nextMonthEnd = new Date(now.getFullYear(), now.getMonth() + 2, 0)

  const thisYearStart = new Date(now.getFullYear(), 0, 1)
  const thisYearEnd = new Date(now.getFullYear(), 11, 31)

  const thisMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
  const nextMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 2).padStart(2, "0")}`

  const thisMonthBudgets = getBudgetTotalsForMonth(thisMonthStr)
  const nextMonthBudgets = getBudgetTotalsForMonth(nextMonthStr)

  const thisMonth = calculateCashflow(
    getTransactionsInRange(thisMonthStart, thisMonthEnd),
    thisMonthBudgets.expenses,
    thisMonthBudgets.income,
  )
  const nextMonth = calculateCashflow(
    getTransactionsInRange(nextMonthStart, nextMonthEnd),
    nextMonthBudgets.expenses,
    nextMonthBudgets.income,
  )

  const getBudgetTotalForYear = () => {
    const currentMonth = now.getMonth() + 1 // January = 1, December = 12
    const remainingMonths = 13 - currentMonth // Remaining months including current month

    let totalPlannedExpense = 0
    let totalPlannedIncome = 0

    budgets.forEach((budget) => {
      const yearStart = `${now.getFullYear()}-01`
      const yearEnd = `${now.getFullYear()}-12`

      const spent = budgetExpenses
        .filter((e) => e.budgetId === budget.id && e.month >= yearStart && e.month <= yearEnd)
        .reduce((sum, e) => sum + e.amount, 0)

      const plannedYearly = budget.monthlyLimit * remainingMonths
      const effectiveAmount = Math.max(spent, plannedYearly)

      if (budget.type === "expense") {
        totalPlannedExpense += effectiveAmount
      } else {
        totalPlannedIncome += effectiveAmount
      }
    })

    return { expenses: totalPlannedExpense, income: totalPlannedIncome }
  }

  const yearlyBudgets = getBudgetTotalForYear()

  const yearScheduled = getTransactionsInRange(thisYearStart, thisYearEnd)
  const inboxItems = getInboxItems()
  const thisYear = calculateCashflow([...yearScheduled, ...inboxItems], yearlyBudgets.expenses, yearlyBudgets.income)

  const inboxCount = inboxItems.length

  const fmt = (amount: number) => Math.round(amount).toString()

  return (
    <div className="min-h-screen px-4 pt-8 pb-24">
      <div className="max-w-screen-xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl font-bold mb-2 text-[var(--color-foreground)]">Cashflow Overview</h1>
          <p className="text-[var(--color-text-secondary)]">Plan your finances and spot investment opportunities</p>
        </header>

        {/* Inbox Alert */}
        {inboxCount > 0 && (
          <Link href="/inbox">
            <div className="bg-[var(--color-surface)] rounded-[var(--radius-lg)] p-4 mb-6 border-2 border-[var(--color-primary)] hover:bg-[var(--color-surface-hover)] transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[var(--color-primary)]/20 flex items-center justify-center">
                    <AlertCircle className="w-5 h-5 text-[var(--color-primary)]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[var(--color-foreground)]">Inbox Needs Attention</h3>
                    <p className="text-sm text-[var(--color-text-secondary)]">{inboxCount} transactions to configure</p>
                  </div>
                </div>
                <span className="text-2xl font-bold text-[var(--color-primary)]">{inboxCount}</span>
              </div>
            </div>
          </Link>
        )}

        {/* Period Overview Grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* This Month */}
          <CashflowCard
            title="This Month"
            subtitle={thisMonthStart.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            icon={<CalendarDays className="w-5 h-5 text-[var(--color-primary)]" />}
            income={thisMonth.income}
            expenses={thisMonth.expenses}
            balance={thisMonth.balance}
            count={thisMonth.count}
            isPrimary={true}
          />

          {/* Next Month */}
          <CashflowCard
            title="Next Month"
            subtitle={nextMonthStart.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            icon={<Calendar className="w-5 h-5 text-[var(--color-primary)]" />}
            income={nextMonth.income}
            expenses={nextMonth.expenses}
            balance={nextMonth.balance}
            count={nextMonth.count}
          />
        </div>

        {/* This Year - Full Width */}
        <div className="bg-gradient-to-br from-[var(--color-surface)] to-[var(--color-surface-hover)] rounded-[var(--radius-xl)] p-6 border border-[var(--color-border)]">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-[var(--color-primary)]/20 flex items-center justify-center">
              <CalendarRange className="w-6 h-6 text-[var(--color-primary)]" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[var(--color-foreground)]">This Year</h2>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Remaining {now.getFullYear()} ({now.toLocaleDateString("en-US", { month: "long" })} - December)
                {inboxCount > 0 && ` • ${inboxCount} inbox items`}
                {budgets.length > 0 && ` • ${budgets.length} budgets`}
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-[var(--color-background)] rounded-[var(--radius-lg)] p-5">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="w-5 h-5 text-[var(--color-success)]" />
                <span className="text-gray-300 dark:text-gray-300 font-medium">Total Income</span>
              </div>
              <p className="text-3xl font-bold text-[var(--color-success)]">{fmt(thisYear.income)} €</p>
            </div>

            <div className="bg-[var(--color-background)] rounded-[var(--radius-lg)] p-5">
              <div className="flex items-center gap-2 mb-3">
                <TrendingDown className="w-5 h-5 text-[var(--color-danger)]" />
                <span className="text-gray-300 dark:text-gray-300 font-medium">Total Expenses</span>
              </div>
              <p className="text-3xl font-bold text-[var(--color-danger)]">{fmt(thisYear.expenses)} €</p>
            </div>

            <div className="bg-[var(--color-background)] rounded-[var(--radius-lg)] p-5">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-gray-300 dark:text-gray-300 font-medium">Net Balance</span>
              </div>
              <p
                className={`text-3xl font-bold ${thisYear.balance >= 0 ? "text-[var(--color-primary)]" : "text-[var(--color-danger)]"}`}
              >
                {fmt(thisYear.balance)} €
              </p>
              {thisYear.balance > 0 && (
                <p className="text-sm text-[var(--color-success)] mt-2">Available for investment</p>
              )}
              {thisYear.balance < 0 && (
                <p className="text-sm text-[var(--color-danger)] mt-2">Deficit - review expenses</p>
              )}
            </div>
          </div>

          {/* Year Progress Bar */}
          {thisYear.income > 0 && (
            <div className="mt-6 pt-6 border-t border-[var(--color-border)]">
              <div className="flex items-center justify-between text-sm mb-3">
                <span className="text-gray-300 dark:text-gray-300">{thisYear.count} transactions planned</span>
                <span className="text-[var(--color-primary)] font-semibold">
                  {Math.round((thisYear.expenses / thisYear.income) * 100)}% of income spent
                </span>
              </div>
              <div className="w-full h-3 bg-[var(--color-background)] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    thisYear.expenses / thisYear.income > 0.9
                      ? "bg-gradient-to-r from-[var(--color-danger)] to-red-400"
                      : "bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)]"
                  }`}
                  style={{ width: `${Math.min((thisYear.expenses / thisYear.income) * 100, 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4 mt-6">
          <Link href="/inbox">
            <div className="bg-[var(--color-surface)] rounded-[var(--radius-lg)] p-6 hover:bg-[var(--color-surface-hover)] transition-colors border border-[var(--color-border)]">
              <TrendingUp className="w-8 h-8 text-[var(--color-success)] mb-3" />
              <h3 className="font-semibold mb-1 text-[var(--color-foreground)]">Add Income</h3>
              <p className="text-sm text-[var(--color-text-secondary)]">Track earnings</p>
            </div>
          </Link>

          <Link href="/inbox">
            <div className="bg-[var(--color-surface)] rounded-[var(--radius-lg)] p-6 hover:bg-[var(--color-surface-hover)] transition-colors border border-[var(--color-border)]">
              <TrendingDown className="w-8 h-8 text-[var(--color-danger)] mb-3" />
              <h3 className="font-semibold mb-1 text-[var(--color-foreground)]">Add Expense</h3>
              <p className="text-sm text-[var(--color-text-secondary)]">Log spending</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}

function CashflowCard({
  title,
  subtitle,
  icon,
  income,
  expenses,
  balance,
  count,
  isPrimary = false,
}: {
  title: string
  subtitle: string
  icon: React.ReactNode
  income: number
  expenses: number
  balance: number
  count: number
  isPrimary?: boolean
}) {
  const spendingPercent = income > 0 ? (expenses / income) * 100 : 0
  const isOverspending = balance < 0

  const fmt = (amount: number) => Math.round(amount).toString()

  return (
    <div
      className={`rounded-[var(--radius-xl)] p-6 border transition-all ${
        isPrimary
          ? "bg-gradient-to-br from-[var(--color-surface)] to-[var(--color-surface-hover)] border-[var(--color-primary)]/50"
          : "bg-[var(--color-surface)] border-[var(--color-border)]"
      }`}
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-[var(--color-primary)]/20 flex items-center justify-center">
          {icon}
        </div>
        <div>
          <h2 className="font-bold text-lg text-[var(--color-foreground)]">{title}</h2>
          <p className="text-sm text-[var(--color-text-secondary)]">{subtitle}</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[var(--color-success)]" />
            <span className="text-gray-300 dark:text-gray-300">Income</span>
          </div>
          <span className="text-xl font-bold text-[var(--color-success)]">{fmt(income)} €</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-[var(--color-danger)]" />
            <span className="text-gray-300 dark:text-gray-300">Expenses</span>
          </div>
          <span className="text-xl font-bold text-[var(--color-danger)]">{fmt(expenses)} €</span>
        </div>

        <div className="h-px bg-[var(--color-border)]" />

        <div className="flex items-center justify-between">
          <span className="font-medium text-gray-300 dark:text-gray-300">Balance</span>
          <span
            className={`text-2xl font-bold ${
              isOverspending ? "text-[var(--color-danger)]" : "text-[var(--color-primary)]"
            }`}
          >
            {fmt(balance)} €
          </span>
        </div>

        {isOverspending ? (
          <div className="flex items-center gap-2 pt-2 text-[var(--color-danger)]">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm font-medium">Shortage - Review expenses</span>
          </div>
        ) : balance > 500 ? (
          <div className="flex items-center gap-2 pt-2 text-[var(--color-success)]">
            <TrendingUp className="w-4 h-4" />
            <span className="text-sm font-medium">Surplus - Consider investing</span>
          </div>
        ) : null}

        {income > 0 && (
          <div className="pt-2">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-gray-300 dark:text-gray-300">{count} transactions</span>
              <span
                className={`font-semibold ${
                  spendingPercent > 90 ? "text-[var(--color-danger)]" : "text-[var(--color-primary)]"
                }`}
              >
                {Math.round(spendingPercent)}% spent
              </span>
            </div>
            <div className="w-full h-2 bg-[var(--color-background)] rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  spendingPercent > 90
                    ? "bg-gradient-to-r from-[var(--color-danger)] to-red-400"
                    : "bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)]"
                }`}
                style={{ width: `${Math.min(spendingPercent, 100)}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
