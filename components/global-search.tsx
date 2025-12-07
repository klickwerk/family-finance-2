"use client"

import { useState, useEffect, useRef } from "react"
import { Search, X } from "lucide-react"
import { useFinanceStore } from "@/lib/store"

export function GlobalSearch() {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)
  const transactions = useFinanceStore((state) => state.transactions)
  const budgets = useFinanceStore((state) => state.budgets)

  // Keyboard shortcut: Cmd+K or Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setIsOpen(true)
      }
      if (e.key === "Escape") {
        setIsOpen(false)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  const filteredTransactions = transactions.filter(
    (t) =>
      t.title.toLowerCase().includes(query.toLowerCase()) ||
      t.category.toLowerCase().includes(query.toLowerCase()) ||
      t.notes?.toLowerCase().includes(query.toLowerCase()),
  )

  const filteredBudgets = budgets.filter(
    (b) => b.name.toLowerCase().includes(query.toLowerCase()) || b.category.toLowerCase().includes(query.toLowerCase()),
  )

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed top-4 right-4 z-50 p-2 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg hover:bg-[var(--color-primary)] hover:text-white transition-all shadow-sm"
        aria-label="Search"
      >
        <Search className="w-5 h-5" />
      </button>
    )
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/80 z-40 backdrop-blur-sm" onClick={() => setIsOpen(false)} />

      {/* Search Modal */}
      <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl bg-[var(--color-background)] border border-[var(--color-border)] rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--color-border)]">
          <Search className="w-5 h-5 text-[var(--color-text-secondary)]" />
          <input
            ref={inputRef}
            type="text"
            /* Clearer placeholder text */
            placeholder="Search transactions and budgets..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent outline-none text-base"
          />
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="p-1 hover:bg-[var(--color-surface)] rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {query.length > 0 ? (
            <>
              {filteredTransactions.length > 0 && (
                <div className="mb-4">
                  <div className="px-3 py-2 text-xs font-semibold text-[var(--color-muted)] uppercase">
                    Transactions ({filteredTransactions.length})
                  </div>
                  {filteredTransactions.slice(0, 5).map((transaction) => (
                    <div
                      key={transaction.id}
                      className="px-3 py-2 hover:bg-[var(--color-surface)] rounded-lg cursor-pointer"
                      onClick={() => setIsOpen(false)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">{transaction.title}</div>
                          <div className="text-xs text-[var(--color-muted)]">{transaction.category}</div>
                        </div>
                        <div
                          className={`font-semibold ${
                            transaction.type === "income" ? "text-[var(--color-income)]" : "text-[var(--color-expense)]"
                          }`}
                        >
                          {transaction.type === "income" ? "+" : ""}€{Math.round(transaction.amount)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {filteredBudgets.length > 0 && (
                <div>
                  <div className="px-3 py-2 text-xs font-semibold text-[var(--color-muted)] uppercase">
                    Budgets ({filteredBudgets.length})
                  </div>
                  {filteredBudgets.slice(0, 5).map((budget) => (
                    <div
                      key={budget.id}
                      className="px-3 py-2 hover:bg-[var(--color-surface)] rounded-lg cursor-pointer"
                      onClick={() => setIsOpen(false)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">{budget.name}</div>
                          <div className="text-xs text-[var(--color-muted)]">{budget.category}</div>
                        </div>
                        <div className="font-semibold">€{Math.round(budget.monthlyLimit)}/mo</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {filteredTransactions.length === 0 && filteredBudgets.length === 0 && (
                <div className="px-3 py-8 text-center text-[var(--color-muted)]">No results found</div>
              )}
            </>
          ) : (
            <div className="px-3 py-8 text-center text-[var(--color-muted)]">
              Start typing to search transactions and budgets
            </div>
          )}
        </div>
      </div>
    </>
  )
}
