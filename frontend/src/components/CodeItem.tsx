import { useState } from 'react'
import type { Code } from '../types'
import { StatusBadge } from './StatusBadge'

interface CodeItemProps {
  code: Code
  onEdit: (id: number, data: { description?: string; is_active?: boolean }) => Promise<void>
}

export function CodeItem({ code, onEdit }: CodeItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [description, setDescription] = useState(code.description ?? '')
  const [isActive, setIsActive] = useState(code.is_active)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    try {
      await onEdit(code.id, {
        description: description.trim() || undefined,
        is_active: isActive,
      })
      setIsEditing(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setDescription(code.description ?? '')
    setIsActive(code.is_active)
    setError(null)
    setIsEditing(false)
  }

  if (isEditing) {
    return (
      <div className="list-item editing">
        <strong>{code.code}</strong>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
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
          <button onClick={handleSave} disabled={saving}>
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
    <div className={`list-item ${!code.is_active ? 'item-inactive' : ''}`}>
      <strong>{code.code}</strong>
      <span className="item-description">{code.description || '—'}</span>
      <StatusBadge isActive={code.is_active} />
      <button className="btn-edit" onClick={() => setIsEditing(true)}>
        Edit
      </button>
    </div>
  )
}
