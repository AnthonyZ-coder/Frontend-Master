export const getStatusType = (status: string): 'success' | 'danger' | 'warning' | 'info' => {
  const map: Record<string, 'success' | 'danger' | 'warning' | 'info'> = {
    SUCCESS: 'success',
    FAILED: 'danger',
    PENDING: 'warning'
  }
  return map[status] || 'info'
}

export const getStatusLabel = (status: string): string => {
  const map: Record<string, string> = {
    SUCCESS: '解析成功',
    FAILED: '解析失败',
    PENDING: '等待解析'
  }
  return map[status] || status
}

export const formatDate = (date: string | Date): string => {
  return new Date(date).toLocaleString('zh-CN')
}
