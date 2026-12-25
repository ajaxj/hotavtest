

import type {
  TitanBsMatch,
  TitanBsMatchPage,
} from "@/types"
import { API_ENDPOINTS, apiFetch, handleApiResponse } from "@/lib/api.ts"
import { useCallback, useEffect, useState } from "react"
import { toast } from "@/components/ui/toast.tsx"

/**
 * 创建 TITAN BS 比赛请求体
 */
export interface CreateTitanBsMatchPayload {
  mid: number
  match_time: string
  league_id: number
  home_id: number
  away_id: number
  // country_id: number
  status: number
  home_score: number
  away_score: number
  // home_score_half: number
  // away_score_half: number
  // home_red: number
  // away_red: number
  // home_yellow: number
  // away_yellow: number
  // home_corner: number
  // away_corner: number
}

const fetchTitanBsMatches = async (
  page: number = 0,
  pageSize: number = 10,
  keyword: string = "",
  status:number = -999
): Promise<TitanBsMatchPage> => {
  const trimmedKeyword = keyword.trim()
  let url: string
  if (trimmedKeyword) {
    // 服务端全量搜索：返回所有匹配的比赛
    url = `${API_ENDPOINTS.TITAN_BS_MATCHES}?keyword=${encodeURIComponent(trimmedKeyword)}`
  } else {
    // 构造请求 URL，后端页码从 1 开始，所以 page + 1
    url = `${API_ENDPOINTS.TITAN_BS_MATCHES}?page=${page + 1}&size=${pageSize}`
  }
  // 状态过滤：-999 表示不过滤（全部），其余值透传给后端
  if (status !== -999) {
    url += `&status=${status}`
  }
  const response = await apiFetch(url, { method: "GET" })
  if (!response.ok) {
    throw new Error(`获取 TITAN BS 比赛列表失败，状态码：${response.status}`)
  }

  const result = await response.json()
  // 兼容搜索接口返回数组或分页对象两种结构，统一归一化为分页结构
  if (Array.isArray(result)) {
    return { data: result, total: result.length, page: page + 1, size: result.length }
  }
  return result
}

export const useTitanBsMatchesPage = (
  pageIndex: number,
  pageSize: number,
  keyword: string = "",
  status: number = -999
) => {
  // 任务分页数据状态
  const [data, setData] = useState<TitanBsMatchPage | null>(null)
  // 加载中状态
  const [loading, setLoading] = useState(false)
  // 错误信息状态
  const [error, setError] = useState<Error | null>(null)

  // 使用 useCallback 缓存 fetch 函数，避免不必要的重复创建
  const fetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchTitanBsMatches(pageIndex, pageSize, keyword, status)
      setData(result)
    } catch (err) {
      setError(err as Error)
    } finally {
      // 无论成功失败，最终都关闭加载状态
      setLoading(false)
    }
  }, [pageIndex, pageSize, keyword, status])

  // 副作用：在 fetch 函数变化时自动加载数据
  useEffect(() => {
    const loadData = async () => {
      await fetch()
    }
    loadData()
  }, [fetch])

  return { data, loading, error, refetch: fetch }
}

export const useCreateTitanBsMatch = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  /**
   * 创建 TITAN BS 比赛
   * @param payload - 比赛数据
   * @param onSuccess - 创建成功后的回调函数（可选）
   */
  const createTitanBsMatch = useCallback(
    async (payload: CreateTitanBsMatchPayload, onSuccess?: () => void) => {
      setLoading(true)
      setError(null)
      try {
        // 构造请求体：设置默认值，展开用户数据，最后对标题去空格

        const matchPayload = {
          mid: payload.mid,
          match_time: payload.match_time,
          league_id: payload.league_id,
          home_id: payload.home_id,
          away_id: payload.away_id,
          status: payload.status,
          // home_score: payload.home_score,
          // away_score: payload.away_score,
          // home_score_half: payload.home_score_half,
          // away_score_half: payload.away_score_half,
          // home_red: payload.home_red,
          // away_red: payload.away_red,
          // home_yellow: payload.home_yellow,
          // away_yellow: payload.away_yellow,
          // home_corner: payload.home_corner,
          // away_corner: payload.away_corner,
          // country_id: payload.country_id,
        }

        const res = await apiFetch(API_ENDPOINTS.TITAN_BS_MATCHES, {
          method: "POST",
          body: JSON.stringify(matchPayload),
        })
        await handleApiResponse(res, "create TITAN BS match match")
        onSuccess?.()
      } catch (err) {
        setError(err as Error)
        console.error("[useCreateTitanBsMatch] error:", err)
        // 显示用户友好的错误提示
        toast.add({
          type: "warning",
          description: "添加TITAN BS比赛失败，请重试",
        })
      } finally {
        setLoading(false)
      }
    },
    []
  )

  return { createTitanBsMatch, loading, error }
}

export const useUpdateTitanBsMatch = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const updateTitanBsMatch = useCallback(
    async (
      {
        mid,
        updates,
      }: {
        mid: number
        updates: Partial<TitanBsMatch>
      },
      onSuccess?: () => void
    ) => {
      setLoading(true)
      setError(null)
      try {
        // 发送 PUT 请求更新指定比赛
        const res = await apiFetch(`${API_ENDPOINTS.TITAN_BS_MATCHES}/${mid}`, {
          method: "PUT",
          body: JSON.stringify(updates),
        })
        await handleApiResponse(res, "update TITAN BS match match")
        onSuccess?.()
      } catch (err) {
        setError(err as Error)
        console.error("[useUpdateTitanBsMatch] error:", err)
        toast.add({
          type: "warning",
          description: "更新TITAN BS比赛失败，请重试",
        })
      } finally {
        setLoading(false)
      }
    },
    []
  )

  return { updateTitanBsMatch, loading, error }
}

export const useDeleteTitanBsMatch = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const deleteTitanBsMatch = useCallback(
    async (id: number, onSuccess?: () => void) => {
      setLoading(true)
      setError(null)
      try {
        // 发送 DELETE 请求删除指定比赛
        const res = await apiFetch(`${API_ENDPOINTS.TITAN_BS_MATCHES}/${id}`, {
          method: "DELETE",
        })
        await handleApiResponse(res, "delete TITAN BS match match")
        onSuccess?.()
      } catch (err) {
        setError(err as Error)
        console.error("[useDeleteTitanBsMatch] error:", err)
        // 显示用户友好的错误提示
        toast.add({
          type: "warning",
          description: "删除TITAN BS比赛失败，请重试",
        })
      } finally {
        setLoading(false)
      }
    },
    []
  )

  return { deleteTitanBsMatch, loading, error }
}