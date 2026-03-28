import type { Category, Code } from './types'

const BASE_URL = 'http://localhost:8000'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.detail || `Request failed: ${res.status}`)
  }
  const data = await res.json()
  // await new Promise(resolve => setTimeout(resolve, 250)) // TODO: remove - fake delay for testing loading UX
  return data
}

export function getCategories(): Promise<Category[]> {
  return request('/categories')
}

export function createCategory(name: string): Promise<Category> {
  return request('/categories', {
    method: 'POST',
    body: JSON.stringify({ name }),
  })
}

export function updateCategory(
  id: number,
  data: { name?: string; is_active?: boolean },
): Promise<Category> {
  return request(`/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export function getCodes(categoryId: number): Promise<Code[]> {
  return request(`/categories/${categoryId}/codes`)
}

export function createCode(
  categoryId: number,
  data: { code: string; description?: string },
): Promise<Code> {
  return request(`/categories/${categoryId}/codes`, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function updateCode(
  id: number,
  data: { description?: string; is_active?: boolean },
): Promise<Code> {
  return request(`/codes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}
