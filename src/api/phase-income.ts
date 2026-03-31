import request from '@/utils/request'
import type * as types from '@/types'

export function getPhaseIncome(projectId: number): Promise<types.PhaseIncome[]> {
  return request.get('/api/v1/phase-income-calc/calculate', {
    params: { project_id: projectId }
  })
}

export function exportToExcel(projectId: number): Promise<Blob> {
  return request.get('/api/v1/phase-income-calc/export', {
    params: { project_id: projectId },
    responseType: 'blob'
  })
}

export default {
  getPhaseIncome,
  exportToExcel
}
