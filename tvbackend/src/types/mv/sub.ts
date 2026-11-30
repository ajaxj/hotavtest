
// {
//   "id": 1,
//   "name": "吸血鬼",
//   "fetch_url": "/mhkh/index_1_289______1.html",
//   "status": 0,
//   "category_id": 1
// },


export interface Category {
  id: number
  name: string
  parent: number
  parent_category?: Category
}

export interface CategoryPage {
  data: Category[]
  total: number
  page: number
  size: number
}
