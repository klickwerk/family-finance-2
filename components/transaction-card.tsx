"use client"

import type React from "react"
import { useState, useRef } from "react"
import type { Transaction } from "@/lib/types"
import { Calendar, Repeat, Pencil, Trash2, Check } from "lucide-react"

interface TransactionCardProps {
  transaction: Transaction
  onClick?: () => void
  onEdit?: () => void
  onDelete?: () => void
  onComplete?: () => void
}

export function TransactionCard({ transaction, onClick, onEdit, onDelete, onComplete }: TransactionCardProps) {
  const [touchStart, setTouchStart] = useState(0)
  const [touchEnd, setTouchEnd] = useState(0)
  const [swipeAction, setSwipeAction] = useState<"complete" | "edit" | "delete" | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation()
    onEdit?.()
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX)
  }

  const handleTouchEnd = () => {
    const swipeDistance = touchStart - touchEnd
    const threshold = 100

    if (swipeDistance > threshold) {
      // Swiped left - show delete
      setSwipeAction("delete")
    } else if (swipeDistance < -threshold) {
      // Swiped right - show complete
      setSwipeAction("complete")
    } else {
      setSwipeAction(null)
    }

    setTouchStart(0)
    setTouchEnd(0)
  }

  const handleSwipeAction = (e: React.MouseEvent, action: "complete" | "edit" | "delete") => {
    e.stopPropagation()
    if (action === "complete") onComplete?.()
    if (action === "edit") onEdit?.()
    if (action === "delete") onDelete?.()
    setSwipeAction(null)
  }

  const formatAmount = (amount: number) => {
    return Math.round(amount).toString()
  }

  return (
    <div className="relative overflow-hidden">
      {/* Swipe Actions Background */}
      {swipeAction && (
        <div className="absolute inset-0 flex items-center justify-between px-4 z-0">
          {swipeAction === "complete" && (
            <button
              type="button"
              onClick={(e) => handleSwipeAction(e, "complete")}
              className="flex items-center gap-2 px-4 py-2 bg-[var(--color-income)] text-white rounded-lg font-medium"
            >
              <Check className="w-4 h-4" />
              Complete
            </button>
          )}
          {swipeAction === "delete" && (
            <button
              type="button"
              onClick={(e) => handleSwipeAction(e, "delete")}
              className="flex items-center gap-2 px-4 py-2 bg-[var(--color-expense)] text-white rounded-lg font-medium ml-auto"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          )}
        </div>
      )}

      {/* Card Content */}
      <div
        ref={cardRef}
        onClick={onClick}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="bg-[var(--color-background)] border border-[var(--color-border)] rounded-lg p-4 hover:border-[var(--color-primary)] transition-all cursor-pointer group relative z-10"
        style={{
          transform: swipeAction ? (swipeAction === "complete" ? "translateX(120px)" : "translateX(-120px)") : "none",
          transition: "transform 0.2s ease-out",
        }}
      >
        <div className="mb-3">
          <div
            className={`text-3xl font-bold leading-none ${
              transaction.type === "income" ? "text-[var(--color-income)]" : "text-[var(--color-expense)]"
            }`}
          >
            {transaction.type === "income" ? "+" : ""}
            {formatAmount(transaction.amount)} €
          </div>
        </div>

        <div className="mb-2">
          <h3 className="font-semibold text-base mb-0.5 truncate leading-tight">{transaction.title}</h3>
          <p className="text-xs text-gray-400 dark:text-gray-400 truncate">{transaction.category}</p>
        </div>

        <div className="flex items-center gap-3 text-xs text-[var(--color-subtle)] mb-2">
          {transaction.dueDate && (
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              <span>
                {new Date(transaction.dueDate).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "2-digit",
                })}
              </span>
            </div>
          )}
          {transaction.recurring !== "none" && (
            <div className="flex items-center gap-1">
              <Repeat className="w-3 h-3" />
              <span className="capitalize">{transaction.recurring}</span>
            </div>
          )}
        </div>

        {transaction.tags && transaction.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {transaction.tags.slice(0, 3).map((tag) => (
              <span
                key={tag.id}
                className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium text-white"
                style={{
                  backgroundColor: tag.color,
                }}
              >
                {tag.name}
              </span>
            ))}
            {transaction.tags.length > 3 && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium text-gray-300 bg-[var(--color-surface)]">
                +{transaction.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {transaction.notes && (
          <div className="mt-2 pt-2 border-t border-[var(--color-border)]">
            <p className="text-xs text-gray-400 dark:text-gray-400 line-clamp-2">{transaction.notes}</p>
          </div>
        )}

        {/* Edit button */}
        <button
          onClick={handleEdit}
          className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 p-1.5 bg-[var(--color-surface)] rounded-md hover:bg-[var(--color-primary)] hover:text-white transition-all shadow-sm"
          aria-label="Edit"
          type="button"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>

        {transaction.status === "completed" && (
          <div className="absolute top-3 left-3 w-2 h-2 bg-[var(--color-income)] rounded-full" />
        )}
      </div>
    </div>
  )
}
