"use client"

import { useEffect } from "react"
import { useFinanceStore } from "@/lib/store"

export function DataLoader() {
  const loadData = useFinanceStore((state) => state.loadData)

  useEffect(() => {
    loadData()
  }, [loadData])

  return null
}
