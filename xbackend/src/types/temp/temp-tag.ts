// {
//   "id": 37560,
//   "name": "Granny Cumming-xh",
//   "fetch_url": "https://zh.xhamster.com/tags/granny-cumming",
//   "src": 1
// },
export interface TempTag {
    id: number
    name: string
    fetch_url: string
    src: number

}

export interface TempTagPage {
    data: TempTag[]
    total: number
    page: number
    size: number
}
