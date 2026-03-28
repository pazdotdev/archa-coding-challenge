import type {Category, Code} from '../types'
import {CodeItem} from './CodeItem'
import {CodeForm} from './CodeForm'

interface CodeListProps {
    category: Category
    codes: Code[]
    loading: boolean
    error: string | null
    onAdd: (data: { code: string; description?: string }) => Promise<void>
    onEdit: (id: number, data: { description?: string; is_active?: boolean }) => Promise<void>
}

export function CodeList({category, codes, loading, error, onAdd, onEdit}: CodeListProps) {
    return (
        <div className="panel">
            <h2>Codes — {category.name}</h2>
            <CodeForm onSubmit={onAdd}/>
            {loading && <p className="loading">Loading codes...</p>}
            {error && <p className="error">{error}</p>}
            {!loading && !error && codes.length === 0 && (
                <p className="empty">No codes in this category yet.</p>
            )}
            {!loading && <div className="list">
                {codes.map((code) => (
                    <CodeItem key={code.id} code={code} onEdit={onEdit}/>
                ))}
            </div>}
        </div>
    )
}
