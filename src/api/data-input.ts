import request from '@/utils/request'
import type { FileRecord, Project, Contract } from '@/types'

export function uploadContractFile(file: File, uploader?: string): Promise<FileRecord> {
  const formData = new FormData()
  formData.append('file', file)
  if (uploader) {
    formData.append('uploader', uploader)
  }

  return request.post<FileRecord>('/api/v1/input/upload/contract', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export function uploadBillingFile(file: File, uploader?: string): Promise<FileRecord> {
  const formData = new FormData()
  formData.append('file', file)
  if (uploader) {
    formData.append('uploader', uploader)
  }

  return request.post<FileRecord>('/api/v1/input/upload/billing', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export function getFileList(): Promise<FileRecord[]> {
  return request.get<FileRecord[]>('/api/v1/input/files')
}

export function getProjectList(): Promise<Project[]> {
  return request.get<Project[]>('/api/v1/input/projects')
}

export function getContractList(projectId: number): Promise<Contract[]> {
  return request.get<Contract[]>('/api/v1/input/contracts', {
    params: { project_id: projectId }
  })
}

export default {
  uploadContractFile,
  uploadBillingFile,
  getFileList,
  getProjectList,
  getContractList
}