"use client"

import { useState } from "react"
import { Wallet, TrendingDown, TrendingUp, AlertCircle, Edit2 } from "lucide-react"
import { useFinanceStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { BudgetEditModal } from "@/components/budget-edit-modal"
import { t } from "@/lib/i18n"

const categoryColors = [
  { name: "Food", color: "#10b981" },
  { name: "Transport", color: "#f59e0b" },
  { name: "Entertainment", color: "#8b5cf6" },
  { name: "Shopping", color: "#ec4899" },
  { name: "Health", color: "#06b6d4" },
  { name: "Other", color: "#6b7280" },
]

const incomeColors = [
  { name: "Freelance", color: "#10b981" },
  { name: "ElevenLabs", color: "#06b6d4" },
  { name: "Consulting", color: "#8b5cf6" },
  { name: "Side Projects", color: "#f59e0b" },
  { name: "Other Income", color: "#6b7280" },
]

export default function BudgetsPage() {
  const { budgets, addBudget, budgetExpenses, addBudgetExpense } = useFinanceStore()
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [selectedBudget, setSelectedBudget] = useState<string | null>(null)
  const [isExpenseOpen, setIsExpenseOpen] = useState(false)
  const [budgetType, setBudgetType] = useState<"expense" | "income">("expense")
  const [editingBudget, setEditingBudget] = useState<string | null>(null)

  const [newBudget, setNewBudget] = useState({
    name: "",
    category: "Food",
    monthlyLimit: "",
    color: "#10b981",
    type: "expense" as "expense" | "income",
    tags: [] as any[],
  })

  const [newExpense, setNewExpense] = useState({
    amount: "",
    description: "",
  })

  const currentMonth = new Date().toISOString().slice(0, 7)

  const expenseBudgets = budgets.filter((b) => b.type === "expense")
  const incomeBudgets = budgets.filter((b) => b.type === "income")

  const getBudgetStats = (budgetId: string) => {
    const expenses = budgetExpenses.filter((e) => e.budgetId === budgetId && e.month === currentMonth)
    const spent = expenses.reduce((sum, e) => sum + e.amount, 0)
    const budget = budgets.find((b) => b.id === budgetId)
    const limit = budget?.monthlyLimit || 0
    const remaining = limit - spent
    const percentage = limit > 0 ? (spent / limit) * 100 : 0

    return { spent, limit, remaining, percentage, expenses }
  }

  const totalExpenseBudget = expenseBudgets.reduce((sum, b) => sum + b.monthlyLimit, 0)
  const totalExpenseSpent = expenseBudgets.reduce((sum, b) => sum + getBudgetStats(b.id).spent, 0)
  const totalExpenseRemaining = totalExpenseBudget - totalExpenseSpent

  const totalIncomeBudget = incomeBudgets.reduce((sum, b) => sum + b.monthlyLimit, 0)
  const totalIncomeEarned = incomeBudgets.reduce((sum, b) => sum + getBudgetStats(b.id).spent, 0)
  const totalIncomeRemaining = totalIncomeBudget - totalIncomeEarned

  const exceeded = expenseBudgets.filter((b) => getBudgetStats(b.id).percentage > 100).length

  const handleCreateBudget = () => {
    if (newBudget.name && newBudget.monthlyLimit) {
      addBudget({
        name: newBudget.name,
        category: newBudget.category,
        monthlyLimit: Number.parseFloat(newBudget.monthlyLimit),
        type: newBudget.type,
        color: newBudget.color,
        recurring: true,
        tags: newBudget.tags,
      })
      setNewBudget({ name: "", category: "Food", monthlyLimit: "", color: "#10b981", type: "expense", tags: [] })
      setIsCreateOpen(false)
    }
  }

  const handleAddExpense = () => {
    if (selectedBudget && newExpense.amount && newExpense.description) {
      const budget = budgets.find(b => b.id === selectedBudget)
      addBudgetExpense({
        budgetId: selectedBudget,
        amount: Number.parseFloat(newExpense.amount),
        description: newExpense.description,
        date: new Date(),
        month: currentMonth,
        budgetLimitSnapshot: budget?.monthlyLimit || 0,
      })
      setNewExpense({ amount: "", description: "" })
      setIsExpenseOpen(false)
      setSelectedBudget(null)
    }
  }

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const renderBudgetCard = (budget: any, isIncome: boolean) => {
    const stats = getBudgetStats(budget.id)
    const isExceeded = stats.percentage > 100

    return (
      <div
        key={budget.id}
        className="bg-[var(--color-surface)] rounded-lg p-5 border border-[var(--color-border)] hover:border-[var(--color-primary)] transition-all relative group"
      >
        <button
          onClick={(e) => {
            e.stopPropagation()
            setEditingBudget(budget.id)
          }}
          className="absolute top-3 right-3 p-2 rounded-lg bg-[var(--color-background)] opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[var(--color-border)]"
          title="Edit budget"
        >
          <Edit2 className="w-4 h-4 text-gray-400" />
        </button>

        <div
          className="cursor-pointer"
          onClick={() => {
            setSelectedBudget(budget.id)
            setBudgetType(budget.type)
            setIsExpenseOpen(true)
          }}
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: budget.color }}
              >
                {isIncome ? (
                  <TrendingUp className="w-5 h-5 text-white" />
                ) : (
                  <TrendingDown className="w-5 h-5 text-white" />
                )}
              </div>
              <div>
                <h3 className="font-semibold text-white">{budget.name}</h3>
                <p className="text-sm text-gray-400">{budget.category}</p>
              </div>
            </div>
            {!isIncome && isExceeded && <AlertCircle className="w-5 h-5 text-red-400" />}
          </div>

          {budget.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {budget.tags.map((tag: any) => (
                <span
                  key={tag.id}
                  className="px-2 py-0.5 rounded-full text-xs font-medium text-white"
                  style={{ backgroundColor: tag.color + "CC" }}
                >
                  {tag.name}
                </span>
              ))}
            </div>
          )}

          <div className="space-y-3">
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-gray-400">{isIncome ? "Earned" : "Spent"}</span>
              <div className="text-right">
                <span className="text-xl font-bold text-white">{Math.round(stats.spent)} €</span>
                <span className="text-sm text-gray-500"> / {Math.round(stats.limit)} €</span>
              </div>
            </div>

            <div className="w-full h-2.5 bg-gray-800 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  isExceeded && !isIncome
                    ? "bg-gradient-to-r from-red-500 to-red-600"
                    : isIncome
                      ? "bg-gradient-to-r from-green-500 to-emerald-500"
                      : "bg-gradient-to-r from-cyan-500 to-blue-500"
                }`}
                style={{ width: `${Math.min(stats.percentage, 100)}%` }}
              />
            </div>

            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-400">
                {Math.round(stats.percentage)}% {isIncome ? "achieved" : "used"}
              </span>
              <span className={`text-lg font-bold ${stats.remaining >= 0 ? "text-green-400" : "text-red-400"}`}>
                {stats.remaining >= 0 ? "+" : "-"}
                {Math.round(Math.abs(stats.remaining))} € {stats.remaining >= 0 ? "left" : "over"}
              </span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[var(--color-background)] pb-20">
      <div className="max-w-screen-xl mx-auto p-4 space-y-8">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">{t("budgets")}</h1>
          <p className="text-gray-400">Track monthly limits & spending</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[var(--color-surface)] rounded-2xl p-5 border border-[var(--color-border)]">
            <div className="flex items-center gap-3 mb-3">
              <Wallet className="w-6 h-6 text-cyan-400" />
              <span className="text-gray-400">Total Budget</span>
            </div>
            <p className="text-3xl font-bold text-cyan-400">{formatAmount(totalExpenseBudget)}</p>
          </div>
          <div className="bg-[var(--color-surface)] rounded-2xl p-5 border border-[var(--color-border)]">
            <div className="flex items-center gap-3 mb-3">
              <TrendingDown className="w-6 h-6 text-red-400" />
              <span className="text-gray-400">Spent</span>
            </div>
            <p className="text-3xl font-bold text-red-400">{formatAmount(totalExpenseSpent)}</p>
          </div>
          <div className="bg-[var(--color-surface)] rounded-2xl p-5 border border-[var(--color-border)]">
            <div className="flex items-center gap-3 mb-3">
              <TrendingUp className="w-6 h-6 text-green-400" />
              <span className="text-gray-400">Available</span>
            </div>
            <p className="text-3xl font-bold text-green-400">{formatAmount(totalExpenseRemaining)}</p>
          </div>
          <div className="bg-[var(--color-surface)] rounded-2xl p-5 border border-[var(--color-border)]">
            <div className="flex items-center gap-3 mb-3">
              <AlertCircle className="w-6 h-6 text-orange-400" />
              <span className="text-gray-400">Exceeded</span>
            </div>
            <p className="text-3xl font-bold text-orange-400">{exceeded}</p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-3 overflow-x-auto pb-2">
            <span className="text-gray-400 whitespace-nowrap">Quick create expense:</span>
            {categoryColors.map((cat) => (
              <button
                key={cat.name}
                onClick={() => {
                  setNewBudget({ ...newBudget, category: cat.name, color: cat.color, type: "expense" })
                  setBudgetType("expense")
                  setIsCreateOpen(true)
                }}
                className="px-4 py-2 rounded-full text-sm font-semibold text-white transition-all hover:scale-105"
                style={{ backgroundColor: cat.color + "E6" }}
              >
                + {cat.name}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 overflow-x-auto pb-2">
            <span className="text-gray-400 whitespace-nowrap">Quick create income:</span>
            {incomeColors.map((cat) => (
              <button
                key={cat.name}
                onClick={() => {
                  setNewBudget({ ...newBudget, category: cat.name, color: cat.color, type: "income" })
                  setBudgetType("income")
                  setIsCreateOpen(true)
                }}
                className="px-4 py-2 rounded-full text-sm font-semibold text-white transition-all hover:scale-105"
                style={{ backgroundColor: cat.color + "E6" }}
              >
                + {cat.name}
              </button>
            ))}
          </div>
        </div>

        {expenseBudgets.length > 0 && (
          <div>
            <h2 className="text-xl font-bold text-white mb-4">Expense Budgets</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {expenseBudgets.map((b) => renderBudgetCard(b, false))}
            </div>
          </div>
        )}

        {incomeBudgets.length > 0 && (
          <div>
            <h2 className="text-xl font-bold text-white mb-4">Estimated Income</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {incomeBudgets.map((b) => renderBudgetCard(b, true))}
            </div>
          </div>
        )}
      </div>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="bg-[var(--color-surface)] border-[var(--color-border)]">
          <DialogHeader>
            <DialogTitle className="text-[var(--color-foreground)]">
              Create {newBudget.type === "income" ? "Income Estimate" : "Budget"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-[var(--color-foreground)]">Type</Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                <button
                  onClick={() => setNewBudget({ ...newBudget, type: "expense", category: "Food", color: "#10b981" })}
                  className={`px-4 py-2 rounded-lg border ${
                    newBudget.type === "expense"
                      ? "bg-[var(--color-primary)] text-black border-[var(--color-primary)]"
                      : "bg-[var(--color-background)] text-[var(--color-muted)] border-[var(--color-border)]"
                  }`}
                >
                  Expense
                </button>
                <button
                  onClick={() =>
                    setNewBudget({ ...newBudget, type: "income", category: "Freelance", color: "#10b981" })
                  }
                  className={`px-4 py-2 rounded-lg border ${
                    newBudget.type === "income"
                      ? "bg-green-500 text-white border-green-500"
                      : "bg-[var(--color-background)] text-[var(--color-muted)] border-[var(--color-border)]"
                  }`}
                >
                  Income
                </button>
              </div>
            </div>

            <div>
              <Label className="text-[var(--color-foreground)]">Name</Label>
              <Input
                value={newBudget.name}
                onChange={(e) => setNewBudget({ ...newBudget, name: e.target.value })}
                placeholder={newBudget.type === "income" ? "e.g., ElevenLabs" : "e.g., Groceries"}
                className="bg-[var(--color-background)] border-[var(--color-border)] text-[var(--color-foreground)]"
              />
            </div>

            <div>
              <Label className="text-[var(--color-foreground)]">Category</Label>
              <select
                value={newBudget.category}
                onChange={(e) => {
                  const colors = newBudget.type === "income" ? incomeColors : categoryColors
                  const cat = colors.find((c) => c.name === e.target.value)
                  setNewBudget({ ...newBudget, category: e.target.value, color: cat?.color || "#6b7280" })
                }}
                className="w-full px-3 py-2 bg-[var(--color-background)] border border-[var(--color-border)] rounded-lg text-[var(--color-foreground)]"
              >
                {(newBudget.type === "income" ? incomeColors : categoryColors).map((cat) => (
                  <option key={cat.name} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label className="text-[var(--color-foreground)]">
                {newBudget.type === "income" ? "Estimated Monthly Income" : "Monthly Limit"}
              </Label>
              <Input
                type="number"
                value={newBudget.monthlyLimit}
                onChange={(e) => setNewBudget({ ...newBudget, monthlyLimit: e.target.value })}
                placeholder="600"
                className="bg-[var(--color-background)] border-[var(--color-border)] text-[var(--color-foreground)]"
              />
            </div>

            <Button
              onClick={handleCreateBudget}
              className="w-full bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/90 text-black"
            >
              Create {newBudget.type === "income" ? "Income Estimate" : "Budget"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isExpenseOpen} onOpenChange={setIsExpenseOpen}>
        <DialogContent className="bg-[var(--color-surface)] border-[var(--color-border)]">
          <DialogHeader>
            <DialogTitle className="text-[var(--color-foreground)]">
              {budgetType === "income" ? "Add Income" : "Add Expense"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-[var(--color-foreground)]">Amount</Label>
              <Input
                type="number"
                value={newExpense.amount}
                onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                placeholder="50"
                className="bg-[var(--color-background)] border-[var(--color-border)] text-[var(--color-foreground)]"
              />
            </div>

            <div>
              <Label className="text-[var(--color-foreground)]">Description</Label>
              <Input
                value={newExpense.description}
                onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                placeholder={budgetType === "income" ? "e.g., Client project payment" : "e.g., Weekly shopping"}
                className="bg-[var(--color-background)] border-[var(--color-border)] text-[var(--color-foreground)]"
              />
            </div>

            <Button
              onClick={handleAddExpense}
              className="w-full bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/90 text-black"
            >
              {budgetType === "income" ? "Add Income" : "Add Expense"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {editingBudget &&
        (() => {
          const budget = budgets.find((b) => b.id === editingBudget)
          if (!budget) return null
          return (
            <BudgetEditModal
              budgetId={budget.id}
              budgetName={budget.name}
              budgetAmount={budget.monthlyLimit}
              budgetColor={budget.color}
              month={currentMonth}
              tags={budget.tags ?? []}
              onClose={() => setEditingBudget(null)}
            />
          )
        })()}
    </div>
  )
}
