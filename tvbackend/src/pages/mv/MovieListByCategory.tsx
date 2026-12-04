import { MovieTable } from "@/components/mv/MovieTable.tsx"
import { useLocation, useNavigate, useParams } from "react-router-dom"
import { Button } from "@/components/ui/button.tsx"
import { ArrowLeftIcon } from "lucide-react"

interface LocationState {
  categoryName?: string
}

export default function MovieListByCategory() {
  const { categoryId } = useParams<{ categoryId: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as LocationState | null

  const id = categoryId ? Number(categoryId) : undefined
  const categoryName = state?.categoryName

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeftIcon className="size-4" />
          返回上一页
        </Button>
      </div>
      {id !== undefined && !Number.isNaN(id) ? (
        <MovieTable categoryId={id} categoryName={categoryName} />
      ) : (
        <div className="p-4 text-destructive">无效的分类 ID</div>
      )}
    </div>
  )
}