import {
  type CreateTitanBsCountryPayload,
  useDeleteTitanBsCountry,
  useCreateTitanBsCountry,
  useUpdateTitanBsCountry,
  useTitanBsCountriesPage,
} from "@/hooks/titan/bs/use-country"
import type { TitanBsCountry } from "@/types/titan/bs/country.ts"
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
type SortField = "id" | "cid"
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


export const CountryTable = () => {
  const [page, setPage] = useState(0)
  const [pageSize] = useState(15)

  // ======== 搜索与排序状态 ========
  const [searchTerm, setSearchTerm] = useState("") // 搜索关键词
  const [keyword, setKeyword] = useState("") // 实际提交到服务端的搜索关键词（防抖后）
  const [sortField, setSortField] = useState<SortField>("cid") // 排序字段，默认按创建时间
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
  const [editDialogOpen, setEditDialogOpen] = useState(false) // 编辑国家弹窗开关
  const [editingCountry, setEditingCountry] = useState<TitanBsCountry | null>(null) // 当前编辑的国家对象

  // ======== 创建国家表单状态 ========
  const [newTitanBsCountryCid, setNewTitanBsCountryCid] = useState(0) // 新国家ID
  const [newTitanBsCountryZh, setNewTitanBsCountryZh] = useState("") // 新国家名字
  const [newTitanBsCountryGb, setNewTitanBsCountryGb] = useState("") // 新国家Gb
  const [newTitanBsCountryEn, setNewTitanBsCountryEn] = useState("") // 新国家En
  const [newTitanBsCountryIcon, setNewTitanBsCountryIcon] = useState("") // 新国家图片
  const [newTitanBsCountryTag, setNewTitanBsCountryTag] = useState(0) // 新国家标签

  // ======== 调用自定义 Hooks ========
  const { data, loading, error, refetch } = useTitanBsCountriesPage(page, pageSize, keyword) //查询国家列表（带服务端搜索）
  const { deleteTitanBsCountry, loading: deleting } = useDeleteTitanBsCountry() //删除国家
  const { createTitanBsCountry, loading: creating } = useCreateTitanBsCountry() //添加国家
  const { updateTitanBsCountry, loading: updating } = useUpdateTitanBsCountry() //更新国家

  // ======== 服务端全量搜索：搜索结果由接口返回，这里不再做前端过滤 ========
  // keyword 非空时走服务端搜索接口（返回所有匹配项），为空时走正常分页接口

  // ======== 前端排序 ========
  // 使用展开运算符创建副本，避免修改原数组
  const sortedTitanBsCountryList = [...(data?.data || [])].sort((a, b) => {
    let comparison = 0
    switch (sortField) {
      // case "zh":
      //   comparison = a.zh.localeCompare(b.zh)                                  // 国家名称按字符串排序
      //   break
      case "id":
        comparison = a.id - b.id // ID按数字排序
        break
      case "cid":
        comparison = a.cid - b.cid // 国家ID按数字排序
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

  //添加TitanBsCountry
  const handleCreateTitanBsCountry = async () => {
    if (!newTitanBsCountryZh.trim()) return
    if (!newTitanBsCountryGb.trim()) return
    if (!newTitanBsCountryIcon.trim()) return
    if (!newTitanBsCountryEn.trim()) return
    if (!newTitanBsCountryTag) return

    const payload: CreateTitanBsCountryPayload = {
      cid: newTitanBsCountryCid,
      zh: newTitanBsCountryZh,
      gb: newTitanBsCountryGb,
      en: newTitanBsCountryEn,
      icon: newTitanBsCountryIcon,
      tag: newTitanBsCountryTag,
    }
    await createTitanBsCountry(payload, () => {
      refetch()
      setCreateDialogOpen(false)
      setNewTitanBsCountryCid(0)
      setNewTitanBsCountryZh("")
      setNewTitanBsCountryGb("")
      setNewTitanBsCountryEn("")
      setNewTitanBsCountryIcon("")
      setNewTitanBsCountryTag(0)
      toast.add({
        type: "success",
        description: "添加国家成功",
      })
    })
  }

  //更新TitanBsCountry
  const handleEditCountry = async () => {
    if (!editingCountry) return
    await updateTitanBsCountry({id:editingCountry.id,updates:editingCountry},()=>{
      refetch()
      setEditDialogOpen(false)
      setEditingCountry(null)
    })
  }

  /**
   * 打开编辑弹窗
   * 使用对象展开创建任务副本，避免直接修改原数据
   */
  const openEditDialog = (country: TitanBsCountry) => {
    setEditingCountry({ ...country })
    setEditDialogOpen(true)
  }


  //删除TitanBsCountry
  const handleDeleteTitanBsCountry = async (id: number) => {
    await deleteTitanBsCountry(id, () => {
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
                  placeholder="输入国家ID"
                  value={newTitanBsCountryCid}
                  onChange={(e) => setNewTitanBsCountryCid(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">Zh</label>
                <Input
                  placeholder="输入国家名称"
                  value={newTitanBsCountryZh}
                  onChange={(e) => setNewTitanBsCountryZh(e.target.value)}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">Gb</label>
                <Input
                  placeholder="输入国家Gb"
                  value={newTitanBsCountryGb}
                  onChange={(e) => setNewTitanBsCountryGb(e.target.value)}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">En</label>
                <Input
                  placeholder="输入国家En"
                  value={newTitanBsCountryEn}
                  onChange={(e) => setNewTitanBsCountryEn(e.target.value)}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">Color</label>
                <Input
                  placeholder="输入国家图片"
                  value={newTitanBsCountryIcon}
                  onChange={(e) => setNewTitanBsCountryIcon(e.target.value)}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">Tag</label>
                <Input
                  placeholder="输入国家类型"
                  value={newTitanBsCountryTag}
                  onChange={(e) => setNewTitanBsCountryTag(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
            <DialogFooter>
              {/* 提交按钮：创建中或标题为空时禁用 */}
              <Button
                onClick={handleCreateTitanBsCountry}
                disabled={creating || !newTitanBsCountryZh.trim()}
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
              onClick={() => handleSort("cid")}
            >
              Cid{" "}
              <SortIcon
                field="cid"
                sortField={sortField}
                sortOrder={sortOrder}
              />
            </TableHead>
            <TableHead>Zh</TableHead>
            <TableHead>Gb</TableHead>
            <TableHead>En</TableHead>
            <TableHead>Icon</TableHead>
            <TableHead>Tag</TableHead>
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
          ) : sortedTitanBsCountryList.length === 0 ? (
            // 空数据状态
            <TableRow>
              <TableCell
                colSpan={7}
                className="text-center text-muted-foreground"
              >
                暂无国家
              </TableCell>
            </TableRow>
          ) : (
            sortedTitanBsCountryList.map((country) => (
              <TableRow key={country.id}>
                <TableCell>{country.id}</TableCell>
                <TableCell>{country.cid}</TableCell>
                <TableCell>
                  <Link
                    to={`/titan/bs/leagues/${country.cid}`}
                    state={{ countryName: country.zh }}
                    className="text-primary hover:underline"
                  >
                    {country.zh}
                  </Link>
                </TableCell>
                <TableCell>{country.gb}</TableCell>
                <TableCell>{country.en}</TableCell>
                <TableCell>
                  <img
                    src={`/data/titan/nba${country.icon}`}
                    alt={country.zh}
                    className="h-8 w-8 rounded-full"
                  />
                </TableCell>
                <TableCell>{country.tag}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      onClick={() => openEditDialog(country)}
                      disabled={updating}
                    >
                      <PencilIcon className="size-3" />
                    </Button>

                    <Button
                      size="icon-xs"
                      variant="ghost"
                      onClick={() => handleDeleteTitanBsCountry(country.id)}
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
            <TableCell colSpan={7} className="text-center">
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
          {/* 仅当 editingCountry 存在时渲染表单 */}
          {editingCountry && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium">Lid</label>
                <Input
                  placeholder="输入国家ID"
                  value={editingCountry.cid}
                  onChange={(e) =>
                    setEditingCountry({
                      ...editingCountry,
                      cid: Number(e.target.value),
                    })
                  }
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">Zh</label>
                <Input
                  placeholder="输入国家名称"
                  value={editingCountry.zh}
                  onChange={(e) =>
                    setEditingCountry({ ...editingCountry, zh: e.target.value })
                  }
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">Gb</label>
                <Input
                  placeholder="输入国家Gb"
                  value={editingCountry.gb}
                  onChange={(e) =>
                    setEditingCountry({ ...editingCountry, gb: e.target.value })
                  }
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">En</label>
                <Input
                  placeholder="输入国家En"
                  value={editingCountry.en}
                  onChange={(e) =>
                    setEditingCountry({ ...editingCountry, en: e.target.value })
                  }
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">Icon</label>
                <Input
                  placeholder="输入国家图片"
                  value={editingCountry.icon}
                  onChange={(e) =>
                    setEditingCountry({
                      ...editingCountry,
                      icon: e.target.value,
                    })
                  }
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium">Tag</label>
                <Input
                  placeholder="输入国家标签"
                  value={editingCountry.tag}
                  onChange={(e) =>
                    setEditingCountry({
                      ...editingCountry,
                      tag: Number(e.target.value),
                    })
                  }
                  className="w-full"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            {/* 更新按钮 */}
            <Button onClick={handleEditCountry} disabled={updating}>
              {updating ? "更新中..." : "更新"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}