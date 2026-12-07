import { MovieTable } from "@/components/mv/MovieTable.tsx"
import { useLocation, useNavigate, useParams } from "react-router-dom"
import { Button } from "@/components/ui/button.tsx"
import { ArrowLeftIcon } from "lucide-react"

interface LocationState {
  tagName?: string
}

export default function MovieListByTag() {
  const { tagId } = useParams<{ tagId: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as LocationState | null

  const id = tagId ? Number(tagId) : undefined
  const tagName = state?.tagName

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeftIcon className="size-4" />
          返回上一页
        </Button>
      </div>
      {id !== undefined && !Number.isNaN(id) ? (
        <MovieTable tagId={id} tagName={tagName} />
      ) : (
        <div className="p-4 text-destructive">无效的标签 ID</div>
      )}
    </div>
  )
}