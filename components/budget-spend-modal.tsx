"use client"

import type React from "react"

import { useState } from "react"
import { useFinanceStore } from "@/lib/store"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface BudgetSpendModalProps {
  budgetId: string
  budgetName: string
  budgetColor: string
  budgetType: "income" | "expense"
  month: string
  onClose: () => void
}

export function BudgetSpendModal({
  budgetId,
  budgetName,
  budgetColor,
  budgetType,
  month,
  onClose,
}: BudgetSpendModalProps) {
  const addBudgetExpense = useFinanceStore((state) => state.addBudgetExpense)
  const budgets = useFinanceStore((state) => state.budgets)
  const [amount, setAmount] = useState("")
  const [description, setDescription] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!amount || Number.parseFloat(amount) <= 0) return

    const budget = budgets.find(b => b.id === budgetId)
    addBudgetExpense({
      budgetId,
      amount: Number.parseFloat(amount),
      description,
      date: new Date(),
      month,
      budgetLimitSnapshot: budget?.monthlyLimit || 0,
    })

    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-[var(--color-surface)] rounded-[var(--radius-lg)] w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: budgetColor }}
            >
              <span className="text-lg">💰</span>
            </div>
            <div>
              <h2 className="text-xl font-bold">{budgetType === "income" ? "Add Income" : "Add Expense"}</h2>
              <p className="text-sm text-[var(--color-muted)]">{budgetName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[var(--color-background)] rounded-lg transition-colors"
            type="button"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="amount">Amount (€)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              className="mt-1"
              required
              autoFocus
            />
          </div>

          <div>
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={budgetType === "income" ? "What income did you receive?" : "What did you spend on?"}
              className="mt-1"
              rows={3}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1 bg-transparent">
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              {budgetType === "income" ? "Add Income" : "Add Expense"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
