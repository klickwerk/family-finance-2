"use client"

import { useState } from "react"
import { useFinanceStore } from "@/lib/store"
import { Filter, X, Search } from "lucide-react"
import type { BoardFilters } from "@/lib/types"

interface BoardFiltersProps {
  filters: BoardFilters
  onFiltersChange: (filters: BoardFilters) => void
}

export function BoardFilterComponent({ filters, onFiltersChange }: BoardFiltersProps) {
  const [showFilters, setShowFilters] = useState(false)
  const tags = useFinanceStore((state) => state.tags)

  const activeFilterCount =
    filters.tags.length +
    filters.categories.length +
    filters.types.length +
    (filters.minAmount !== undefined ? 1 : 0) +
    (filters.maxAmount !== undefined ? 1 : 0) +
    (filters.searchQuery ? 1 : 0)

  const toggleTag = (tagId: string) => {
    const newTags = filters.tags.includes(tagId) ? filters.tags.filter((id) => id !== tagId) : [...filters.tags, tagId]
    onFiltersChange({ ...filters, tags: newTags })
  }

  const toggleCategory = (category: string) => {
    const newCategories = filters.categories.includes(category)
      ? filters.categories.filter((c) => c !== category)
      : [...filters.categories, category]
    onFiltersChange({ ...filters, categories: newCategories })
  }

  const toggleType = (type: "income" | "expense") => {
    const newTypes = filters.types.includes(type) ? filters.types.filter((t) => t !== type) : [...filters.types, type]
    onFiltersChange({ ...filters, types: newTypes })
  }

  const clearFilters = () => {
    onFiltersChange({
      tags: [],
      categories: [],
      types: [],
      minAmount: undefined,
      maxAmount: undefined,
      searchQuery: "",
    })
  }

  const categories = [
    "Salary",
    "Freelance",
    "Investment",
    "Housing",
    "Food",
    "Transportation",
    "Utilities",
    "Entertainment",
    "Healthcare",
    "Other",
  ]

  return (
    <div className="mb-4">
      {/* Filter button and search */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-muted)]" />
          <input
            type="text"
            value={filters.searchQuery}
            onChange={(e) => onFiltersChange({ ...filters, searchQuery: e.target.value })}
            placeholder="Search transactions..."
            className="w-full pl-10 pr-4 py-3 bg-[var(--color-surface)] rounded-[var(--radius-md)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="px-4 py-3 bg-[var(--color-surface)] rounded-[var(--radius-md)] hover:bg-[var(--color-background)] transition-colors flex items-center gap-2 relative"
        >
          <Filter className="w-4 h-4" />
          <span className="hidden sm:inline">Filters</span>
          {activeFilterCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-[var(--color-primary)] text-white text-xs rounded-full flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Filters panel */}
      {showFilters && (
        <div className="mt-3 p-4 bg-[var(--color-surface)] rounded-[var(--radius-lg)] border border-[var(--color-border)] space-y-4">
          {/* Tags */}
          {tags.length > 0 && (
            <div>
              <label className="block text-sm font-medium mb-2">Tags</label>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggleTag(tag.id)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                      filters.tags.includes(tag.id)
                        ? "text-white"
                        : "bg-[var(--color-background)] text-[var(--color-muted)]"
                    }`}
                    style={filters.tags.includes(tag.id) ? { backgroundColor: tag.color } : {}}
                  >
                    {tag.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Types */}
          <div>
            <label className="block text-sm font-medium mb-2">Type</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => toggleType("income")}
                className={`px-4 py-2 rounded-[var(--radius-md)] text-sm font-medium transition-colors ${
                  filters.types.includes("income")
                    ? "bg-[var(--color-income)] text-white"
                    : "bg-[var(--color-background)] text-[var(--color-muted)]"
                }`}
              >
                Income
              </button>
              <button
                type="button"
                onClick={() => toggleType("expense")}
                className={`px-4 py-2 rounded-[var(--radius-md)] text-sm font-medium transition-colors ${
                  filters.types.includes("expense")
                    ? "bg-[var(--color-expense)] text-white"
                    : "bg-[var(--color-background)] text-[var(--color-muted)]"
                }`}
              >
                Expense
              </button>
            </div>
          </div>

          {/* Categories */}
          <div>
            <label className="block text-sm font-medium mb-2">Categories</label>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => toggleCategory(category)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    filters.categories.includes(category)
                      ? "bg-[var(--color-primary)] text-white"
                      : "bg-[var(--color-background)] text-[var(--color-muted)]"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Amount range */}
          <div>
            <label className="block text-sm font-medium mb-2">Amount Range</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min"
                value={filters.minAmount ?? ""}
                onChange={(e) =>
                  onFiltersChange({
                    ...filters,
                    minAmount: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="px-3 py-2 bg-[var(--color-background)] rounded-[var(--radius-md)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
              />
              <input
                type="number"
                placeholder="Max"
                value={filters.maxAmount ?? ""}
                onChange={(e) =>
                  onFiltersChange({
                    ...filters,
                    maxAmount: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="px-3 py-2 bg-[var(--color-background)] rounded-[var(--radius-md)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
              />
            </div>
          </div>

          {/* Clear filters */}
          {activeFilterCount > 0 && (
            <button
              onClick={clearFilters}
              className="w-full py-2 bg-[var(--color-background)] hover:bg-[var(--color-border)] rounded-[var(--radius-md)] text-sm font-medium transition-colors flex items-center justify-center gap-2"
            >
              <X className="w-4 h-4" />
              Clear all filters
            </button>
          )}
        </div>
      )}
    </div>
  )
}
