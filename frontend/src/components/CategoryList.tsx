import type { Category } from '../types'
import { CategoryItem } from './CategoryItem'
import { CategoryForm } from './CategoryForm'

interface CategoryListProps {
  categories: Category[]
  loading: boolean
  error: string | null
  selectedId: number | null
  onSelect: (id: number) => void
  onAdd: (name: string) => Promise<void>
  onEdit: (id: number, data: { name?: string; is_active?: boolean }) => Promise<void>
}

export function CategoryList({
  categories,
  loading,
  error,
  selectedId,
  onSelect,
  onAdd,
  onEdit,
}: CategoryListProps) {
  return (
    <div className="panel">
      <h2>Expense Categories</h2>
      <CategoryForm onSubmit={onAdd} />
      {loading && <p className="loading">Loading categories...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && categories.length === 0 && (
        <p className="empty">No categories yet.</p>
      )}
      {!loading && <div className="list">
        {categories.map((cat) => (
          <CategoryItem
            key={cat.id}
            category={cat}
            isSelected={selectedId === cat.id}
            onSelect={onSelect}
            onEdit={onEdit}
          />
        ))}
      </div>}
    </div>
  )
}
