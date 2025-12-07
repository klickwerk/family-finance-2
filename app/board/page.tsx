"use client"

import type React from "react"
import { useState } from "react"
import { useFinanceStore } from "@/lib/store"
import { TransactionCard } from "@/components/transaction-card"
import { TransactionDetailModal } from "@/components/transaction-detail-modal"
import { BudgetSpendModal } from "@/components/budget-spend-modal"
import { BudgetEditModal } from "@/components/budget-edit-modal"
import { BoardFilterComponent } from "@/components/board-filters"
import type { Transaction, BoardFilters, Tag } from "@/lib/types"
import { AlertCircle, Edit2 } from "lucide-react"
import { categorizeTransaction, columns } from "@/lib/utils"

type ColumnType = "overdue" | "thisMonth" | "nextMonth" | "thisYear" | "completed"

interface BudgetDisplay {
  id: string
  name: string
  amount: number
  spent: number
  category: string
  color: string
  type: "income" | "expense"
  tags?: Tag[]
  percentage?: number
}

export default function BoardPage() {
  const transactions = useFinanceStore((state) => state.transactions)
  const budgets = useFinanceStore((state) => state.budgets)
  const budgetExpenses = useFinanceStore((state) => state.budgetExpenses)
  const updateTransaction = useFinanceStore((state) => state.updateTransaction)
  const applyFilters = useFinanceStore((state) => state.applyFilters)

  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null)
  const [modalType, setModalType] = useState<"complete" | "edit">("complete")
  const [draggedOver, setDraggedOver] = useState<ColumnType | null>(null)
  const [selectedBudget, setSelectedBudget] = useState<{
    id: string
    name: string
    amount: number
    color: string
    type: "income" | "expense"
    month: string
  } | null>(null)
  const [budgetModalType, setBudgetModalType] = useState<"spend" | "edit">("spend")

  const [filters, setFilters] = useState<BoardFilters>({
    tags: [],
    categories: [],
    types: [],
    searchQuery: "",
  })

  const filteredTransactions = applyFilters(transactions, filters)

  const getBudgetSpending = (budgetId: string, month: string) => {
    return budgetExpenses
      .filter((e) => e.budgetId === budgetId && e.month === month)
      .reduce((sum, e) => sum + e.amount, 0)
  }

  const getBudgetsForMonth = (targetMonth: string): BudgetDisplay[] => {
    return budgets.map((budget) => {
      // Calculate actual spent/earned for this budget in the target month
      const expenses = budgetExpenses.filter((e) => e.budgetId === budget.id && e.month === targetMonth)
      const spent = expenses.reduce((sum, e) => sum + e.amount, 0)

      return {
        id: budget.id,
        name: budget.name,
        category: budget.category,
        amount: budget.monthlyLimit, // Keep the limit for reference
        spent: spent, // Add actual spent amount
        color: budget.color,
        type: budget.type,
        tags: budget.tags,
        percentage: budget.monthlyLimit > 0 ? (spent / budget.monthlyLimit) * 100 : 0,
      }
    })
  }

  const getColumnData = (columnType: ColumnType) => {
    const columnTransactions = filteredTransactions.filter((t) => categorizeTransaction(t) === columnType)
    let budgetTotal = 0
    let monthlyBudgets: BudgetDisplay[] = []
    let overBudgetWarning = 0

    if (columnType === "thisMonth" || columnType === "nextMonth" || columnType === "thisYear") {
      const now = new Date()
      let targetMonth: string

      if (columnType === "thisMonth") {
        targetMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
      } else if (columnType === "nextMonth") {
        targetMonth = `${now.getFullYear()}-${String(now.getMonth() + 2).padStart(2, "0")}`
      } else {
        const currentMonth = now.getMonth() + 1 // January = 1, December = 12
        const remainingMonths = 13 - currentMonth // Remaining months including current month

        const yearStart = `${now.getFullYear()}-01`
        const yearEnd = `${now.getFullYear()}-12`

        let yearlyIncome = 0
        let yearlyExpense = 0

        budgets.forEach((budget) => {
          const spent = budgetExpenses
            .filter((e) => e.budgetId === budget.id && e.month >= yearStart && e.month <= yearEnd)
            .reduce((s, e) => s + e.amount, 0)

          const plannedAmount = budget.monthlyLimit * remainingMonths
          const effectiveAmount = Math.max(spent, plannedAmount) // Use exceeded amount if higher

          if (budget.type === "income") {
            yearlyIncome += effectiveAmount
          } else {
            yearlyExpense += effectiveAmount
          }
        })

        budgetTotal = yearlyIncome - yearlyExpense
        return { transactions: columnTransactions, total: 0, budgets: monthlyBudgets, budgetTotal, overBudgetWarning }
      }

      if (columnType === "thisMonth" || columnType === "nextMonth") {
        monthlyBudgets = getBudgetsForMonth(targetMonth)

        let totalPlannedIncome = 0
        let totalPlannedExpense = 0

        monthlyBudgets.forEach((budget) => {
          const effectiveAmount = Math.max(budget.spent, budget.amount)

          if (budget.type === "income") {
            totalPlannedIncome += effectiveAmount
            // Celebrate exceeding income targets!
            if (budget.spent > budget.amount) {
              overBudgetWarning -= budget.spent - budget.amount // Negative = good
            }
          } else {
            totalPlannedExpense += effectiveAmount
            // Warn about exceeding expense budgets
            if (budget.spent > budget.amount) {
              overBudgetWarning += budget.spent - budget.amount
            }
          }
        })

        budgetTotal = totalPlannedIncome - totalPlannedExpense
      }
    }

    const transactionTotal = columnTransactions.reduce((sum, t) => {
      return sum + (t.type === "income" ? t.amount : -t.amount)
    }, 0)

    const total = transactionTotal + budgetTotal

    return {
      transactions: columnTransactions,
      total,
      budgets: monthlyBudgets,
      transactionTotal,
      budgetTotal,
      overBudgetWarning,
    }
  }

  const adjustDateForColumn = (columnType: ColumnType): Date => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    switch (columnType) {
      case "overdue":
        const yesterday = new Date(today)
        yesterday.setDate(today.getDate() - 1)
        return yesterday

      case "thisMonth":
        const thisMonth = new Date(today)
        thisMonth.setDate(15)
        return thisMonth

      case "nextMonth":
        const nextMonth = new Date(today)
        nextMonth.setMonth(today.getMonth() + 1)
        nextMonth.setDate(15)
        return nextMonth

      case "thisYear":
        const laterThisYear = new Date(today)
        laterThisYear.setMonth(today.getMonth() + 3)
        laterThisYear.setDate(15)
        return laterThisYear

      default:
        return today
    }
  }

  const handleDragStart = (e: React.DragEvent, transaction: Transaction) => {
    e.dataTransfer.setData("transactionId", transaction.id)
  }

  const handleDrop = (e: React.DragEvent, columnType: ColumnType) => {
    e.preventDefault()
    setDraggedOver(null)

    const transactionId = e.dataTransfer.getData("transactionId")
    const transaction = transactions.find((t) => t.id === transactionId)

    if (!transaction) return

    const currentColumn = categorizeTransaction(transaction)

    if (currentColumn === columnType) return

    if (columnType === "completed") {
      updateTransaction(transactionId, {
        status: "completed",
        date: new Date(),
      })
    } else {
      const newDueDate = adjustDateForColumn(columnType)
      updateTransaction(transactionId, {
        status: "scheduled",
        dueDate: newDueDate,
        date: undefined,
      })
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDragEnter = (columnType: ColumnType) => {
    setDraggedOver(columnType)
  }

  const handleDragLeave = () => {
    setDraggedOver(null)
  }

  const handleTransactionClick = (transaction: Transaction) => {
    setModalType("complete")
    setSelectedTransaction(transaction)
  }

  const handleEdit = (transaction: Transaction) => {
    setModalType("edit")
    setSelectedTransaction(transaction)
  }

  const handleBudgetClick = (budget: BudgetDisplay, month: string) => {
    setSelectedBudget({ ...budget, month })
    setBudgetModalType("spend")
  }

  const handleBudgetEdit = (e: React.MouseEvent, budget: BudgetDisplay, month: string) => {
    e.stopPropagation()
    setSelectedBudget({ ...budget, month })
    setBudgetModalType("edit")
  }

  const formatAmount = (amount: number) => {
    return Math.round(amount).toString()
  }

  return (
    <div className="min-h-screen px-4 pt-8 pb-24">
      <div className="max-w-screen-2xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2 text-[var(--color-foreground)]">Board</h1>
          <p className="text-[var(--color-text-secondary)]">Timeline view of your cashflow</p>
        </div>

        {/* Filters Component */}
        <BoardFilterComponent filters={filters} onFiltersChange={setFilters} />

        <div className="w-full overflow-x-auto -mx-4 px-4 pb-4">
          <div className="flex lg:grid lg:grid-cols-5 gap-4 min-w-min">
            {columns.map((column) => {
              const Icon = column.icon
              const {
                transactions: columnTransactions,
                total,
                budgets: columnBudgets,
                transactionTotal = 0,
                budgetTotal = 0,
                overBudgetWarning = 0,
              } = getColumnData(column.type)

              const actualIncome = columnTransactions
                .filter((t) => t.type === "income")
                .reduce((sum, t) => sum + t.amount, 0)
              const actualExpense = columnTransactions
                .filter((t) => t.type === "expense")
                .reduce((sum, t) => sum + t.amount, 0)

              const plannedIncome = columnBudgets
                .filter((b) => b.type === "income")
                .reduce((sum, b) => sum + Math.max(b.spent, b.amount), 0)
              const plannedExpense = columnBudgets
                .filter((b) => b.type === "expense")
                .reduce((sum, b) => sum + Math.max(b.spent, b.amount), 0)

              const totalIncome = actualIncome + plannedIncome
              const totalExpense = actualExpense + plannedExpense

              return (
                <div
                  key={column.type}
                  className={`
                    flex-shrink-0 w-[300px] lg:w-auto lg:max-w-none
                    bg-[var(--color-surface)] rounded-lg p-4
                    transition-all duration-200
                    ${draggedOver === column.type ? "ring-2 ring-[var(--color-primary)] scale-[1.01]" : ""}
                  `}
                  onDrop={(e) => handleDrop(e, column.type)}
                  onDragOver={handleDragOver}
                  onDragEnter={() => handleDragEnter(column.type)}
                  onDragLeave={handleDragLeave}
                >
                  <div className="mb-4 pb-4 border-b-2 border-[var(--color-border)]">
                    <div className="flex items-center gap-2 mb-3">
                      <Icon className={`w-5 h-5 ${column.color} flex-shrink-0`} />
                      <h2 className="font-bold text-base truncate flex-1">{column.title}</h2>
                      <span className="text-xs text-secondary bg-[var(--color-surface-hover)] px-2.5 py-1 rounded-full font-medium flex-shrink-0">
                        {columnTransactions.length + columnBudgets.length}
                      </span>
                    </div>

                    <div className={`text-2xl font-bold mb-2 ${total >= 0 ? "text-green-400" : "text-red-400"}`}>
                      {total >= 0 ? "+" : ""}
                      {formatAmount(total)} €
                    </div>

                    {overBudgetWarning > 0 && (
                      <div className="flex items-center gap-1 mb-2 text-xs font-semibold text-red-400">
                        <AlertCircle className="w-3 h-3" />
                        <span>{formatAmount(overBudgetWarning)} € over budget</span>
                      </div>
                    )}
                    {overBudgetWarning < 0 && (
                      <div className="flex items-center gap-1 mb-2 text-xs font-semibold text-green-400">
                        <span className="animate-pulse">✨</span>
                        <span>{formatAmount(Math.abs(overBudgetWarning))} € over income target!</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-xs text-gray-300">
                      <span>Income: {formatAmount(totalIncome)} €</span>
                      <span>Expense: {formatAmount(totalExpense)} €</span>
                    </div>
                  </div>

                  {/* Transactions and Budgets */}
                  <div className="space-y-3 min-h-[200px]">
                    {columnBudgets.length > 0 && (
                      <>
                        {columnBudgets.map((budget) => (
                          <div
                            key={budget.id}
                            onClick={() => handleBudgetClick(budget, column.type)}
                            className="bg-[var(--color-background)] rounded-lg p-4 border border-[var(--color-border)] cursor-pointer hover:border-[var(--color-primary)] transition-colors relative group"
                          >
                            <button
                              onClick={(e) => handleBudgetEdit(e, budget, column.type)}
                              className="absolute top-3 right-3 p-1.5 bg-[var(--color-surface)] rounded-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[var(--color-primary)] hover:text-white shadow-sm"
                              type="button"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            <div
                              className={`text-2xl font-bold mb-2 ${budget.type === "income" ? "text-[var(--color-income)]" : "text-[var(--color-expense)]"}`}
                            >
                              {budget.type === "income" ? "+" : "-"}
                              {formatAmount(budget.amount)} €
                            </div>

                            <div className="flex items-center gap-2 mb-2">
                              <div
                                className="w-2 h-2 rounded-full flex-shrink-0"
                                style={{ backgroundColor: budget.color }}
                              />
                              <span className="font-semibold text-sm truncate flex-1">{budget.name}</span>
                            </div>

                            <p className="text-xs text-muted mb-3 truncate">{budget.category}</p>

                            <div className="mb-2">
                              <div className="flex items-center justify-between text-xs mb-1.5">
                                <span className="text-gray-500 dark:text-gray-400">
                                  {budget.type === "income" ? "Earned" : "Spent"}
                                </span>
                                <span className="font-bold text-white">
                                  {formatAmount(budget.spent)} €{" "}
                                  <span className="font-normal text-gray-400">/ {formatAmount(budget.amount)} €</span>
                                </span>
                              </div>
                              <div className="w-full h-2 bg-[var(--color-surface)] rounded-full overflow-hidden">
                                <div
                                  className={`h-full transition-all duration-300 ${
                                    budget.type === "income"
                                      ? budget.spent > budget.amount
                                        ? "bg-gradient-to-r from-green-400 to-emerald-500 animate-pulse" // Celebrate exceeding income target!
                                        : "bg-gradient-to-r from-cyan-500 to-blue-500"
                                      : budget.spent > budget.amount
                                        ? "bg-gradient-to-r from-red-500 to-red-600" // Warning for exceeding expense limit
                                        : "bg-gradient-to-r from-cyan-500 to-blue-500"
                                  }`}
                                  style={{ width: `${Math.min((budget.spent / budget.amount) * 100, 100)}%` }}
                                />
                              </div>
                              {budget.type === "income" && budget.spent > budget.amount && (
                                <div className="mt-2 text-xs font-semibold text-green-400 flex items-center gap-1">
                                  <span className="animate-pulse">✨</span>
                                  <span>+{formatAmount(budget.spent - budget.amount)} € over target!</span>
                                  <span className="animate-pulse">✨</span>
                                </div>
                              )}
                              {budget.type === "expense" && budget.spent > budget.amount && (
                                <div className="mt-2 text-xs font-semibold text-red-400 flex items-center gap-1">
                                  <AlertCircle className="w-3 h-3" />
                                  <span>{formatAmount(budget.spent - budget.amount)} € over budget</span>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </>
                    )}

                    {columnTransactions.length === 0 && columnBudgets.length === 0 ? (
                      <div className="text-center py-16 text-[var(--color-text-secondary)] text-sm">
                        {draggedOver === column.type ? "Drop here" : "No items"}
                      </div>
                    ) : (
                      columnTransactions.map((transaction) => (
                        <div
                          key={transaction.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, transaction)}
                          className="cursor-move active:opacity-50"
                        >
                          <TransactionCard
                            transaction={transaction}
                            onClick={() => handleTransactionClick(transaction)}
                            onEdit={() => handleEdit(transaction)}
                          />
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="mt-6 p-4 bg-[var(--color-surface)] rounded-lg text-sm text-[var(--color-text-secondary)] border border-[var(--color-border)]">
          <strong className="text-[var(--color-primary)]">Tip:</strong> Amounts are now prominently displayed for
          instant scanning. Drag cards between columns to reschedule, click to complete or edit.
        </div>
      </div>

      {selectedTransaction && (
        <TransactionDetailModal
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
          mode={modalType}
        />
      )}

      {selectedBudget && budgetModalType === "spend" && (
        <BudgetSpendModal
          budgetId={selectedBudget.id}
          budgetName={selectedBudget.name}
          budgetColor={selectedBudget.color}
          budgetType={selectedBudget.type}
          month={selectedBudget.month}
          onClose={() => setSelectedBudget(null)}
        />
      )}

      {selectedBudget && budgetModalType === "edit" && (
        <BudgetEditModal
          budgetId={selectedBudget.id}
          budgetName={selectedBudget.name}
          budgetAmount={selectedBudget.amount}
          budgetColor={selectedBudget.color}
          month={selectedBudget.month}
          onClose={() => setSelectedBudget(null)}
        />
      )}
    </div>
  )
}
