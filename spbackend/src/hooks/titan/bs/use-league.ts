import type { TitanBsLeague, TitanBsLeaguePage } from "@/types"
import { API_ENDPOINTS, apiFetch, handleApiResponse } from "@/lib/api.ts"
import { useCallback, useEffect, useState } from "react"
import { toast } from "@/components/ui/toast.tsx"

/**
 * 创建 TITANBS 联赛请求体
 */
export interface CreateTitanBsLeaguePayload {
  lid: number
  zh: string
  gb: string
  en: string
  color: string
  country_id: number
}


const fetchTitanBsLeagues = async (
  page: number = 0,
  pageSize: number = 10,
  keyword: string = "",
  countryId: number = 0
): Promise<TitanBsLeaguePage> => {
  const trimmedKeyword = keyword.trim()
  // 国家过滤参数：传入大于 0 的国家 ID 时拼接，否则不过滤
  const countryFilter = countryId > 0 ? `&country_id=${countryId}` : ""
  let url: string
  if (trimmedKeyword) {
    // 服务端全量搜索：返回所有匹配的联赛
    url = `${API_ENDPOINTS.TITAN_BS_LEAGUES}?keyword=${encodeURIComponent(trimmedKeyword)}${countryFilter}`
  } else {
    // 构造请求 URL，后端页码从 1 开始，所以 page + 1
    url = `${API_ENDPOINTS.TITAN_BS_LEAGUES}?page=${page + 1}&size=${pageSize}${countryFilter}`
  }
  const response = await apiFetch(url, { method: "GET" })
  if (!response.ok) {
    throw new Error(`获取 TITANBS 联赛列表失败，状态码：${response.status}`)
  }

  const result = await response.json()
  // 兼容搜索接口返回数组或分页对象两种结构，统一归一化为分页结构
  if (Array.isArray(result)) {
    return { data: result, total: result.length, page: page + 1, size: result.length }
  }
  return result
}



export const useTitanBsLeagues = (
  pageIndex: number,
  pageSize: number,
  keyword: string = "",
  countryId: number = 0
) => {
  // 任务分页数据状态
  const [data, setData] = useState<TitanBsLeaguePage | null>(null)
  // 加载中状态
  const [loading, setLoading] = useState(false)
  // 错误信息状态
  const [error, setError] = useState<Error | null>(null)

  // 使用 useCallback 缓存 fetch 函数，避免不必要的重复创建
  const fetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchTitanBsLeagues(pageIndex, pageSize, keyword, countryId)
      setData(result)
    } catch (err) {
      setError(err as Error)
    } finally {
      // 无论成功失败，最终都关闭加载状态
      setLoading(false)
    }
  }, [pageIndex, pageSize, keyword, countryId])

  // 副作用：在 fetch 函数变化时自动加载数据
  useEffect(() => {
    const loadData = async () => {
      await fetch()
    }
    loadData()
  }, [fetch])

  return { data, loading, error ,refetch:fetch}
}


export const useCreateTitanBsLeague = ()=>{
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  /**
   * 创建 TITANBS 联赛
   * @param payload - 联赛数据
   * @param onSuccess - 创建成功后的回调函数（可选）
   */
  const createTitanBsLeague = useCallback(
    async (payload: CreateTitanBsLeaguePayload, onSuccess?: () => void) => {
      setLoading(true)
      setError(null)
      try {
        // 构造请求体：设置默认值，展开用户数据，最后对标题去空格

        const leaguePayload = {
          lid: payload.lid,
          zh: payload.zh.trim(),
          gb: payload.gb.trim(),
          en: payload.en.trim(),
          color: payload.color.trim(),

          country_id: payload.country_id,
        }

        const res = await apiFetch(API_ENDPOINTS.TITAN_BS_LEAGUES, {
          method: "POST",
          body: JSON.stringify(leaguePayload),
        })
        await handleApiResponse(res, "create TITANBS league league")
        onSuccess?.()
      } catch (err) {
        setError(err as Error)
        console.error("[useCreateTitanBsLeague] error:", err)
        // 显示用户友好的错误提示
        toast.add({
          type: "warning",
          description: "添加TITANBS联赛失败，请重试",
        })
      } finally {
        setLoading(false)
      }
    },
    []
  )

  return { createTitanBsLeague, loading, error }
}

export const useUpdateTitanBsLeague = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const updateTitanBsLeague = useCallback(
    async (
      {
        id,
        updates,
      }: {
        id: number
        updates: Partial<TitanBsLeague>
      },
      onSuccess?: () => void
    ) => {
      setLoading(true)
      setError(null)
      try {
        // 发送 PUT 请求更新指定联赛
        const res = await apiFetch(`${API_ENDPOINTS.TITAN_BS_LEAGUES}/${id}`, {
          method: "PUT",
          body: JSON.stringify(updates),
        })
        await handleApiResponse(res, "update TITANBS league league")
        onSuccess?.()
      } catch (err) {
        setError(err as Error)
        console.error("[useUpdateTitanBsLeague] error:", err)
        toast.add({
          type: "warning",
          description: "更新TITANBS联赛失败，请重试",
        })
      } finally {
        setLoading(false)
      }
    },
    []
  )

  return { updateTitanBsLeague, loading, error }
}


export const useDeleteTitanBsLeague = ()=>{
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const deleteTitanBsLeague = useCallback(async (id:number,onSuccess?:()=>void)=>{
    setLoading(true)
    setError(null)
    try {
      // 发送 DELETE 请求删除指定联赛
      const res = await apiFetch(`${API_ENDPOINTS.TITAN_BS_LEAGUES}/${id}`, {
        method: "DELETE",
      })
      await handleApiResponse(res, "delete TITANBS league league")
      onSuccess?.()
    } catch (err) {
      setError(err as Error)
      console.error("[useDeleteTitanBsLeague] error:", err)
      // 显示用户友好的错误提示
      toast.add({
        type: "warning",
        description: "删除TITANBS联赛失败，请重试",
      })
    } finally {
      setLoading(false)
    }
  },[])

  return { deleteTitanBsLeague, loading, error }
}