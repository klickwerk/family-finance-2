"use client"

import type React from "react"
import { useState } from "react"
import type { Transaction } from "@/lib/types"
import { useFinanceStore } from "@/lib/store"
import { X, CheckCircle2, RotateCcw, Trash2 } from "lucide-react"
import { TagInput } from "./tag-input"

interface TransactionDetailModalProps {
  transaction: Transaction
  onClose: () => void
  mode?: "complete" | "edit" // Added mode to control modal behavior
}

export function TransactionDetailModal({ transaction, onClose, mode = "complete" }: TransactionDetailModalProps) {
  const [currentMode, setCurrentMode] = useState(mode)
  const { updateTransaction, moveTransaction, deleteTransaction, updateTransactionTags } = useFinanceStore()

  const [completionData, setCompletionData] = useState({
    paymentDate: new Date().toISOString().split("T")[0],
    notes: transaction.notes || "",
  })

  const [editData, setEditData] = useState({
    title: transaction.title,
    amount: transaction.amount,
    type: transaction.type,
    category: transaction.category,
    dueDate: transaction.dueDate ? new Date(transaction.dueDate).toISOString().split("T")[0] : "",
    recurring: transaction.recurring,
    notes: transaction.notes || "",
    tags: transaction.tags || [],
  })

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const handleComplete = (e: React.FormEvent) => {
    e.preventDefault()

    updateTransaction(transaction.id, {
      date: new Date(completionData.paymentDate),
      notes: completionData.notes,
    })
    moveTransaction(transaction.id, "completed")
    onClose()
  }

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault()

    const updates: Partial<Transaction> = {
      title: editData.title,
      amount: Number(editData.amount),
      type: editData.type,
      category: editData.category,
      dueDate: editData.dueDate ? new Date(editData.dueDate) : undefined,
      recurring: editData.recurring,
      notes: editData.notes,
    }

    let newStatus = transaction.status
    if (editData.dueDate && transaction.status === "inbox") {
      newStatus = "scheduled"
    } else if (!editData.dueDate && transaction.status === "scheduled") {
      newStatus = "inbox"
    }

    updateTransaction(transaction.id, updates)
    if (newStatus !== transaction.status) {
      moveTransaction(transaction.id, newStatus)
    }

    updateTransactionTags(transaction.id, editData.tags)

    onClose()
  }

  const handleDelete = () => {
    deleteTransaction(transaction.id)
    onClose()
  }

  const handleReactivate = () => {
    updateTransaction(transaction.id, {
      date: undefined,
    })
    moveTransaction(transaction.id, "scheduled")
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/80 flex items-end sm:items-center justify-center z-50 p-4">
      <div className="bg-[var(--color-surface)] rounded-t-[var(--radius-xl)] sm:rounded-[var(--radius-xl)] w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">
              {currentMode === "complete" ? "Complete Transaction" : "Edit Transaction"}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-[var(--color-background)] rounded-[var(--radius-md)] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {currentMode === "complete" && transaction.status !== "completed" && (
            <form onSubmit={handleComplete} className="space-y-4">
              {/* Transaction Summary */}
              <div className="bg-[var(--color-background)] rounded-[var(--radius-lg)] p-4 border border-[var(--color-border)]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-[var(--color-text-secondary)]">Amount</span>
                  <span
                    className={`text-2xl font-bold ${
                      transaction.type === "income" ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"
                    }`}
                  >
                    {transaction.type === "income" ? "+" : "-"}€{transaction.amount.toFixed(2)}
                  </span>
                </div>
                <h3 className="text-xl font-semibold">{transaction.title}</h3>
                <p className="text-sm text-[var(--color-text-secondary)]">{transaction.category}</p>
                {transaction.dueDate && (
                  <p className="text-xs text-[var(--color-text-secondary)] mt-2">
                    Due: {new Date(transaction.dueDate).toLocaleDateString()}
                  </p>
                )}
              </div>

              {/* Payment Date */}
              <div>
                <label className="block text-sm font-medium mb-2">Payment Date</label>
                <input
                  type="date"
                  value={completionData.paymentDate}
                  onChange={(e) => setCompletionData({ ...completionData, paymentDate: e.target.value })}
                  className="w-full px-4 py-3 bg-[var(--color-background)] rounded-[var(--radius-md)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                  required
                />
              </div>

              {/* Completion Notes */}
              <div>
                <label className="block text-sm font-medium mb-2">Notes (optional)</label>
                <textarea
                  value={completionData.notes}
                  onChange={(e) => setCompletionData({ ...completionData, notes: e.target.value })}
                  placeholder="Add any notes about this payment..."
                  className="w-full px-4 py-3 bg-[var(--color-background)] rounded-[var(--radius-md)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] resize-none"
                  rows={3}
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 bg-[var(--color-background)] hover:bg-[var(--color-border)] rounded-[var(--radius-md)] font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-[var(--color-success)] hover:opacity-90 rounded-[var(--radius-md)] font-semibold transition-opacity flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Mark as Paid
                </button>
              </div>
            </form>
          )}

          {currentMode === "complete" && transaction.status === "completed" && (
            <div className="space-y-4">
              <div className="bg-[var(--color-background)] rounded-[var(--radius-lg)] p-4 border border-[var(--color-border)]">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-[var(--color-text-secondary)]">Amount</span>
                  <span
                    className={`text-2xl font-bold ${
                      transaction.type === "income" ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"
                    }`}
                  >
                    {transaction.type === "income" ? "+" : "-"}€{transaction.amount.toFixed(2)}
                  </span>
                </div>
                <div className="text-center">
                  <h3 className="text-xl font-semibold">{transaction.title}</h3>
                  <p className="text-sm text-[var(--color-text-secondary)]">{transaction.category}</p>
                </div>
              </div>

              <div className="space-y-3">
                {transaction.date && (
                  <div className="flex items-center justify-between py-2">
                    <span className="text-[var(--color-text-secondary)]">Paid On</span>
                    <span className="font-medium text-[var(--color-success)]">
                      {new Date(transaction.date).toLocaleDateString()}
                    </span>
                  </div>
                )}

                {transaction.dueDate && (
                  <div className="flex items-center justify-between py-2">
                    <span className="text-[var(--color-text-secondary)]">Was Due</span>
                    <span className="font-medium">{new Date(transaction.dueDate).toLocaleDateString()}</span>
                  </div>
                )}

                {transaction.notes && (
                  <div className="py-2">
                    <span className="text-[var(--color-text-secondary)] block mb-1">Notes</span>
                    <p className="text-sm">{transaction.notes}</p>
                  </div>
                )}
              </div>

              <button
                onClick={handleReactivate}
                className="w-full py-3 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] rounded-[var(--radius-md)] font-semibold transition-colors flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Reactivate Transaction
              </button>
            </div>
          )}

          {currentMode === "edit" && !showDeleteConfirm && (
            <form onSubmit={handleEdit} className="space-y-4">
              {/* Type */}
              <div>
                <label className="block text-sm font-medium mb-2">Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEditData({ ...editData, type: "income" })}
                    className={`py-3 rounded-[var(--radius-md)] font-semibold transition-colors ${
                      editData.type === "income"
                        ? "bg-[var(--color-success)] text-white"
                        : "bg-[var(--color-background)] text-[var(--color-text-secondary)]"
                    }`}
                  >
                    Income
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditData({ ...editData, type: "expense" })}
                    className={`py-3 rounded-[var(--radius-md)] font-semibold transition-colors ${
                      editData.type === "expense"
                        ? "bg-[var(--color-danger)] text-white"
                        : "bg-[var(--color-background)] text-[var(--color-text-secondary)]"
                    }`}
                  >
                    Expense
                  </button>
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium mb-2">Title</label>
                <input
                  type="text"
                  value={editData.title}
                  onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                  className="w-full px-4 py-3 bg-[var(--color-background)] rounded-[var(--radius-md)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                  required
                />
              </div>

              {/* Amount */}
              <div>
                <label className="block text-sm font-medium mb-2">Amount (€)</label>
                <input
                  type="number"
                  step="0.01"
                  value={editData.amount}
                  onChange={(e) => setEditData({ ...editData, amount: Number.parseFloat(e.target.value) || 0 })}
                  className="w-full px-4 py-3 bg-[var(--color-background)] rounded-[var(--radius-md)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                  required
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium mb-2">Category</label>
                <select
                  value={editData.category}
                  onChange={(e) => setEditData({ ...editData, category: e.target.value })}
                  className="w-full px-4 py-3 bg-[var(--color-background)] rounded-[var(--radius-md)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                  required
                >
                  <option value="">Select category</option>
                  {editData.type === "income" ? (
                    <>
                      <option value="Salary">Salary</option>
                      <option value="Freelance">Freelance</option>
                      <option value="Investment">Investment</option>
                      <option value="Other">Other</option>
                    </>
                  ) : (
                    <>
                      <option value="Housing">Housing</option>
                      <option value="Food">Food</option>
                      <option value="Transportation">Transportation</option>
                      <option value="Utilities">Utilities</option>
                      <option value="Entertainment">Entertainment</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="Other">Other</option>
                    </>
                  )}
                </select>
              </div>

              {/* Due Date */}
              <div>
                <label className="block text-sm font-medium mb-2">Due Date</label>
                <input
                  type="date"
                  value={editData.dueDate}
                  onChange={(e) => setEditData({ ...editData, dueDate: e.target.value })}
                  className="w-full px-4 py-3 bg-[var(--color-background)] rounded-[var(--radius-md)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                />
              </div>

              {/* Recurring */}
              <div>
                <label className="block text-sm font-medium mb-2">Recurring</label>
                <select
                  value={editData.recurring}
                  onChange={(e) => setEditData({ ...editData, recurring: e.target.value as any })}
                  className="w-full px-4 py-3 bg-[var(--color-background)] rounded-[var(--radius-md)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                >
                  <option value="none">One-time</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium mb-2">Notes</label>
                <textarea
                  value={editData.notes}
                  onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
                  className="w-full px-4 py-3 bg-[var(--color-background)] rounded-[var(--radius-md)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] resize-none"
                  rows={3}
                />
              </div>

              {/* Tags */}
              <div>
                <TagInput selectedTags={editData.tags} onTagsChange={(tags) => setEditData({ ...editData, tags })} />
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-3 mt-6">
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 py-3 bg-[var(--color-background)] hover:bg-[var(--color-border)] rounded-[var(--radius-md)] font-semibold transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] rounded-[var(--radius-md)] font-semibold transition-colors"
                  >
                    Save Changes
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="w-full py-3 bg-[var(--color-danger)]/10 hover:bg-[var(--color-danger)]/20 text-[var(--color-danger)] rounded-[var(--radius-md)] font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Transaction
                </button>
              </div>
            </form>
          )}

          {showDeleteConfirm && (
            <div className="space-y-4">
              <div className="bg-[var(--color-danger)]/10 border border-[var(--color-danger)]/30 rounded-[var(--radius-lg)] p-4">
                <h3 className="text-lg font-semibold text-[var(--color-danger)] mb-2">Delete Transaction?</h3>
                <p className="text-sm text-[var(--color-text-secondary)]">
                  Are you sure you want to delete "{transaction.title}"? This action cannot be undone.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 py-3 bg-[var(--color-background)] hover:bg-[var(--color-border)] rounded-[var(--radius-md)] font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 py-3 bg-[var(--color-danger)] hover:opacity-90 rounded-[var(--radius-md)] font-semibold transition-opacity"
                >
                  Yes, Delete
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
