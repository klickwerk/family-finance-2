"use client"

import { useState } from "react"
import { useFinanceStore } from "@/lib/store"
import { TransactionCard } from "@/components/transaction-card"
import { TransactionDetailModal } from "@/components/transaction-detail-modal"
import { Plus } from "lucide-react"
import type { Transaction } from "@/lib/types"

export default function InboxPage() {
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null)
  const { transactions } = useFinanceStore()
  const inboxTransactions = transactions.filter((t) => t.status === "inbox")

  const handleEdit = (transaction: Transaction) => {
    setSelectedTransaction(transaction)
  }

  return (
    <div className="min-h-screen px-4 pt-8 pb-24">
      <div className="max-w-screen-xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2 text-[var(--color-foreground)]">Inbox</h1>
          <p className="text-[var(--color-text-secondary)]">Quick entry - add details later</p>
        </div>

        {/* Summary */}
        {inboxTransactions.length > 0 && (
          <div className="bg-[var(--color-surface)] rounded-[var(--radius-lg)] p-4 mb-6">
            <div className="flex items-center justify-between">
              <span className="text-[var(--color-text-secondary)]">Items to configure</span>
              <span className="text-2xl font-bold text-[var(--color-foreground)]">{inboxTransactions.length}</span>
            </div>
          </div>
        )}

        {/* Transactions List */}
        <div className="space-y-3">
          {inboxTransactions.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 rounded-full bg-[var(--color-surface)] flex items-center justify-center mx-auto mb-4">
                <Plus className="w-10 h-10 text-[var(--color-text-secondary)]" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-[var(--color-foreground)]">Your inbox is empty</h3>
              <p className="text-[var(--color-text-secondary)] max-w-md mx-auto">
                Use the + button to quickly add transactions. Configure them with dates and details later.
              </p>
            </div>
          ) : (
            inboxTransactions.map((transaction) => (
              <TransactionCard
                key={transaction.id}
                transaction={transaction}
                onClick={() => handleEdit(transaction)}
                onEdit={() => handleEdit(transaction)}
              />
            ))
          )}
        </div>
      </div>

      {selectedTransaction && (
        <TransactionDetailModal
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
          mode="edit"
        />
      )}
    </div>
  )
}
