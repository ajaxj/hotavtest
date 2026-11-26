import { useCallback, useState } from "react"
import type { TempMovie } from "@/types"
import { API_ENDPOINTS, apiFetch, handleApiResponse } from "@/lib/api.ts"
import { toast } from "@/components/ui/toast.tsx"


/**
 *   PUT+ID 点击抓取电影的详情页和具体的播放地址
 */
export const useCmdTempMovieDetailById = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const cmdTempMovieDetailById = useCallback(
    async (
      {
        id,
        updates,
      }: {
        id: number
        updates: Partial<TempMovie>
      },
      onSuccess?: () => void
    ) => {
      setLoading(true)
      setError(null)
      try {
        // 发送 PUT 请求更新指定影片
        const res = await apiFetch(
          `${API_ENDPOINTS.CMD_TEMP_MOVIE_DETAIL_BY_ID}/${id}`,
          {
            method: "PUT",
            body: JSON.stringify(updates),
          }
        )
        await handleApiResponse(res, "update Temp movie movie")
        onSuccess?.()
      } catch (err) {
        setError(err as Error)
        console.error("[useCmdTempMovieDetailById] error:", err)
        toast.add({
          type: "warning",
          description: "命令影片详情失败，请重试",
        })
      } finally {
        setLoading(false)
      }
    },
    []
  )

  return { cmdTempMovieDetailById, loading, error }
}