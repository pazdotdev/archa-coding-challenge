import {useState, useEffect, useCallback} from 'react'
import type {Category} from '../types'
import * as api from '../api'

export function useCategories() {
    const [categories, setCategories] = useState<Category[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchCategories = useCallback(async () => {
        setLoading(true)
        setError(null)
        try {
            const data = await api.getCategories()
            setCategories(data)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load categories')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchCategories()
    }, [fetchCategories])

    const addCategory = async (name: string) => {
        await api.createCategory(name)
        await fetchCategories()
    }

    const editCategory = async (id: number, data: { name?: string; is_active?: boolean }) => {
        await api.updateCategory(id, data)
        await fetchCategories()
    }

    return {categories, loading, error, addCategory, editCategory, refresh: fetchCategories}
}
