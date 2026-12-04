import { useMovieDetail } from "@/hooks/mv/use-movie"
import { useMemo } from "react"
import type { Res } from "@/types"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx"
import { Badge } from "@/components/ui/badge.tsx"
import { Skeleton } from "@/components/ui/skeleton.tsx"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

interface MovieDetailContentProps {
  id: number
}

const statusMap: Record<
  number,
  { label: string; variant: "default" | "secondary" | "destructive" }
> = {
  0: { label: "待处理", variant: "secondary" },
  1: { label: "抓取中", variant: "default" },
  2: { label: "已完成", variant: "default" },
}

export const MovieDetailContent = ({ id }: MovieDetailContentProps) => {
  const { data: movie, loading, error } = useMovieDetail(id)

  // 按播放线路（level）对播放资源（res）分组，保持原始出现顺序
  const groupedRes = useMemo(() => {
    const list = movie?.res ?? []
    const groups = new Map<string, Res[]>()
    for (const item of list) {
      const key = item.level || "未分组"
      const arr = groups.get(key)
      if (arr) {
        arr.push(item)
      } else {
        groups.set(key, [item])
      }
    }
    return Array.from(groups, ([level, items]) => ({ level, items }))
  }, [movie])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6 text-destructive">
          加载失败：{error.message}
        </CardContent>
      </Card>
    )
  }

  if (!movie) {
    return (
      <Card>
        <CardContent className="pt-6 text-muted-foreground">
          未找到电影详情
        </CardContent>
      </Card>
    )
  }

  const statusInfo =
    statusMap[movie.status] || { label: "未知", variant: "secondary" as const }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            {movie.title}
            <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">ID：</span>
              {movie.id}
            </div>
            <div>
              <span className="text-muted-foreground">来源：</span>
              {movie.src}
            </div>
            <div>
              <span className="text-muted-foreground">年份：</span>
              {movie.years || "-"}
            </div>
            <div>
              <span className="text-muted-foreground">分级：</span>
              {movie.level}
            </div>
            <div>
              <span className="text-muted-foreground">导演：</span>
              {movie.director || "-"}
            </div>
            <div>
              <span className="text-muted-foreground">演员：</span>
              {movie.actors || "-"}
            </div>
            <div>
              <span className="text-muted-foreground">分类：</span>
              {movie.category?.name || "-"}
            </div>
            <div>
              <span className="text-muted-foreground">HD：</span>
              {movie.hd || "-"}
            </div>
            <div>
              <span className="text-muted-foreground">观看次数：</span>
              {movie.view}
            </div>
            <div>
              <span className="text-muted-foreground">集数：</span>
              {movie.tv}
            </div>
            <div>
              <span className="text-muted-foreground">完成状态：</span>
              {movie.finished || "-"}
            </div>
            <div>
              <span className="text-muted-foreground">创建时间：</span>
              {movie.created || "-"}
            </div>
            <div className="col-span-2">
              <span className="text-muted-foreground">更新时间：</span>
              {movie.updated || "-"}
            </div>
            <div className="col-span-2">
              <span className="text-muted-foreground">抓取URL：</span>
              {movie.fetch_url ? (
                <a
                  href={movie.fetch_url}
                  target="_blank"
                  rel="noreferrer"
                  className="break-all text-blue-500 hover:underline"
                >
                  {movie.fetch_url}
                </a>
              ) : (
                "-"
              )}
            </div>
          </div>

          {movie.tags && movie.tags.length > 0 && (
            <div>
              <span className="text-sm text-muted-foreground">标签：</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {movie.tags.map((tag) => (
                  <Badge key={tag.id} variant="secondary">
                    {tag.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {groupedRes.length > 0 ? (
        groupedRes.map(({ level, items }) => (
          <Card key={level}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                播放线路：{level}
                <Badge variant="secondary">{items.length} 条</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[80px]">ID</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>FetchUrl</TableHead>
                    <TableHead>PlayUrl</TableHead>
                    <TableHead className="w-[80px]">Src</TableHead>
                    <TableHead className="w-[80px]">Status</TableHead>
                    <TableHead>Finished</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((res) => (
                    <TableRow key={res.id}>
                      <TableCell>{res.id}</TableCell>
                      <TableCell>{res.title}</TableCell>
                      <TableCell className="break-all">
                        {res.fetch_url}
                      </TableCell>
                      <TableCell className="break-all">
                        {res.play_url ? (
                          <a
                            href={res.play_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-500 hover:underline"
                          >
                            {res.play_url}
                          </a>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>{res.src}</TableCell>
                      <TableCell>{res.status}</TableCell>
                      <TableCell>{res.finished || "-"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ))
      ) : (
        <Card>
          <CardContent className="pt-6 text-muted-foreground">
            暂无播放资源
          </CardContent>
        </Card>
      )}
    </>
  )
}