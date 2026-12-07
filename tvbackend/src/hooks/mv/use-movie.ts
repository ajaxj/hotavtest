import type { Movie, MoviePage } from "@/types"
import { API_ENDPOINTS, apiFetch, handleApiResponse } from "@/lib/api.ts"
import { useCallback, useEffect, useState } from "react"
import { toast } from "@/components/ui/toast.tsx"

/**
 * 创建 Tv Movie请求体
 */
export interface CreateMoviePayload {
  title: string
  category_id: number
}

const fetchMovies = async (
  page: number = 0,
  pageSize: number = 10,
  src: number = 0,
  category_id: number = 0,
  tag_id: number = 0,
  keyword: string = ""
): Promise<MoviePage> => {
  const trimmedKeyword = keyword.trim()
  // 过滤参数：传入大于 0 时拼接，否则不过滤
  const srcFilter = src > 0 ? `&src=${src}` : ""
  const categoryFilter = category_id > 0 ? `&cid=${category_id}` : ""
  const tagFilter = tag_id > 0 ? `&tid=${tag_id}` : ""
  let url: string
  if (trimmedKeyword) {
    // 服务端全量搜索：返回所有匹配的影片
    url = `${API_ENDPOINTS.MOVIES}?keyword=${encodeURIComponent(trimmedKeyword)}${srcFilter}${categoryFilter}${tagFilter}`
  } else {
    // 构造请求 URL，后端页码从 1 开始，所以 page + 1
    url = `${API_ENDPOINTS.MOVIES}?page=${page + 1}&size=${pageSize}${srcFilter}${categoryFilter}${tagFilter}`
  }
  const response = await apiFetch(url, { method: "GET" })
  if (!response.ok) {
    throw new Error(`获取 Movie 影片列表失败，状态码：${response.status}`)
  }

  const result = await response.json()
  // 兼容搜索接口返回数组或分页对象两种结构，统一归一化为分页结构
  if (Array.isArray(result)) {
    return { data: result, total: result.length, page: page + 1, size: result.length }
  }
  return result
}

export const useMovies = (
  pageIndex: number,
  pageSize: number,
  src: number,
  category_id: number = 0,
  tag_id: number = 0,
  keyword: string = "",
) => {
  // 任务分页数据状态
  const [data, setData] = useState<MoviePage | null>(null)
  // 加载中状态
  const [loading, setLoading] = useState(false)
  // 错误信息状态
  const [error, setError] = useState<Error | null>(null)

  // 使用 useCallback 缓存 fetch 函数，避免不必要的重复创建
  const fetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchMovies(pageIndex, pageSize, src, category_id, tag_id, keyword)
      setData(result)
    } catch (err) {
      setError(err as Error)
    } finally {
      // 无论成功失败，最终都关闭加载状态
      setLoading(false)
    }
  }, [pageIndex, pageSize, src, category_id, tag_id, keyword])

  // 副作用：在 fetch 函数变化时自动加载数据
  useEffect(() => {
    const loadData = async () => {
      await fetch()
    }
    loadData()
  }, [fetch])

  return { data, loading, error, refetch: fetch }
}

export const useCreateMovie = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  /**
   * 创建 影片
   * @param payload - 影片数据
   * @param onSuccess - 创建成功后的回调函数（可选）
   */
  const createMovie = useCallback(
    async (payload: CreateMoviePayload, onSuccess?: () => void) => {
      setLoading(true)
      setError(null)
      try {
        // 构造请求体：设置默认值，展开用户数据，最后对标题去空格

        const moviePayload = {
          title: payload.title.trim(),
          category_id: payload.category_id,
        }

        const res = await apiFetch(API_ENDPOINTS.MOVIES, {
          method: "POST",
          body: JSON.stringify(moviePayload),
        })
        await handleApiResponse(res, "create movie")
        onSuccess?.()
      } catch (err) {
        setError(err as Error)
        console.error("[useCreateMovie] error:", err)
        // 显示用户友好的错误提示
        toast.add({
          type: "warning",
          description: "添加影片失败，请重试",
        })
      } finally {
        setLoading(false)
      }
    },
    []
  )

  return { createMovie, loading, error }
}

export const useUpdateMovie = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const updateMovie = useCallback(
    async (
      {
        id,
        updates,
      }: {
        id: number
        updates: Partial<Movie>
      },
      onSuccess?: () => void
    ) => {
      setLoading(true)
      setError(null)
      try {
        // 发送 PUT 请求更新指定影片
        const res = await apiFetch(`${API_ENDPOINTS.MOVIES}/${id}`, {
          method: "PUT",
          body: JSON.stringify(updates),
        })
        await handleApiResponse(res, "update movie")
        onSuccess?.()
      } catch (err) {
        setError(err as Error)
        console.error("[useUpdateTempMovie] error:", err)
        toast.add({
          type: "warning",
          description: "更新影片失败，请重试",
        })
      } finally {
        setLoading(false)
      }
    },
    []
  )

  return { updateMovie, loading, error }
}

const fetchMovieDetail = async (id: number): Promise<Movie> => {
  // 详情接口 /movies/:id 只返回扁平字段，不包含 category / tags / res 等关联数据；
  // 列表接口支持按 id 过滤且会预加载关联数据，因此用它获取完整（含播放资源 res）的影片信息
  const url = `${API_ENDPOINTS.MOVIES}/${id}`
  const response = await apiFetch(url, { method: "GET" })
  if (!response.ok) {
    throw new Error(`获取 Movie 影片详情失败，状态码：${response.status}`)
  }
  const movie: Movie = await response.json()
  return movie
}

export const useMovieDetail = (id?: number) => {
  const [data, setData] = useState<Movie | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const fetch = useCallback(async () => {
    if (id === undefined || id === null) return
    setLoading(true)
    setError(null)
    try {
      const result = await fetchMovieDetail(id)
      setData(result)
    } catch (err) {
      setError(err as Error)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    const loadData = async () => {
      await fetch()
    }
    loadData()
  }, [fetch])

  return { data, loading, error, refetch: fetch }
}

export const useDeleteMovie = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const deleteMovie = useCallback(
    async (id: number, onSuccess?: () => void) => {
      setLoading(true)
      setError(null)
      try {
        // 发送 DELETE 请求删除指定影片
        const res = await apiFetch(`${API_ENDPOINTS.MOVIES}/${id}`, {
          method: "DELETE",
        })
        await handleApiResponse(res, "delete movie")
        onSuccess?.()
      } catch (err) {
        setError(err as Error)
        console.error("[useDeleteMovie] error:", err)
        // 显示用户友好的错误提示
        toast.add({
          type: "warning",
          description: "删除影片失败，请重试",
        })
      } finally {
        setLoading(false)
      }
    },
    []
  )

  return { deleteMovie, loading, error }
}