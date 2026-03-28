import { renderHook, waitFor, act } from '@testing-library/react'
import { useCategories } from '../hooks/useCategories'
import * as api from '../api'
import { vi, describe, it, expect, beforeEach } from 'vitest'

vi.mock('../api')

const mockCategories = [
  { id: 1, name: 'Travel', is_active: true },
  { id: 2, name: 'Meals', is_active: false },
]

beforeEach(() => {
  vi.mocked(api.getCategories).mockResolvedValue(mockCategories)
})

describe('useCategories', () => {
  it('fetches categories on mount', async () => {
    const { result } = renderHook(() => useCategories())

    await waitFor(() => {
      expect(result.current.categories).toEqual(mockCategories)
    })

    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBeNull()
  })

  it('shows loading state while fetching', async () => {
    let resolveFetch!: (value: unknown) => void
    vi.mocked(api.getCategories).mockReturnValue(
      new Promise(resolve => { resolveFetch = resolve })
    )

    const { result } = renderHook(() => useCategories())

    await waitFor(() => {
      expect(result.current.loading).toBe(true)
    })

    resolveFetch(mockCategories)

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.categories).toEqual(mockCategories)
  })

  it('sets error when fetch fails', async () => {
    vi.mocked(api.getCategories).mockRejectedValue(new Error('Server error'))

    const { result } = renderHook(() => useCategories())

    await waitFor(() => {
      expect(result.current.error).toBe('Server error')
    })

    expect(result.current.categories).toEqual([])
  })

  it('addCategory calls API and refreshes', async () => {
    const { result } = renderHook(() => useCategories())

    await waitFor(() => {
      expect(result.current.categories).toEqual(mockCategories)
    })

    const created = { id: 3, name: 'Office', is_active: true }
    const updatedList = [...mockCategories, created]

    vi.mocked(api.createCategory).mockResolvedValue(created)
    vi.mocked(api.getCategories).mockResolvedValue(updatedList)

    await act(async () => {
      await result.current.addCategory('Office')
    })

    expect(api.createCategory).toHaveBeenCalledWith('Office')
    expect(result.current.categories).toEqual(updatedList)
  })

  it('editCategory calls API and refreshes', async () => {
    const { result } = renderHook(() => useCategories())

    await waitFor(() => {
      expect(result.current.categories).toEqual(mockCategories)
    })

    const updated = { id: 1, name: 'Travel Updated', is_active: true }
    const updatedList = [updated, mockCategories[1]]

    vi.mocked(api.updateCategory).mockResolvedValue(updated)
    vi.mocked(api.getCategories).mockResolvedValue(updatedList)

    await act(async () => {
      await result.current.editCategory(1, { name: 'Travel Updated' })
    })

    expect(api.updateCategory).toHaveBeenCalledWith(1, { name: 'Travel Updated' })
    expect(result.current.categories).toEqual(updatedList)
  })
})
