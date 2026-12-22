import {
  useTitanBsLeagues,
  type CreateTitanBsLeaguePayload,
  useDeleteTitanBsLeague,
  useCreateTitanBsLeague,
  useUpdateTitanBsLeague,
} from "@/hooks/titan/bs/use-league"
import type { TitanBsLeague } from "@/types"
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
import { Link } from "react-router-dom"



/** 可排序的字段类型 */
type SortField = "id" | "lid"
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


interface LeagueTableProps {
  // 可选：按国家 ID 过滤联赛列表（来自路由参数 /titan/bs/leagues/:countryId）
  countryId?: number
  // 可选：当前国家名称（来自路由 state），用于页面标题展示
  countryName?: string
}

export const LeagueTable = ({ countryId = 0, countryName }: LeagueTableProps) => {
  const [page, setPage] = useState(0)
  const [pageSize] = useState(15)

  // ======== 搜索与排序状态 ========
  const [searchTerm, setSearchTerm] = useState("") // 搜索关键词
  const [keyword, setKeyword] = useState("") // 实际提交到服务端的搜索关键词（防抖后）
  const [sortField, setSortField] = useState<SortField>("lid") // 排序字段，默认按创建时间
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc") // 排序方向，默认降序（最新在前）

  // 搜索关键词防抖：输入停止 300ms 后再提交到服务端，避免每次按键都发请求
  // 同时重置到第一页，保证分页从搜索结果开头展示
  useEffect(() => {
    const timer = setTimeout(() => {
      setKeyword(searchTerm)
      setPage(0)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchTerm])

  // ======== 弹窗状态 ========
  const [createDialogOpen, setCreateDialogOpen] = useState(false) // 创建联赛弹窗开关
  const [editDialogOpen, setEditDialogOpen] = useState(false) // 编辑联赛弹窗开关
  const [editingLeague, setEditingLeague] = useState<TitanBsLeague | null>(null) // 当前编辑的联赛对象

  // ======== 创建联赛表单状态 ========
  const [newTitanBsLeagueLid, setNewTitanBsLeagueLid] = useState(0) // 新联赛ID
  const [newTitanBsLeagueZh, setNewTitanBsLeagueZh] = useState("") // 新联赛名字
  const [newTitanBsLeagueGb, setNewTitanBsLeagueGb] = useState("") // 新联赛Gb
  const [newTitanBsLeagueEn, setNewTitanBsLeagueEn] = useState("") // 新联赛En
  const [newTitanBsLeagueColor, setNewTitanBsLeagueColor] = useState("") // 新联赛颜色
  const [newTitanBsLeagueCountryId, setNewTitanBsLeagueCountryId] = useState(0) // 新联赛国家ID

  // ======== 调用自定义 Hooks ========
  const { data, loading, error, refetch } = useTitanBsLeagues(page, pageSize, keyword, countryId) //查询TITANBS联赛列表（带服务端搜索与国家过滤）
  const { deleteTitanBsLeague, loading: deleting } = useDeleteTitanBsLeague() //删除TITANBS联赛
  const { createTitanBsLeague, loading: creating } = useCreateTitanBsLeague() //添加TITANBS联赛
  const { updateTitanBsLeague, loading: updating } = useUpdateTitanBsLeague() //更新TITANBS联赛

  // 国家切换时重置到第一页，避免停留在超出范围的页码；
  // 同时把创建表单的 CountryId 默认设为当前国家，方便在该国家下新建联赛。
  // 使用渲染期间调整状态的模式（React 官方推荐），避免 useEffect 中同步 setState 导致级联渲染
  const [prevCountryId, setPrevCountryId] = useState(countryId)
  if (prevCountryId !== countryId) {
    setPrevCountryId(countryId)
    setPage(0)
    if (countryId > 0) {
      setNewTitanBsLeagueCountryId(countryId)
    }
  }

  // ======== 服务端全量搜索：搜索结果由接口返回，这里不再做前端过滤 ========
  // keyword 非空时走服务端搜索接口（返回所有匹配项），为空时走正常分页接口

  // ======== 前端排序 ========
  // 使用展开运算符创建副本，避免修改原数组
  const sortedTitanBsLeagueList = [...(data?.data || [])].sort((a, b) => {
    let comparison = 0
    switch (sortField) {
      // case "zh":
      //   comparison = a.zh.localeCompare(b.zh)                                  // 联赛名称按字符串排序
      //   break
      case "id":
        comparison = a.id - b.id // ID按数字排序
        break
      case "lid":
        comparison = a.lid - b.lid // ID按数字排序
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

  //添加TitanBsLeague
  const handleCreateTitanBsLeague = async () => {
    if (!newTitanBsLeagueZh.trim()) return
    if (!newTitanBsLeagueGb.trim()) return
    if (!newTitanBsLeagueColor.trim()) return
    if (!newTitanBsLeagueEn.trim()) return

    const payload: CreateTitanBsLeaguePayload = {
      lid: newTitanBsLeagueLid,
      zh: newTitanBsLeagueZh,
      gb: newTitanBsLeagueGb,
      en: newTitanBsLeagueEn,
      color: newTitanBsLeagueColor,
      country_id: newTitanBsLeagueCountryId,
    }
    await createTitanBsLeague(payload, () => {
      refetch()
      setCreateDialogOpen(false)
      setNewTitanBsLeagueLid(0)
      setNewTitanBsLeagueZh("")
      setNewTitanBsLeagueGb("")
      setNewTitanBsLeagueEn("")
      setNewTitanBsLeagueColor("")
      setNewTitanBsLeagueCountryId(0)
      toast.add({
        type: "success",
        description: "添加联赛成功",
      })
    })
  }

  //更新TitanBsLeague
  const handleEditTitanBsLeague = async () => {
    if (!editingLeague) return
    await updateTitanBsLeague({id:editingLeague.id,updates:editingLeague},()=>{
      refetch()
      setEditDialogOpen(false)
      setEditingLeague(null)
    })
  }

  /**
   * 打开编辑弹窗
   * 使用对象展开创建任务副本，避免直接修改原数据
   */
  const openEditDialog = (league: TitanBsLeague) => {
    setEditingLeague({ ...league })
    setEditDialogOpen(true)
  }


  //删除TitanBsLeague
  const handleDeleteTitanBsLeague = async (id: number) => {
    await deleteTitanBsLeague(id, () => {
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
      {/* 国家过滤视图：展示当前国家名称，并提供返回国家列表的入口 */}
      {countryName && (
        <div className="flex items-center gap-2 text-sm">
          <Link
            to="/titan/bs/country-list"
            className="text-primary hover:underline"
          >
            ← 返回国家列表
          </Link>
          <span className="text-muted-foreground">当前国家：</span>
          <span className="font-medium">{countryName}</span>
        </div>
      )}
      <div className="flex items-center justify-between gap-4">
        {/* 搜索输入框 */}
        <div className="relative max-w-sm flex-1">
          <SearchIcon className="absolute top-2 left-2.5 size-3.5 text-muted-foreground" />
          <Input
            placeholder="搜索联赛..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8" // 左侧内边距留出图标位置
          />
        </div>

        {/* 创建TitanLeague弹窗 */}
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger>
            <Button>
              <PlusIcon className="size-3.5" />
              添加联赛
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>添加联赛</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium">Lid</label>
                <Input
                  placeholder="输入联赛ID"
                  value={newTitanBsLeagueLid}
                  onChange={(e) => setNewTitanBsLeagueLid(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">Zh</label>
                <Input
                  placeholder="输入联赛名称"
                  value={newTitanBsLeagueZh}
                  onChange={(e) => setNewTitanBsLeagueZh(e.target.value)}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">Gb</label>
                <Input
                  placeholder="输入联赛Gb"
                  value={newTitanBsLeagueGb}
                  onChange={(e) => setNewTitanBsLeagueGb(e.target.value)}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">En</label>
                <Input
                  placeholder="输入联赛En"
                  value={newTitanBsLeagueEn}
                  onChange={(e) => setNewTitanBsLeagueEn(e.target.value)}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">Color</label>
                <Input
                  placeholder="输入联赛颜色"
                  value={newTitanBsLeagueColor}
                  onChange={(e) => setNewTitanBsLeagueColor(e.target.value)}
                  className="w-full"
                />
              </div>

              <div>
                <label className="text-xs font-medium">CountryId</label>
                <Input
                  placeholder="输入联赛国家ID"
                  value={newTitanBsLeagueCountryId}
                  onChange={(e) =>
                    setNewTitanBsLeagueCountryId(Number(e.target.value))
                  }
                  className="w-full"
                />
              </div>
            </div>
            <DialogFooter>
              {/* 提交按钮：创建中或标题为空时禁用 */}
              <Button
                onClick={handleCreateTitanBsLeague}
                disabled={creating || !newTitanBsLeagueZh.trim()}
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
              onClick={() => handleSort("lid")}
            >
              Lid{" "}
              <SortIcon
                field="lid"
                sortField={sortField}
                sortOrder={sortOrder}
              />
            </TableHead>
            <TableHead>ZH</TableHead>
            <TableHead>GB</TableHead>
            <TableHead>En</TableHead>
            <TableHead>Icon</TableHead>
            <TableHead>Country</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {/* 加载中状态 */}
          {loading ? (
            <TableRow>
              <TableCell
                colSpan={7}
                className="text-center text-muted-foreground"
              >
                加载中...
              </TableCell>
            </TableRow>
          ) : sortedTitanBsLeagueList.length === 0 ? (
            // 空数据状态
            <TableRow>
              <TableCell
                colSpan={8}
                className="text-center text-muted-foreground"
              >
                暂无任务
              </TableCell>
            </TableRow>
          ) : (
            sortedTitanBsLeagueList.map((league) => (
              <TableRow key={league.id}>
                <TableCell>{league.id}</TableCell>
                <TableCell style={{ backgroundColor: league.color }}>
                  {league.lid}
                </TableCell>

                <TableCell>
                  <Link
                    to={`/titan/bs/teams/${league.lid}`}
                    state={{ leagueName: league.zh }}
                    className="text-primary hover:underline"
                  >
                    {league.zh}
                  </Link>

                </TableCell>
                <TableCell>{league.gb}</TableCell>
                <TableCell>{league.en}</TableCell>
                <TableCell>
                  <img
                    src={
                      league.icon
                        ? `/data/titan/nba${league.icon}`
                        : "/data/ns/nba/files/team/noflag.gif"
                    }
                    alt={league.zh}
                    className="h-8 w-8 rounded-full"
                    onError={(e) => {
                      const img = e.currentTarget as HTMLImageElement
                      if (img.src !== "/data/ns/nba/files/team/noflag.gif") {
                        img.src = "/data/ns/nba/files/team/noflag.gif"
                      }
                    }}
                  />
                </TableCell>
                <TableCell>{league.country?.zh || "无"}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      onClick={() => openEditDialog(league)}
                      disabled={updating}
                    >
                      <PencilIcon className="size-3" />
                    </Button>

                    <Button
                      size="icon-xs"
                      variant="ghost"
                      onClick={() => handleDeleteTitanBsLeague(league.id)}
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
            <TableCell colSpan={8} className="text-center">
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
            <DialogTitle>编辑联赛</DialogTitle>
          </DialogHeader>
          {/* 仅当 editingLeague 存在时渲染表单 */}
          {editingLeague && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium">Lid</label>
                <Input
                  placeholder="输入联赛ID"
                  value={editingLeague.lid}
                  onChange={(e) =>
                    setEditingLeague({
                      ...editingLeague,
                      lid: Number(e.target.value),
                    })
                  }
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">Zh</label>
                <Input
                  placeholder="输入联赛名称"
                  value={editingLeague.zh}
                  onChange={(e) =>
                    setEditingLeague({ ...editingLeague, zh: e.target.value })
                  }
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">Gb</label>
                <Input
                  placeholder="输入联赛Gb"
                  value={editingLeague.gb}
                  onChange={(e) =>
                    setEditingLeague({ ...editingLeague, gb: e.target.value })
                  }
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">En</label>
                <Input
                  placeholder="输入联赛En"
                  value={editingLeague.en}
                  onChange={(e) =>
                    setEditingLeague({ ...editingLeague, en: e.target.value })
                  }
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">Color</label>
                <Input
                  placeholder="输入联赛颜色"
                  value={editingLeague.color}
                  onChange={(e) =>
                    setEditingLeague({
                      ...editingLeague,
                      color: e.target.value,
                    })
                  }
                  className="w-full"
                />
              </div>

              <div>
                <label className="text-xs font-medium">CountryId</label>
                <Input
                  placeholder="输入联赛国家ID"
                  value={editingLeague.country_id}
                  onChange={(e) =>
                    setEditingLeague({
                      ...editingLeague,
                      country_id: Number(e.target.value),
                    })
                  }
                  className="w-full"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            {/* 更新按钮 */}
            <Button onClick={handleEditTitanBsLeague} disabled={updating}>
              {updating ? "更新中..." : "更新"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}