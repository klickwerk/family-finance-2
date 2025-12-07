"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { useFinanceStore } from "@/lib/store"
import { X, Plus, TagIcon } from "lucide-react"
import type { Tag } from "@/lib/types"

interface TagInputProps {
  selectedTags: Tag[]
  onTagsChange: (tags: Tag[]) => void
}

export function TagInput({ selectedTags, onTagsChange }: TagInputProps) {
  const [input, setInput] = useState("")
  const [showSuggestions, setShowSuggestions] = useState(false)
  const tags = useFinanceStore((state) => state.tags)
  const addTag = useFinanceStore((state) => state.addTag)
  const inputRef = useRef<HTMLInputElement>(null)

  const suggestedTags = tags.filter(
    (tag) => tag.name.toLowerCase().includes(input.toLowerCase()) && !selectedTags.some((st) => st.id === tag.id),
  )

  const handleAddTag = async (tag: Tag) => {
    onTagsChange([...selectedTags, tag])
    setInput("")
    setShowSuggestions(false)
  }

  const handleCreateTag = async () => {
    if (!input.trim()) return

    const colors = [
      "#06b6d4", // cyan
      "#8b5cf6", // purple
      "#ec4899", // pink
      "#f59e0b", // amber
      "#10b981", // green
      "#3b82f6", // blue
    ]

    const randomColor = colors[Math.floor(Math.random() * colors.length)]
    const newTag = await addTag(input.trim(), randomColor)

    if (newTag) {
      onTagsChange([...selectedTags, newTag])
    }
    setInput("")
    setShowSuggestions(false)
  }

  const handleRemoveTag = (tagId: string) => {
    onTagsChange(selectedTags.filter((t) => t.id !== tagId))
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      if (suggestedTags.length > 0) {
        handleAddTag(suggestedTags[0])
      } else if (input.trim()) {
        handleCreateTag()
      }
    }
  }

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (inputRef.current && !inputRef.current.contains(e.target as Node)) {
        setShowSuggestions(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <div className="relative">
      <label className="block text-sm font-medium mb-2 flex items-center gap-2">
        <TagIcon className="w-4 h-4" />
        Tags
      </label>

      {/* Selected tags */}
      {selectedTags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {selectedTags.map((tag) => (
            <span
              key={tag.id}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium text-white"
              style={{ backgroundColor: tag.color }}
            >
              {tag.name}
              <button type="button" onClick={() => handleRemoveTag(tag.id)} className="hover:opacity-70">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Input */}
      <div ref={inputRef}>
        <input
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
            setShowSuggestions(true)
          }}
          onFocus={() => setShowSuggestions(true)}
          onKeyDown={handleKeyDown}
          placeholder="Type to search or create tags..."
          className="w-full px-4 py-3 bg-[var(--color-background)] rounded-[var(--radius-md)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
        />

        {/* Suggestions dropdown */}
        {showSuggestions && (input || suggestedTags.length > 0) && (
          <div className="absolute z-10 w-full mt-1 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-md)] shadow-lg max-h-48 overflow-y-auto">
            {suggestedTags.length > 0 ? (
              <>
                {suggestedTags.map((tag) => (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => handleAddTag(tag)}
                    className="w-full px-4 py-2 text-left hover:bg-[var(--color-background)] transition-colors flex items-center gap-2"
                  >
                    <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: tag.color }} />
                    <span>{tag.name}</span>
                  </button>
                ))}
              </>
            ) : input.trim() ? (
              <button
                type="button"
                onClick={handleCreateTag}
                className="w-full px-4 py-2 text-left hover:bg-[var(--color-background)] transition-colors flex items-center gap-2 text-[var(--color-primary)]"
              >
                <Plus className="w-4 h-4" />
                <span>Create "{input}"</span>
              </button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
