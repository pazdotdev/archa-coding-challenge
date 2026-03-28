/// <reference types="@testing-library/jest-dom" />
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CategoryList } from '../components/CategoryList'
import { vi, describe, it, expect } from 'vitest'

const categories = [
  { id: 1, name: 'Travel', is_active: true },
  { id: 2, name: 'Office Supplies', is_active: false },
]

describe('CategoryList', () => {
  it('renders categories with names and status badges', () => {
    render(
      <CategoryList
        categories={categories}
        loading={false}
        error={null}
        selectedId={null}
        onSelect={vi.fn()}
        onAdd={vi.fn()}
        onEdit={vi.fn()}
      />,
    )

    expect(screen.getByText('Travel')).toBeInTheDocument()
    expect(screen.getByText('Office Supplies')).toBeInTheDocument()
    expect(screen.getByText('Active')).toBeInTheDocument()
    expect(screen.getByText('Inactive')).toBeInTheDocument()
  })

  it('shows loading state', () => {
    render(
      <CategoryList
        categories={[]}
        loading={true}
        error={null}
        selectedId={null}
        onSelect={vi.fn()}
        onAdd={vi.fn()}
        onEdit={vi.fn()}
      />,
    )

    expect(screen.getByText('Loading categories...')).toBeInTheDocument()
  })

  it('shows error state', () => {
    render(
      <CategoryList
        categories={[]}
        loading={false}
        error="Something went wrong"
        selectedId={null}
        onSelect={vi.fn()}
        onAdd={vi.fn()}
        onEdit={vi.fn()}
      />,
    )

    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
  })

  it('shows empty state', () => {
    render(
      <CategoryList
        categories={[]}
        loading={false}
        error={null}
        selectedId={null}
        onSelect={vi.fn()}
        onAdd={vi.fn()}
        onEdit={vi.fn()}
      />,
    )

    expect(screen.getByText('No categories yet.')).toBeInTheDocument()
  })

  it('calls onSelect when a category is clicked', async () => {
    const onSelect = vi.fn()

    render(
      <CategoryList
        categories={categories}
        loading={false}
        error={null}
        selectedId={null}
        onSelect={onSelect}
        onAdd={vi.fn()}
        onEdit={vi.fn()}
      />,
    )

    await userEvent.click(screen.getByText('Travel'))
    expect(onSelect).toHaveBeenCalledWith(1)
  })

  it('highlights the selected category', () => {
    render(
      <CategoryList
        categories={categories}
        loading={false}
        error={null}
        selectedId={1}
        onSelect={vi.fn()}
        onAdd={vi.fn()}
        onEdit={vi.fn()}
      />,
    )

    const travelItem = screen.getByText('Travel').closest('.list-item')
    expect(travelItem).toHaveClass('selected')
  })

  it('submits new category via the form', async () => {
    const onAdd = vi.fn().mockResolvedValue(undefined)

    render(
      <CategoryList
        categories={categories}
        loading={false}
        error={null}
        selectedId={null}
        onSelect={vi.fn()}
        onAdd={onAdd}
        onEdit={vi.fn()}
      />,
    )

    const input = screen.getByPlaceholderText('New category name')
    await userEvent.type(input, 'Entertainment')
    await userEvent.click(screen.getByText('Add'))

    expect(onAdd).toHaveBeenCalledWith('Entertainment')
  })
})
