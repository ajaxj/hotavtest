import {
  useMovies,
  type CreateMoviePayload,
  useDeleteMovie,
  useCreateMovie,
  useUpdateMovie,
} from "@/hooks/mv/use-movie"
import type { Movie } from "@/types"
// UI 组件：表格相关
import {
  Table,
  TableBody,
  TableFooter,
  TableRow,
  TableCell,
  TableHeader,
  TableHead,
} from "@/components/ui/table"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button.tsx"
import {
  ChevronDownIcon,
  ChevronUpIcon,
  EditIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog.tsx"
import { Input } from "@/components/ui/input.tsx"
import { toast } from "@/components/ui/toast.tsx"
import { Link } from "react-router-dom"

/** 可排序的字段类型 */
type SortField = "id" | "src"
/** 排序方向：asc-升序，desc-降序 */
type SortOrder = "asc" | "desc"

/**
 * 表头排序图标组件
 * 当字段是当前排序字段时，显示升序/降序箭头
 */
const SortIcon = ({
                    field,
                    sortField,
                    sortOrder,
                  }: {
  field: SortField
  sortField: SortField
  sortOrder: SortOrder
}) => {
  // 如果不是当前排序字段，不显示图标
  if (sortField !== field) return null
  // 根据排序方向显示上箭头或下箭头
  return sortOrder === "asc" ? (
    <ChevronUpIcon className="ml-1 inline size-3" />
  ) : (
    <ChevronDownIcon className="ml-1 inline size-3" />
  )
}

interface MovieTableProps {
  categoryId?: number
  categoryName?: string
  tagId?: number
  tagName?: string
}

export const MovieTable = ({ categoryId, categoryName, tagId, tagName }: MovieTableProps) => {
  const [page, setPage] = useState(0)
  const [pageSize] = useState(15)

  // ======== 搜索与排序状态 ========
  const [searchTerm, setSearchTerm] = useState("") // 搜索关键词
  const [sortField, setSortField] = useState<SortField>("src") // 排序字段，默认按来源
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc") // 排序方向，默认降序（最新在前）

  // 搜索关键词变化时回到第一页，避免停留在无数据的高页码
  useEffect(() => {
    setPage(0)
  }, [searchTerm])

  // ======== 弹窗状态 ========
  const [createDialogOpen, setCreateDialogOpen] = useState(false) // 创建联赛弹窗开关
  const [editDialogOpen, setEditDialogOpen] = useState(false) // 编辑电影弹窗开关
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null) // 当前编辑的电影对象

  // ======== 创建电影表单状态 ========
  const [newMovieTitle, setNewMovieTitle] = useState("") // 新电影名字
  const [newMovieCategoryId, setNewMovieCategoryId] = useState(0) // 新电影分类ID


  // ======== 调用自定义 Hooks ========
  const { data, loading, error, refetch } = useMovies(page, pageSize, 1, categoryId ?? 0, tagId ?? 0, searchTerm) //查询电影列表（按分类/标签/关键词过滤，0 表示不过滤）
  const { deleteMovie, loading: deleting } = useDeleteMovie() //删除电影
  const { createMovie, loading: creating } = useCreateMovie() //添加电影
  const { updateMovie, loading: updating } = useUpdateMovie() //更新电影

  // ======== 前端搜索过滤 这里接口过来的data，需要套一个默认查询，然后再给table,好处是可以搜索，而且最后一页删除所有数据不会出错========
  // 注意：这里只在当前已加载的页面数据内搜索，不是服务端全量搜索
  const filteredTempMovie = (data?.data || []).filter(
    (movie) =>
      (movie.title ?? "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    // ||                // 匹配标题
    // league.en?.toLowerCase().includes(searchTerm.toLowerCase())            // 匹配描述
  )

  // ======== 前端排序 ========
  // 使用展开运算符创建副本，避免修改原数组
  const sortedMovieList = [...filteredTempMovie].sort((a, b) => {
    let comparison = 0
    switch (sortField) {
      // case "zh":
      //   comparison = a.zh.localeCompare(b.zh)                                  // 联赛名称按字符串排序
      //   break
      case "id":
        comparison = a.id - b.id // ID按数字排序
        break

    }
    // 根据排序方向取正或负值
    return sortOrder === "asc" ? comparison : -comparison
  })

  /**
   * 处理表头点击排序
   * 逻辑：点击同一列切换排序方向，点击不同列重置为升序
   */
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // 同一列：切换升序/降序
      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
    } else {
      // 不同列：设为新字段，默认升序
      setSortField(field)
      setSortOrder("asc")
    }
  }

  //添加Movie
  const handleCreateMovie = async () => {
    if (!newMovieTitle.trim()) return
    if (!newMovieCategoryId) return

    const payload: CreateMoviePayload = {
      title: newMovieTitle,
      category_id: newMovieCategoryId,
    }
    await createMovie(payload, () => {
      refetch()
      setCreateDialogOpen(false)
      setNewMovieTitle("")
      setNewMovieCategoryId(0)
      toast.add({
        type: "success",
        description: "添加电影成功",
      })
    })
  }

  //更新Movie
  const handleEditMovie = async () => {
    if (!editingMovie) return
    await updateMovie({ id: editingMovie.id, updates: editingMovie }, () => {
      refetch()
      setEditDialogOpen(false)
      setEditingMovie(null)
    })
  }

  /**
   * 打开编辑弹窗
   * 使用对象展开创建任务副本，避免直接修改原数据
   */
  const openEditDialog = (movie: Movie) => {
    setEditingMovie({ ...movie })
    setEditDialogOpen(true)
  }

  //删除Movie
  const handleDeleteMovie = async (id: number) => {
    await deleteMovie(id, () => {
      refetch()
    })
  }

  // 计算总页数（向上取整）
  const totalPages = data ? Math.ceil(data.total / pageSize) : 0

  // 错误状态渲染
  if (error) {
    return <div className="p-4 text-destructive">Error: {error.message}</div>
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        {/* 搜索输入框 */}
        <div className="relative max-w-sm flex-1">
          <SearchIcon className="absolute top-2 left-2.5 size-3.5 text-muted-foreground" />
          <Input
            placeholder="搜索电影..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8" // 左侧内边距留出图标位置
          />
        </div>
        <h1 className="text-2xl font-bold">
          {tagName
            ? `标签「${tagName}」的电影列表`
            : categoryName
              ? `${categoryName} 的电影列表`
              : "电影列表"}
        </h1>
        {/* 创建TempMovie弹窗 */}
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger>
            <Button>
              <PlusIcon className="size-3.5" />
              添加电影
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>添加电影</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium">Name</label>
                <Input
                  placeholder="输入电影名称"
                  value={newMovieTitle}
                  onChange={(e) => setNewMovieTitle(e.target.value)}
                  className="w-full"
                />
              </div>

              <div>
                <label className="text-xs font-medium">Status</label>
                <Input
                  placeholder="输入电影CategoryID"
                  value={newMovieCategoryId}
                  onChange={(e) =>
                    setNewMovieCategoryId(Number(e.target.value))
                  }
                  className="w-full"
                />
              </div>
            </div>
            <DialogFooter>
              {/* 提交按钮：创建中或标题为空时禁用 */}
              <Button
                onClick={handleCreateMovie}
                disabled={
                  creating || !newMovieTitle.trim() || !newMovieCategoryId
                }
              >
                {creating ? "创建中..." : "创建电影"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* ========== 表格 ========== */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead
              className="cursor-pointer hover:bg-muted/50"
              onClick={() => handleSort("id")}
            >
              ID{" "}
              <SortIcon
                field="id"
                sortField={sortField}
                sortOrder={sortOrder}
              />
            </TableHead>
            <TableHead>Name</TableHead>

            <TableHead>Category</TableHead>
            <TableHead>Tags</TableHead>

            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {/* 加载中状态 */}
          {loading ? (
            <TableRow>
              <TableCell
                colSpan={5}
                className="text-center text-muted-foreground"
              >
                加载中...
              </TableCell>
            </TableRow>
          ) : sortedMovieList.length === 0 ? (
            // 空数据状态
            <TableRow>
              <TableCell
                colSpan={3}
                className="text-center text-muted-foreground"
              >
                暂无电影
              </TableCell>
            </TableRow>
          ) : (
            sortedMovieList.map((movie) => (
              <TableRow key={movie.id}>
                <TableCell>{movie.id}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Link
                      to={`/mv/movies/${movie.id}`}
                      className="text-primary hover:underline"
                    >
                      {movie.title}
                    </Link>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Link
                      to={`/movies/${movie.category.id}`}
                      state={{ categoryName: movie.category?.name ?? "-" }}
                      className="text-primary hover:underline"
                    >
                      {movie.category?.name ?? "-"}
                    </Link>
                  </div>
                </TableCell>
                <TableCell>
                  {/*{(movie.tags ?? []).map((tag) => tag.name).join(", ") || "-"}*/}

                  {movie.tags && movie.tags.length > 0
                    ? movie.tags.map((tag, index) => (
                        <span key={tag.id}>
                          {index > 0 ? ", " : ""}
                          <Link
                            to={`/tag-movies/${tag.id}`}
                            state={{ tagName: tag.name }}
                            className="text-primary hover:underline"
                          >
                            {tag.name}
                          </Link>
                        </span>
                      ))
                    : "无"}
                </TableCell>
                {/*<TableCell>{movie.fetch_url}</TableCell>*/}

                <TableCell>
                  <div className="flex gap-1">
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      nativeButton={false}
                      render={
                        <a
                          href={`https://mjtt.org${movie.fetch_url}`}
                          target="_blank"
                          rel="noreferrer"
                        />
                      }
                      className="text-primary hover:underline"
                    >
                      <EditIcon className="size-3" />
                    </Button>

                    <Button
                      size="icon-xs"
                      variant="ghost"
                      onClick={() => openEditDialog(movie)}
                      disabled={updating}
                    >
                      <PencilIcon className="size-3" />
                    </Button>

                    <Button
                      size="icon-xs"
                      variant="ghost"
                      onClick={() => handleDeleteMovie(movie.id)}
                      disabled={deleting}
                    >
                      <TrashIcon className="size-3" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>

        {/* 表格底部：分页控件 */}
        <TableFooter>
          <TableRow>
            <TableCell colSpan={5} className="text-center">
              <div className="flex items-center justify-center gap-2">
                {/* 首页按钮 */}
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => setPage(0)}
                  disabled={page === 0 || loading}
                >
                  首页
                </Button>
                {/* 上一页按钮 */}
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={page === 0 || loading}
                >
                  上一页
                </Button>
                {/* 页码信息显示 */}
                <span className="text-xs text-muted-foreground">
                  第 {page + 1} 页 / 共 {totalPages} 页 (共 {data?.total || 0}{" "}
                  条)
                </span>
                {/* 下一页按钮 */}
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() =>
                    setPage((p) => Math.min(totalPages - 1, p + 1))
                  }
                  disabled={page >= totalPages - 1 || loading}
                >
                  下一页
                </Button>
                {/* 尾页按钮 */}
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => setPage(Math.max(0, totalPages - 1))}
                  disabled={page >= totalPages - 1 || loading}
                >
                  尾页
                </Button>
              </div>
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>

      {/* ========== 编辑联赛弹窗 ========== */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>编辑电影</DialogTitle>
          </DialogHeader>
          {/* 仅当 editingMovie 存在时渲染表单 */}
          {editingMovie && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium">Name</label>
                <Input
                  placeholder="输入电影名称"
                  value={editingMovie.title}
                  onChange={(e) =>
                    setEditingMovie({
                      ...editingMovie,
                      title: e.target.value,
                    })
                  }
                  className="w-full"
                />
              </div>

              <div>
                <label className="text-xs font-medium">Status</label>
                <Input
                  placeholder="输入电影分类ID"
                  value={editingMovie.category_id}
                  onChange={(e) =>
                    setEditingMovie({
                      ...editingMovie,
                      category_id: Number(e.target.value),
                    })
                  }
                  className="w-full"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            {/* 更新按钮 */}
            <Button onClick={handleEditMovie} disabled={updating}>
              {updating ? "更新中..." : "更新"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}