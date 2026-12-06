import type { NsBsCountry, NsBsCountryPage } from "@/types"
import { API_ENDPOINTS, apiFetch, handleApiResponse } from "@/lib/api.ts"
import { useCallback, useEffect, useState } from "react"
import { toast } from "@/components/ui/toast.tsx"

/**
 * 创建Ns Bs 国家请求体
 */
export interface CreateNsBsCountryPayload {
  cid: number
  zh: string
  gb: string
  en: string
  icon: string
  tag: number
}

const fetchNsBsCountriesPage = async (
  page: number = 0,
  pageSize: number = 10,
  keyword: string = ""
): Promise<NsBsCountryPage> => {
  const trimmedKeyword = keyword.trim()
  let url: string
  if (trimmedKeyword) {
    // 服务端全量搜索：返回所有匹配的国家
    url = `${API_ENDPOINTS.NS_BS_COUNTRIES}?keyword=${encodeURIComponent(trimmedKeyword)}`
  } else {
    // 构造请求 URL，后端页码从 1 开始，所以 page + 1
    url = `${API_ENDPOINTS.NS_BS_COUNTRIES}?page=${page + 1}&size=${pageSize}`
  }
  const response = await apiFetch(url, { method: "GET" })
  if (!response.ok) {
    throw new Error(`获取Ns Bs 国家列表失败，状态码：${response.status}`)
  }

  const result = await response.json()
  // 兼容搜索接口返回数组或分页对象两种结构，统一归一化为分页结构
  if (Array.isArray(result)) {
    return { data: result, total: result.length, page: page + 1, size: result.length }
  }
  return result
}

export const useNsBsCountriesPage = (
  pageIndex: number,
  pageSize: number,
  keyword: string = ""
) => {
  // 任务分页数据状态
  const [data, setData] = useState<NsBsCountryPage | null>(null)
  // 加载中状态
  const [loading, setLoading] = useState(false)
  // 错误信息状态
  const [error, setError] = useState<Error | null>(null)

  // 使用 useCallback 缓存 fetch 函数，避免不必要的重复创建
  const fetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchNsBsCountriesPage(pageIndex, pageSize, keyword)
      setData(result)
    } catch (err) {
      setError(err as Error)
    } finally {
      // 无论成功失败，最终都关闭加载状态
      setLoading(false)
    }
  }, [pageIndex, pageSize, keyword])

  // 副作用：在 fetch 函数变化时自动加载数据
  useEffect(() => {
    const loadData = async () => {
      await fetch()
    }
    loadData()
  }, [fetch])

  return { data, loading, error, refetch: fetch }
}

export const useCreateNsBsCountry = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  /**
   * 创建Ns 国家
   * @param payload - 国家数据
   * @param onSuccess - 创建成功后的回调函数（可选）
   */
  const createNsBsCountry = useCallback(
    async (payload: CreateNsBsCountryPayload, onSuccess?: () => void) => {
      setLoading(true)
      setError(null)
      try {
        // 构造请求体：设置默认值，展开用户数据，最后对标题去空格

        const countryPayload = {
          cid: payload.cid,
          zh: payload.zh.trim(),
          gb: payload.gb.trim(),
          en: payload.en.trim(),
          icon: payload.icon.trim(),
          tag: payload.tag,
        }

        const res = await apiFetch(API_ENDPOINTS.NS_BS_COUNTRIES, {
          method: "POST",
          body: JSON.stringify(countryPayload),
        })
        await handleApiResponse(res, "create Ns Bs country country")
        onSuccess?.()
      } catch (err) {
        setError(err as Error)
        console.error("[useCreateNsCountry] error:", err)
        // 显示用户友好的错误提示
        toast.add({
          type: "warning",
          description: "添加国家失败，请重试",
        })
      } finally {
        setLoading(false)
      }
    },
    []
  )

  return { createNsBsCountry, loading, error }
}

export const useUpdateNsBsCountry = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const updateNsBsCountry = useCallback(
    async (
      {
        id,
        updates,
      }: {
        id: number
        updates: Partial<NsBsCountry>
      },
      onSuccess?: () => void
    ) => {
      setLoading(true)
      setError(null)
      try {
        // 发送 PUT 请求更新指定国家
        const res = await apiFetch(`${API_ENDPOINTS.NS_BS_COUNTRIES}/${id}`, {
          method: "PUT",
          body: JSON.stringify(updates),
        })
        await handleApiResponse(res, "update Ns country country")
        onSuccess?.()
      } catch (err) {
        setError(err as Error)
        console.error("[useUpdateNsCountry] error:", err)
        toast.add({
          type: "warning",
          description: "更新国家失败，请重试",
        })
      } finally {
        setLoading(false)
      }
    },
    []
  )

  return { updateNsBsCountry, loading, error }
}

export const useDeleteNsBsCountry = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const deleteNsBsCountry = useCallback(
    async (id: number, onSuccess?: () => void) => {
      setLoading(true)
      setError(null)
      try {
        // 发送 DELETE 请求删除指定国家
        const res = await apiFetch(`${API_ENDPOINTS.NS_BS_COUNTRIES}/${id}`, {
          method: "DELETE",
        })
        await handleApiResponse(res, "delete Ns Bs country country")
        onSuccess?.()
      } catch (err) {
        setError(err as Error)
        console.error("[useDeleteNsCountry] error:", err)
        // 显示用户友好的错误提示
        toast.add({
          type: "warning",
          description: "删除Ns Bs国家失败，请重试",
        })
      } finally {
        setLoading(false)
      }
    },
    []
  )

  return { deleteNsBsCountry, loading, error }
}