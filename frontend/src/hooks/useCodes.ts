import {useState, useEffect, useCallback} from 'react'
import type {Code} from '../types'
import * as api from '../api'

export function useCodes(categoryId: number | null) {
    const [codes, setCodes] = useState<Code[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const fetchCodes = useCallback(async () => {
        if (categoryId === null) {
            setCodes([])
            return
        }
        setLoading(true)
        setError(null)
        try {
            const data = await api.getCodes(categoryId)
            setCodes(data)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load codes')
        } finally {
            setLoading(false)
        }
    }, [categoryId])

    useEffect(() => {
        fetchCodes()
    }, [fetchCodes])

    const addCode = async (data: { code: string; description?: string }) => {
        if (categoryId === null) return
        await api.createCode(categoryId, data)
        await fetchCodes()
    }

    const editCode = async (id: number, data: { description?: string; is_active?: boolean }) => {
        await api.updateCode(id, data)
        await fetchCodes()
    }

    return {codes, loading, error, addCode, editCode, refresh: fetchCodes}
}
