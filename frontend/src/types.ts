export interface Category {
  id: number
  name: string
  is_active: boolean
}

export interface Code {
  id: number
  category_id: number
  code: string
  description: string | null
  is_active: boolean
}
