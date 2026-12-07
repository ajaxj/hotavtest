import type { Category, Tag, Res } from "@/types"

export interface Movie {
  id: number
  title: string
  img: string
  fetch_url: string
  actors: string
  director: string
  years: string
  src: number
  /**
   * 0:待处理
   * 1: 抓取中
   * 2: 已完成
   */
  status: number
  level: number
  hd: string
  view: number
  tv: number
  finished: string
  created: string
  updated: string
  category_id: number
  category: Category
  tags?: Tag[]
  res?: Res[]
}

export interface MoviePage {
  data: Movie[]
  total: number
  page: number
  size: number
}