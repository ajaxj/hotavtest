import {
  useTitanBsMatchesPage,
  type CreateTitanBsMatchPayload,
  useDeleteTitanBsMatch,
  useCreateTitanBsMatch,
  useUpdateTitanBsMatch,
} from "@/hooks/titan/bs/use-match"
import type { TitanBsMatch } from "@/types"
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
import { useState } from "react"
import { Button } from "@/components/ui/button.tsx"
import {
  ChevronDownIcon,
  ChevronUpIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from "lucide-react"
import {
  Dialog,
  DialogContent, DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog.tsx"
import { Input } from "@/components/ui/input.tsx"
import { toast } from "@/components/ui/toast.tsx"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import { formatBeijingTime } from "@/lib/utils.ts"

/** 比赛状态文案映射：-999 代表不过滤（全部） */
const statusLabels: Record<number, string> = {
  [-999]: "全部",
  0: "未开始",
  1: "进行中",
  [-1]: "已结束",
}

/** 状态过滤下拉可选项 */
const statusFilterOptions = Object.entries(statusLabels).map(([value, label]) => ({
  value: Number(value),
  label,
}))



/** 可排序的字段类型 */
type SortField = "id" | "mid"
/** 排序方向：asc-升序，desc-降序 */
type SortOrder = "asc" | "desc"


/**
 * 表头排序图标组件
 * 当字段是当前排序字段时，显示升序/降序箭头
 */
const SortIcon = ({ field, sortField, sortOrder }: { field: SortField; sortField: SortField; sortOrder: SortOrder }) => {
  // 如果不是当前排序字段，不显示图标
  if (sortField !== field) return null
  // 根据排序方向显示上箭头或下箭头
  return sortOrder === "asc" ? (
    <ChevronUpIcon className="inline ml-1 size-3" />
  ) : (
    <ChevronDownIcon className="inline ml-1 size-3" />
  )
}


export const MatchTable = () => {
  const [page, setPage] = useState(0)
  const [pageSize] = useState(15)

  // ======== 搜索与排序状态 ========
  const [searchTerm, setSearchTerm] = useState("") // 搜索关键词
  const [statusFilter, setStatusFilter] = useState(-999) // 状态过滤，-999 为全部
  const [sortField, setSortField] = useState<SortField>("mid") // 排序字段，默认按创建时间
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc") // 排序方向，默认降序（最新在前）

  // ======== 弹窗状态 ========
  const [createDialogOpen, setCreateDialogOpen] = useState(false) // 创建比赛弹窗开关
  const [editDialogOpen, setEditDialogOpen] = useState(false) // 编辑比赛弹窗开关
  const [editingMatch, setEditingMatch] = useState<TitanBsMatch | null>(null) // 当前编辑的比赛对象

  // ======== 创建比赛表单状态 ========
  const [newTitanBsMatchMid, setNewTitanBsMatchMid] = useState(0) // 新比赛ID
  const [newTitanBsMatchMatchTime, setNewTitanBsMatchMatchTime] = useState("") // 新比赛时间
  const [newTitanBsMatchLeagueId, setNewTitanBsMatchLeagueId] = useState(0) // 新联赛ID
  const [newTitanBsMatchHomeId, setNewTitanBsMatchHomeId] = useState(0) // 新主队ID
  const [newTitanBsMatchAwayId, setNewTitanBsMatchAwayId] = useState(0) // 新客队ID
  const [newTitanBsMatchHomeScore, setNewTitanBsMatchHomeScore] = useState(0) // 新主队进球数
  const [newTitanBsMatchAwayScore, setNewTitanBsMatchAwayScore] = useState(0) // 新客队进球数
  const [newTitanBsMatchStatus, setNewTitanBsMatchStatus] = useState(0) // 新状态

  // ======== 调用自定义 Hooks ========
  const { data, loading, error, refetch } = useTitanBsMatchesPage(page, pageSize, "", statusFilter) //查询TITAN BS比赛列表
  const { deleteTitanBsMatch, loading: deleting } = useDeleteTitanBsMatch() //删除TITAN BS比赛
  const { createTitanBsMatch, loading: creating } = useCreateTitanBsMatch() //添加TITAN BS比赛
  const { updateTitanBsMatch, loading: updating } = useUpdateTitanBsMatch() //更新TITAN BS比赛

  // ======== 前端搜索过滤 这里接口过来的data，需要套一个默认查询，然后再给table,好处是可以搜索，而且最后一页删除所有数据不会出错========
  // 注意：这里只在当前已加载的页面数据内搜索，不是服务端全量搜索
  const filteredTitanBsMatch = (data?.data || []).filter((match) => {
    // 状态过滤：-999 为全部，其余按状态精确匹配
    if (statusFilter !== -999 && match.status !== statusFilter) return false
    const trimmed = searchTerm.trim()
    if (!trimmed) return true
    return match.mid === Number(trimmed)
    // ||                // 匹配标题
    // league.en?.toLowerCase().includes(searchTerm.toLowerCase())            // 匹配描述
  })

  // ======== 前端排序 ========
  // 使用展开运算符创建副本，避免修改原数组
  const sortedTitanBsMatchList = [...filteredTitanBsMatch].sort((a, b) => {
    let comparison = 0
    switch (sortField) {
      // case "zh":
      //   comparison = a.zh.localeCompare(b.zh)                                  // 比赛名称按字符串排序
      //   break
      case "id":
        comparison = a.id - b.id // ID按数字排序
        break
      case "mid":
        comparison = a.mid - b.mid // ID按数字排序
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

  //添加TitanBsMatch
  const handleCreateTitanBsMatch = async () => {
    if (!newTitanBsMatchMid) return
    if (!newTitanBsMatchMatchTime.trim()) return
    if (!newTitanBsMatchLeagueId) return
    if (!newTitanBsMatchHomeId) return
    if (!newTitanBsMatchAwayId) return

    if (!newTitanBsMatchHomeScore) return
    if (!newTitanBsMatchAwayScore) return
    if (!newTitanBsMatchStatus) return

    const payload: CreateTitanBsMatchPayload = {
      mid: newTitanBsMatchMid,
      match_time: newTitanBsMatchMatchTime,
      league_id: newTitanBsMatchLeagueId,
      home_id: newTitanBsMatchHomeId,
      away_id: newTitanBsMatchAwayId,
      home_score: newTitanBsMatchHomeScore,
      away_score: newTitanBsMatchAwayScore,
      status: newTitanBsMatchStatus,
    }
    await createTitanBsMatch(payload, () => {
      refetch()
      setCreateDialogOpen(false)
      setNewTitanBsMatchMid(0)
      setNewTitanBsMatchMatchTime("")
      setNewTitanBsMatchLeagueId(0)
      setNewTitanBsMatchHomeId(0)
      setNewTitanBsMatchAwayId(0)
      setNewTitanBsMatchHomeScore(0)
      setNewTitanBsMatchAwayScore(0)
      setNewTitanBsMatchStatus(0)
      toast.add({
        type: "success",
        description: "添加比赛成功",
      })
    })
  }

  //更新TitanBsMatch
  const handleEditTitanBsMatch = async () => {
    if (!editingMatch) return
    await updateTitanBsMatch(
      { mid: editingMatch.mid, updates: editingMatch },
      () => {
        refetch()
        setEditDialogOpen(false)
        setEditingMatch(null)
      }
    )
  }

  /**
   * 打开编辑弹窗
   * 使用对象展开创建比赛副本，避免直接修改原数据
   */
  const openEditDialog = (match: TitanBsMatch) => {
    setEditingMatch({ ...match })
    setEditDialogOpen(true)
  }

  //删除TitanBsMatch
  const handleDeleteTitanBsMatch = async (mid: number) => {
    await deleteTitanBsMatch(mid, () => {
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
        <div className="flex items-center gap-2 flex-1">
          {/* 搜索输入框 */}
          <div className="relative max-w-sm flex-1">
            <SearchIcon className="absolute top-2 left-2.5 size-3.5 text-muted-foreground" />
            <Input
              placeholder="搜索比赛..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8" // 左侧内边距留出图标位置
            />
          </div>

          {/* 状态过滤下拉 */}
          <Select
            value={String(statusFilter)}
            onValueChange={(v) => {
              if (!v) return
              setStatusFilter(Number(v))
              setPage(0) // 切换状态后回到第一页，避免停留在不存在的页码
            }}
          >
            <SelectTrigger size="sm" className="w-[130px]">
              <SelectValue>
                {statusLabels[statusFilter] ?? "全部"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {statusFilterOptions.map((opt) => (
                <SelectItem key={opt.value} value={String(opt.value)}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* 创建TitanBsMatch弹窗 */}
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger>
            <Button>
              <PlusIcon className="size-3.5" />
              添加比赛
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>添加比赛</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium">Mid</label>
                <Input
                  placeholder="输入比赛ID"
                  value={newTitanBsMatchMid}
                  onChange={(e) => setNewTitanBsMatchMid(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">Zh</label>
                <Input
                  placeholder="输入比赛时间"
                  value={newTitanBsMatchMatchTime}
                  onChange={(e) => setNewTitanBsMatchMatchTime(e.target.value)}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">LeagueId</label>
                <Input
                  placeholder="输入联赛ID"
                  value={newTitanBsMatchLeagueId}
                  onChange={(e) => setNewTitanBsMatchLeagueId(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">HomeId</label>
                <Input
                  placeholder="输入主队ID"
                  value={newTitanBsMatchHomeId}
                  onChange={(e) => setNewTitanBsMatchHomeId(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">AwayId</label>
                <Input
                  placeholder="输入客队ID"
                  value={newTitanBsMatchAwayId}
                  onChange={(e) => setNewTitanBsMatchAwayId(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <label className="text-xs font-medium">Status</label>
                <Input
                  placeholder="输入比赛状态"
                  value={newTitanBsMatchStatus}
                  onChange={(e) =>
                    setNewTitanBsMatchStatus(Number(e.target.value))
                  }
                  className="w-full"
                />
              </div>
            </div>
            <DialogFooter>
              {/* 提交按钮：创建中或标题为空时禁用 */}
              <Button
                onClick={handleCreateTitanBsMatch}
                disabled={creating || !newTitanBsMatchMatchTime.trim()}
              >
                {creating ? "创建中..." : "创建"}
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
            <TableHead
              className="cursor-pointer hover:bg-muted/50"
              onClick={() => handleSort("mid")}
            >
              Mid{" "}
              <SortIcon
                field="mid"
                sortField={sortField}
                sortOrder={sortOrder}
              />
            </TableHead>
            <TableHead>MatchTime</TableHead>
            <TableHead>LeagueId</TableHead>
            <TableHead>主队</TableHead>
            <TableHead>客队</TableHead>
            <TableHead>总分进球</TableHead>
            <TableHead>第一局</TableHead>
            <TableHead>第二局</TableHead>
            <TableHead>第三局</TableHead>
            <TableHead>第四局</TableHead>
            <TableHead>比赛状态</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {/* 加载中状态 */}
          {loading ? (
            <TableRow>
              <TableCell
                colSpan={13}
                className="text-center text-muted-foreground"
              >
                加载中...
              </TableCell>
            </TableRow>
          ) : sortedTitanBsMatchList.length === 0 ? (
            // 空数据状态
            <TableRow>
              <TableCell
                colSpan={13}
                className="text-center text-muted-foreground"
              >
                暂无比赛
              </TableCell>
            </TableRow>
          ) : (
            sortedTitanBsMatchList.map((match) => (
              <TableRow key={match.id}>
                <TableCell>{match.id}</TableCell>
                <TableCell>{match.mid}</TableCell>
                <TableCell>{formatBeijingTime(match.match_time)}</TableCell>
                <TableCell>{match.league?.zh || "-"}</TableCell>
                <TableCell>{match.home_team?.zh || "-"}</TableCell>
                <TableCell>{match.away_team?.zh || "-"}</TableCell>
                <TableCell>{match.home_score}-{match.away_score}</TableCell>
                <TableCell>{match.home_one}-{match.away_one}</TableCell>
                <TableCell>{match.home_two}-{match.away_two}</TableCell>
                <TableCell>{match.home_three}-{match.away_three}</TableCell>
                <TableCell>{match.home_four}-{match.away_four}</TableCell>
                <TableCell>{statusLabels[match.status] ?? `未知(${match.status})`}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      onClick={() => openEditDialog(match)}
                      disabled={updating}
                    >
                      <PencilIcon className="size-3" />
                    </Button>

                    <Button
                      size="icon-xs"
                      variant="ghost"
                      onClick={() => handleDeleteTitanBsMatch(match.id)}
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
            <TableCell colSpan={10} className="text-center">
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

      {/* ========== 编辑比赛弹窗 ========== */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>编辑比赛</DialogTitle>
          </DialogHeader>
          {/* 仅当 editingMatch 存在时渲染表单 */}
          {editingMatch && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium">Lid</label>
                <Input
                  placeholder="输入联赛ID"
                  value={editingMatch.league_id}
                  onChange={(e) =>
                    setEditingMatch({
                      ...editingMatch,
                      league_id: Number(e.target.value),
                    })
                  }
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">HomeId</label>
                <Input
                  placeholder="输入主队ID"
                  value={editingMatch.home_id}
                  onChange={(e) =>
                    setEditingMatch({
                      ...editingMatch,
                      home_id: Number(e.target.value),
                    })
                  }
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">AwayId</label>
                <Input
                  placeholder="输入客队ID"
                  value={editingMatch.away_id}
                  onChange={(e) =>
                    setEditingMatch({
                      ...editingMatch,
                      away_id: Number(e.target.value),
                    })
                  }
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">HomeScore</label>
                <Input
                  placeholder="输入主队比分"
                  value={editingMatch.home_score}
                  onChange={(e) =>
                    setEditingMatch({
                      ...editingMatch,
                      home_score: Number(e.target.value),
                    })
                  }
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">AwayScore</label>
                <Input
                  placeholder="输入客队比分"
                  value={editingMatch.away_score}
                  onChange={(e) =>
                    setEditingMatch({
                      ...editingMatch,
                      away_score: Number(e.target.value),
                    })
                  }
                  className="w-full"
                />
              </div>

              <div>
                <label className="text-xs font-medium">Status</label>
                <Input
                  placeholder="输入比赛状态"
                  value={editingMatch.status}
                  onChange={(e) =>
                    setEditingMatch({
                      ...editingMatch,
                      status: Number(e.target.value),
                    })
                  }
                  className="w-full"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            {/* 更新按钮 */}
            <Button onClick={handleEditTitanBsMatch} disabled={updating}>
              {updating ? "更新中..." : "更新"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}