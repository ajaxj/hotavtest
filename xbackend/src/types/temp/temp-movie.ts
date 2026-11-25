

import type {TempTag, TempCategory} from "@/types";


//
// "id": 20757,
//   "zh": "莎莉奶奶加入家庭乐趣",
//   "en": "莎莉奶奶加入家庭乐趣",
//   "img": "https://ic-vt-nss.xhcdn.com/a/MGVlMTljYzI0M2Q3NmNiMDU4ZWQ5OGQ5NTcwMzE3OTk/s(w:1280,h:720),webp/029/130/368/v2/2560x1440.203.webp",
//   "thumb": "https://ic-vt-nss.xhcdn.com/a/ZDkxNDc4MjU4OTJmZjZlNzE4YzQwZDQ5ZmRmOTdiMTc/s(w:526,h:298),webp/029/130/368/v2/526x298.203.webp",
//   "pre_img": "https://thumb-v8.xhcdn.com/a/_SN4Tt4TqXYTrU8A-g424w/029/130/368/526x298.s.webp",
//   "pre_video": "https://thumb-v8.xhcdn.com/a/q6PrQ-TxaOZYivD4RLzMYg/029/130/368/526x298.94.3.4.t.mp4",
//   "pre_trailer": "https://thumb-v8.xhcdn.com/a/Di85vhMT0wrFihDsWHFA1w/029/130/368/526x298.94.3.4.t.av1.mp4",
//   "video": "https://video-nss.xhcdn.com/cJjYsBfabYpjzoqjbSbIcQ==,1784386800/media=hls4/multi=256x144:144p:,426x240:240p:,854x480:480p:,1280x720:720p:,1920x1080:1080p:/029/130/368/_TPL_.av1.mp4.m3u8",
//   "mp4_video": "",
//   "fetch_url": "https://zh.xhamster.com/videos/grandma-sally-joins-the-family-fun-xhQ2FVC",
//   "channel": "Horny Household",
//   "channel_url": "https://zh.xhamster.com/channels/horny-household",
//   "actors": "",
//   "actors_url": "",
//   "size": "",
//   "duration": "612",
//   "hd": "",
//   "src": 1,
//   "status": 1,
//   "view": 629676,
//   "finished": "2026-07-18T17:27:35.097113+08:00",
//   "created": "2026-07-18T17:27:35.097113+08:00",
//   "updated": "2026-07-18T17:27:35.097113+08:00",
//   "category_id": 45,
//   "category": {
//   "id": 45,
//     "zh": "奶奶",
//     "en": "奶奶",
//     "parent": "流行类别 在罗马尼亚 ",
//     "img": "https://ic-tt-nss.xhcdn.com/a/MjRjOGZjNTQ3NzU2NGU4YjBhNDdkN2RhZjQwNDJkZmU/s(w:640,h:360)/tag/000/000/116/8ea3e280.jpg",
//     "fetch_url": "https://zh.xhamster.com/categories/granny",
//     "link_url": "",
//     "src": 1,
//     "status": 1,
//     "view": 0,
//     "total": 0,
//     "created": "2026-07-15T10:19:48.184207+08:00",
//     "updated": "2026-07-15T10:19:48.184207+08:00"
// },
export interface TempMovie {
    id: number
    zh: string
    en: string
    img: string
    thumb: string
    pre_img: string
    pre_video: string
    pre_trailer: string
    video: string
    mp4_video: string
    fetch_url: string
    channel: string
    channel_url: string
    actors: string
    actors_url: string
    size: string
    duration: string
    hd:string
    src: number
    /**
     * 0:待处理
     * 1: 抓取中
     * 2: 已完成
     */
    status: number
    view: number
    finished: string
    created: string
    updated: string
    category_id: number
    category: TempCategory
    tags: TempTag[]
}

export interface TempMoviePage {
    data: TempMovie[]
    total: number
    page: number
    size: number
}


export interface TempMovieDetail {
    tags: TempTag[]
}