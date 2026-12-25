import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}



/**
 * 将时间字符串转换为北京时间（UTC+8）并格式化为 年-月-日 时:分:秒
 * 解析失败或空值时返回 "-"
 */
export const formatBeijingTime = (time: string): string => {
  if (!time) return "-"
  const date = new Date(time)
  if (Number.isNaN(date.getTime())) return "-"
  // 北京时间固定为 UTC+8，无夏令时，直接偏移后取 UTC 字段
  const beijing = new Date(date.getTime() + 8 * 60 * 60 * 1000)
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${beijing.getUTCFullYear()}-${pad(beijing.getUTCMonth() + 1)}-${pad(
    beijing.getUTCDate()
  )} ${pad(beijing.getUTCHours())}:${pad(beijing.getUTCMinutes())}:${pad(
    beijing.getUTCSeconds()
  )}`
}