import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { type Transaction } from "./types"
import { Clock, Calendar, ArrowRight, CheckCircle } from "lucide-react"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function categorizeTransaction(transaction: Transaction): "overdue" | "thisMonth" | "nextMonth" | "thisYear" | "completed" {
  if (transaction.status === "completed") {
    return "completed"
  }

  const now = new Date()
  const dueDate = transaction.dueDate ? new Date(transaction.dueDate) : null

  if (!dueDate) {
    return "thisYear"
  }

  const currentMonth = now.getMonth()
  const currentYear = now.getFullYear()
  const dueMonth = dueDate.getMonth()
  const dueYear = dueDate.getFullYear()

  if (dueDate < now && transaction.status !== "completed") {
    return "overdue"
  }

  if (dueYear === currentYear && dueMonth === currentMonth) {
    return "thisMonth"
  }

  if (dueYear === currentYear && dueMonth === currentMonth + 1) {
    return "nextMonth"
  }

  if (dueYear === currentYear) {
    return "thisYear"
  }

  return "thisYear"
}

export const columns = [
  {
    type: "overdue" as const,
    title: "Overdue",
    icon: Clock,
    color: "text-red-400",
  },
  {
    type: "thisMonth" as const,
    title: "This Month",
    icon: Calendar,
    color: "text-blue-400",
  },
  {
    type: "nextMonth" as const,
    title: "Next Month",
    icon: ArrowRight,
    color: "text-yellow-400",
  },
  {
    type: "thisYear" as const,
    title: "Later This Year",
    icon: Calendar,
    color: "text-green-400",
  },
  {
    type: "completed" as const,
    title: "Completed",
    icon: CheckCircle,
    color: "text-gray-400",
  },
]
