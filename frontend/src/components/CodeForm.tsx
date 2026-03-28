import { useState } from 'react'

interface CodeFormProps {
  onSubmit: (data: { code: string; description?: string }) => Promise<void>
}

export function CodeForm({ onSubmit }: CodeFormProps) {
  const [code, setCode] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim()) return
    setSubmitting(true)
    setError(null)
    try {
      await onSubmit({
        code: code.trim(),
        description: description.trim() || undefined,
      })
      setCode('')
      setDescription('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create code')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="inline-form">
      <input
        type="text"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="Code (e.g. TRV-AIR)"
        disabled={submitting}
      />
      <input
        type="text"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)"
        disabled={submitting}
      />
      <button type="submit" disabled={submitting || !code.trim()}>
        Add
      </button>
      {error && <p className="error">{error}</p>}
    </form>
  )
}
