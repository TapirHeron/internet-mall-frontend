/**
 * 日期格式化工具函数
 * 将日期字符串格式化为 "某年某月某日" 的形式
 */
export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) {
    return ''
  }
  
  try {
    const date = new Date(dateStr)
    if (isNaN(date.getTime())) {
      return dateStr
    }
    
    const year = date.getFullYear()
    const month = date.getMonth() + 1
    const day = date.getDate()
    
    return `${year}年${month}月${day}日`
  } catch (error) {
    return dateStr
  }
}

/**
 * 格式化日期时间（包含时分秒）
 */
export function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) {
    return ''
  }
  
  try {
    const date = new Date(dateStr)
    if (isNaN(date.getTime())) {
      return dateStr
    }
    
    const year = date.getFullYear()
    const month = date.getMonth() + 1
    const day = date.getDate()
    const hours = date.getHours().toString().padStart(2, '0')
    const minutes = date.getMinutes().toString().padStart(2, '0')
    const seconds = date.getSeconds().toString().padStart(2, '0')
    
    return `${year}年${month}月${day}日 ${hours}:${minutes}:${seconds}`
  } catch (error) {
    return dateStr
  }
}

