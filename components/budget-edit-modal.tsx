"use client"

import type React from "react"

import { useState } from "react"
import { useFinanceStore } from "@/lib/store"
import { X, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { TagInput } from "@/components/tag-input"
import type { Tag } from "@/lib/types"

interface BudgetEditModalProps {
  budgetId: string
  budgetName: string
  budgetAmount: number
  budgetColor: string
  month: string
  tags?: Tag[]
  onClose: () => void
}

export function BudgetEditModal({
  budgetId,
  budgetName,
  budgetAmount,
  budgetColor,
  month,
  tags = [],
  onClose,
}: BudgetEditModalProps) {
  const updateBudget = useFinanceStore((state) => state.updateBudget)
  const deleteBudget = useFinanceStore((state) => state.deleteBudget)
  const [amount, setAmount] = useState(budgetAmount.toString())
  const [selectedTags, setSelectedTags] = useState<Tag[]>(tags)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!amount || Number.parseFloat(amount) <= 0) return

    updateBudget(budgetId, {
      monthlyLimit: Number.parseFloat(amount),
      tags: selectedTags,
    })

    onClose()
  }

  const handleDelete = () => {
    deleteBudget(budgetId)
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
              <h2 className="text-xl font-bold">Edit Budget</h2>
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
            <Label htmlFor="amount">Monthly Budget (€)</Label>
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
            <p className="text-xs text-[var(--color-muted)] mt-1">
              Adjust the budget amount for {month} and future months
            </p>
          </div>

          <div>
            <Label htmlFor="tags">Tags</Label>
            <TagInput selectedTags={selectedTags} onTagsChange={setSelectedTags} />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1 bg-transparent">
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              Save Changes
            </Button>
          </div>
        </form>

        {/* Delete section */}
        <div className="mt-6 pt-6 border-t border-[var(--color-border)]">
          {!showDeleteConfirm ? (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="w-full flex items-center justify-center gap-2 text-[var(--color-expense)] hover:bg-red-500/10 rounded-lg py-2 transition-colors"
              type="button"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Budget</span>
            </button>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-center text-[var(--color-muted)]">
                Are you sure? This will delete all expense records for this budget.
              </p>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setShowDeleteConfirm(false)} className="flex-1">
                  Cancel
                </Button>
                <Button onClick={handleDelete} className="flex-1 bg-red-500 hover:bg-red-600">
                  Delete
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
