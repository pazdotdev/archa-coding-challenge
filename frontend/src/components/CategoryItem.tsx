import { useState } from 'react'
import type { Category } from '../types'
import { StatusBadge } from './StatusBadge'

interface CategoryItemProps {
  category: Category
  isSelected: boolean
  onSelect: (id: number) => void
  onEdit: (id: number, data: { name?: string; is_active?: boolean }) => Promise<void>
}

export function CategoryItem({ category, isSelected, onSelect, onEdit }: CategoryItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState(category.name)
  const [isActive, setIsActive] = useState(category.is_active)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    try {
      await onEdit(category.id, { name: name.trim(), is_active: isActive })
      setIsEditing(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setName(category.name)
    setIsActive(category.is_active)
    setError(null)
    setIsEditing(false)
  }

  if (isEditing) {
    return (
      <div className={`list-item editing ${isSelected ? 'selected' : ''}`}>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={saving}
        />
        <label>
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            disabled={saving}
          />
          Active
        </label>
        <div className="item-actions">
          <button onClick={handleSave} disabled={saving || !name.trim()}>
            Save
          </button>
          <button onClick={handleCancel} disabled={saving}>
            Cancel
          </button>
        </div>
        {error && <p className="error">{error}</p>}
      </div>
    )
  }

  return (
    <div
      className={`list-item ${isSelected ? 'selected' : ''} ${!category.is_active ? 'item-inactive' : ''}`}
      onClick={() => onSelect(category.id)}
    >
      <span className="item-name">{category.name}</span>
      <StatusBadge isActive={category.is_active} />
      <button
        className="btn-edit"
        onClick={(e) => {
          e.stopPropagation()
          setIsEditing(true)
        }}
      >
        Edit
      </button>
    </div>
  )
}
