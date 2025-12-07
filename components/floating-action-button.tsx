"use client"

import type React from "react"

import { useState } from "react"
import { Plus, X, Camera, Upload, Loader2, FileText } from "lucide-react"
import { useFinanceStore } from "@/lib/store"
import { useRouter } from "next/navigation"

export function FloatingActionButton() {
  const [isOpen, setIsOpen] = useState(false)
  const addTransaction = useFinanceStore((state) => state.addTransaction)
  const router = useRouter()
  const [formData, setFormData] = useState({
    title: "",
    amount: "",
    type: "expense" as "income" | "expense",
    category: "Uncategorized",
  })
  const [isScanning, setIsScanning] = useState(false)
  const [receiptImage, setReceiptImage] = useState<string | null>(null)
  const [extractedExpenses, setExtractedExpenses] = useState<
    Array<{
      title: string
      amount: string
      type: "income" | "expense"
      category: string
    }>
  >([])

  const handleQuickAdd = async () => {
    if (!formData.title || !formData.amount) return

    await addTransaction({
      title: formData.title,
      amount: Number.parseFloat(formData.amount),
      type: formData.type,
      status: "inbox",
      category: formData.category,
      recurring: "none",
    })

    setFormData({ title: "", amount: "", type: "expense", category: "Uncategorized" })
    setReceiptImage(null)
    setIsOpen(false)
    router.refresh()
  }

  const handleAddAllExpenses = async () => {
    for (const expense of extractedExpenses) {
      await addTransaction({
        title: expense.title,
        amount: Number.parseFloat(expense.amount),
        type: expense.type,
        status: "inbox",
        category: expense.category,
        recurring: "none",
      })
    }
    setExtractedExpenses([])
    setFormData({ title: "", amount: "", type: "expense", category: "Uncategorized" })
    setReceiptImage(null)
    setIsOpen(false)
    router.refresh()
  }

  const handleReceiptScan = async (file: File) => {
    setIsScanning(true)
    try {
      const reader = new FileReader()
      reader.onloadend = async () => {
        const base64Data = reader.result as string
        setReceiptImage(base64Data)

        const isPDF = file.type === "application/pdf"

        const response = await fetch("/api/scan-receipt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            image: base64Data,
            isPDF,
          }),
        })

        const data = await response.json()

        if (data.success) {
          if (data.expenses && Array.isArray(data.expenses)) {
            setExtractedExpenses(data.expenses)
          } else {
            setFormData({
              title: data.merchant || "",
              amount: data.amount?.toString() || "",
              type: "expense",
              category: data.category || "Uncategorized",
            })
          }
        }
      }
      reader.readAsDataURL(file)
    } catch (error) {
      console.error("[v0] Receipt scan error:", error)
    } finally {
      setIsScanning(false)
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleReceiptScan(file)
    }
  }

  return (
    <>
      {/* Backdrop */}
      {isOpen && <div className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm" onClick={() => setIsOpen(false)} />}

      {/* Quick Add Modal */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 bg-[var(--color-background)] border border-[var(--color-border)] rounded-2xl p-6 w-80 shadow-2xl max-h-[80vh] overflow-y-auto">
          <h3 className="text-lg font-semibold mb-4">Quick Add</h3>

          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              <label className="flex items-center justify-center gap-2 py-3 px-4 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg cursor-pointer hover:bg-[var(--color-surface)]/80 transition-all">
                <Camera className="w-4 h-4" />
                <span className="text-sm font-medium">Camera</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={handleFileInput}
                  disabled={isScanning}
                />
              </label>
              <label className="flex items-center justify-center gap-2 py-3 px-4 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg cursor-pointer hover:bg-[var(--color-surface)]/80 transition-all">
                <Upload className="w-4 h-4" />
                <span className="text-sm font-medium">Image</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileInput}
                  disabled={isScanning}
                />
              </label>
              <label className="flex items-center justify-center gap-2 py-3 px-4 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg cursor-pointer hover:bg-[var(--color-surface)]/80 transition-all">
                <FileText className="w-4 h-4" />
                <span className="text-sm font-medium">PDF</span>
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={handleFileInput}
                  disabled={isScanning}
                />
              </label>
            </div>

            {isScanning && (
              <div className="flex items-center justify-center gap-2 py-4 text-[var(--color-muted)]">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Analyzing document...</span>
              </div>
            )}

            {receiptImage && !isScanning && (
              <div className="relative">
                <img
                  src={receiptImage || "https://placehold.co/400x200?text=Document+preview"}
                  alt="Receipt or document preview"
                  className="w-full h-32 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => {
                    setReceiptImage(null)
                    setExtractedExpenses([])
                  }}
                  className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {extractedExpenses.length > 0 ? (
              <div className="space-y-3">
                <p className="text-sm font-medium text-[var(--color-muted)]">
                  Found {extractedExpenses.length} expenses:
                </p>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {extractedExpenses.map((expense, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-sm">{expense.title}</span>
                        <span
                          className={`font-bold ${expense.type === "income" ? "text-[var(--color-income)]" : "text-[var(--color-expense)]"}`}
                        >
                          {expense.type === "income" ? "+" : "-"}
                          {expense.amount} €
                        </span>
                      </div>
                      <span className="text-xs text-[var(--color-muted)]">{expense.category}</span>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleAddAllExpenses}
                  className="w-full py-3 bg-[var(--color-primary)] text-white rounded-lg font-medium hover:opacity-90 transition-all"
                >
                  Add All {extractedExpenses.length} Expenses
                </button>
              </div>
            ) : (
              <>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: "expense" })}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                      formData.type === "expense"
                        ? "bg-[var(--color-expense)] text-white"
                        : "bg-[var(--color-surface)] text-[var(--color-muted)]"
                    }`}
                  >
                    Expense
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: "income" })}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                      formData.type === "income"
                        ? "bg-[var(--color-income)] text-white"
                        : "bg-[var(--color-surface)] text-[var(--color-muted)]"
                    }`}
                  >
                    Income
                  </button>
                </div>

                <input
                  type="text"
                  placeholder="Merchant/Title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full p-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg focus:ring-2 focus:ring-[var(--color-primary)] outline-none"
                />

                <input
                  type="number"
                  placeholder="Amount"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="w-full p-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg focus:ring-2 focus:ring-[var(--color-primary)] outline-none"
                />

                <input
                  type="text"
                  placeholder="Category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full p-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg focus:ring-2 focus:ring-[var(--color-primary)] outline-none"
                />

                <button
                  type="button"
                  onClick={handleQuickAdd}
                  disabled={!formData.title || !formData.amount || isScanning}
                  className="w-full py-3 bg-[var(--color-primary)] text-white rounded-lg font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  Add to Inbox
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* FAB Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-24 right-6 z-50 w-16 h-16 
                   bg-gradient-to-br from-cyan-500 to-blue-600 
                   dark:from-cyan-400 dark:to-blue-500
                   text-white rounded-full shadow-2xl 
                   hover:scale-110 hover:animate-pulse active:scale-95 
                   transition-all duration-200 
                   flex items-center justify-center
                   border-4 border-white dark:border-gray-900"
        aria-label={isOpen ? "Close" : "Quick add transaction"}
      >
        {isOpen ? <X className="w-7 h-7" /> : <Plus className="w-7 h-7" />}
      </button>
    </>
  )
}
