import type { NsBsTeam, NsBsTeamPage } from "@/types"
import { API_ENDPOINTS, apiFetch, handleApiResponse } from "@/lib/api.ts"
import { useCallback, useEffect, useState } from "react"
import { toast } from "@/components/ui/toast.tsx"

/**
 * 创建NSBS 球队请求体
 */
export interface CreateNsBsTeamPayload {
  tid: number
  zh: string
  gb: string
  en: string
  icon: string
  rank: string
}

const fetchNsBsTeamsPage = async (
  page: number = 0,
  pageSize: number = 10,
  keyword: string = "",
  leagueId: number = 0
): Promise<NsBsTeamPage> => {
  const trimmedKeyword = keyword.trim()
  // 联赛过滤参数：传入大于 0 的联赛 lid 时拼接，否则不过滤
  const leagueFilter = leagueId > 0 ? `&league_id=${leagueId}` : ""
  let url: string
  if (trimmedKeyword) {
    // 服务端全量搜索：返回所有匹配的球队
    url = `${API_ENDPOINTS.NS_BS_TEAMS}?keyword=${encodeURIComponent(trimmedKeyword)}${leagueFilter}`
  } else {
    // 构造请求 URL，后端页码从 1 开始，所以 page + 1
    url = `${API_ENDPOINTS.NS_BS_TEAMS}?page=${page + 1}&size=${pageSize}${leagueFilter}`
  }
  const response = await apiFetch(url, { method: "GET" })
  if (!response.ok) {
    throw new Error(`获取NSBS 球队列表失败，状态码：${response.status}`)
  }

  const result = await response.json()
  // 兼容搜索接口返回数组或分页对象两种结构，统一归一化为分页结构
  if (Array.isArray(result)) {
    return { data: result, total: result.length, page: page + 1, size: result.length }
  }
  return result
}

export const useNsBsTeamsPage = (
  pageIndex: number,
  pageSize: number,
  keyword: string = "",
  leagueId: number = 0
) => {
  // 任务分页数据状态
  const [data, setData] = useState<NsBsTeamPage | null>(null)
  // 加载中状态
  const [loading, setLoading] = useState(false)
  // 错误信息状态
  const [error, setError] = useState<Error | null>(null)

  // 使用 useCallback 缓存 fetch 函数，避免不必要的重复创建
  const fetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchNsBsTeamsPage(pageIndex, pageSize, keyword, leagueId)
      setData(result)
    } catch (err) {
      setError(err as Error)
    } finally {
      // 无论成功失败，最终都关闭加载状态
      setLoading(false)
    }
  }, [pageIndex, pageSize, keyword, leagueId])

  // 副作用：在 fetch 函数变化时自动加载数据
  useEffect(() => {
    const loadData = async () => {
      await fetch()
    }
    loadData()
  }, [fetch])

  return { data, loading, error, refetch: fetch }
}

export const useCreateNsBsTeam = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  /**
   * 创建NSBS 球队
   * @param payload - 球队数据
   * @param onSuccess - 创建成功后的回调函数（可选）
   */
  const createNsBsTeam = useCallback(
    async (payload: CreateNsBsTeamPayload, onSuccess?: () => void) => {
      setLoading(true)
      setError(null)
      try {
        // 构造请求体：设置默认值，展开用户数据，最后对标题去空格

        const teamPayload = {
          tid: payload.tid,
          zh: payload.zh.trim(),
          gb: payload.gb.trim(),
          en: payload.en.trim(),
          icon: payload.icon.trim(),
          rank: payload.rank.trim(),
        }

        const res = await apiFetch(API_ENDPOINTS.NS_BS_TEAMS, {
          method: "POST",
          body: JSON.stringify(teamPayload),
        })
        await handleApiResponse(res, "create Ns team team")
        onSuccess?.()
      } catch (err) {
        setError(err as Error)
        console.error("[useCreateNsTeam] error:", err)
        // 显示用户友好的错误提示
        toast.add({
          type: "warning",
          description: "添加球队失败，请重试",
        })
      } finally {
        setLoading(false)
      }
    },
    []
  )

  return { createNsBsTeam, loading, error }
}

export const useUpdateNsBsTeam = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const updateNsBsTeam = useCallback(
    async (
      {
        id,
        updates,
      }: {
        id: number
        updates: Partial<NsBsTeam>
      },
      onSuccess?: () => void
    ) => {
      setLoading(true)
      setError(null)
      try {
        // 发送 PUT 请求更新指定球队
        const res = await apiFetch(`${API_ENDPOINTS.NS_BS_TEAMS}/${id}`, {
          method: "PUT",
          body: JSON.stringify(updates),
        })
        await handleApiResponse(res, "update Ns team team")
        onSuccess?.()
      } catch (err) {
        setError(err as Error)
        console.error("[useUpdateNsTeam] error:", err)
        toast.add({
          type: "warning",
          description: "更新球队失败，请重试",
        })
      } finally {
        setLoading(false)
      }
    },
    []
  )

  return { updateNsBsTeam, loading, error }
}

export const useDeleteNsBsTeam = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const deleteNsBsTeam = useCallback(
    async (id: number, onSuccess?: () => void) => {
      setLoading(true)
      setError(null)
      try {
        // 发送 DELETE 请求删除指定球队
        const res = await apiFetch(`${API_ENDPOINTS.NS_BS_TEAMS}/${id}`, {
          method: "DELETE",
        })
        await handleApiResponse(res, "delete Ns team team")
        onSuccess?.()
      } catch (err) {
        setError(err as Error)
        console.error("[useDeleteNsTeam] error:", err)
        // 显示用户友好的错误提示
        toast.add({
          type: "warning",
          description: "删除球队失败，请重试",
        })
      } finally {
        setLoading(false)
      }
    },
    []
  )

  return { deleteNsBsTeam, loading, error }
}