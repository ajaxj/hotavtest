import type { Tag } from "@/types"


export interface Category {
  id: number
  name: string
  parent: number
  fetch_url: string
  src: number
  status: number
  total: number
  created: string
  updated: string
  tags?: Tag[]
}

export interface CategoryPage {
  data: Category[]
  total: number
  page: number
  size: number
}