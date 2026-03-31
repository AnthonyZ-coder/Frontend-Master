import request from '@/utils/request'

export interface ContractRecord {
  id: number
  contract_code: string
  contract_name: string
  project_code: string
  customer_name: string
  contract_amount: string
  tax_included: boolean
  sign_date?: string | null
  file_record_id?: number | null
  parse_status: 'SUCCESS' | 'FAILED' | 'PENDING'
  status: string
  rule_status: string
  rule_template_code?: string | null
  next_step: string
  remarks?: string | null
  created_at: string
  updated_at: string
}

export interface ContractParsingResult {
  record_type: string
  record_id: number
  file_record_id: number
  parse_status: 'SUCCESS' | 'FAILED' | 'PENDING'
  file_parse_status: 'SUCCESS' | 'FAILED' | 'PENDING'
  file_name: string
  storage_path: string
  extracted_text_length: number
  extracted_page_count: number
  text_preview: string
  warnings: string[]
  parsed_at?: string | null
  ext: Record<string, any>
}

export interface ParseRequest {
  max_preview_chars?: number
  max_pages?: number | null
  force_reparse?: boolean
}

export function getContractList(): Promise<ContractRecord[]> {
  return request.get<ContractRecord[]>('/api/v1/input/contracts')
}

export function getContractDetail(contractId: number): Promise<ContractRecord> {
  return request.get<ContractRecord>(`/api/v1/input/contracts/${contractId}`)
}

export async function getPendingList(): Promise<ContractRecord[]> {
  const list = await getContractList()
  return list.filter(item => item.parse_status === 'PENDING' || item.parse_status === 'FAILED')
}

export function getParsingResult(contractId: number): Promise<ContractParsingResult> {
  return request.get<ContractParsingResult>(`/api/v1/parsing/contracts/${contractId}/result`)
}

export function triggerParsing(
  contractId: number,
  payload: ParseRequest = {
    max_preview_chars: 2000,
    max_pages: null,
    force_reparse: true
  }
): Promise<ContractParsingResult> {
  return request.post<ContractParsingResult>(`/api/v1/parsing/contracts/${contractId}/parse`, payload)
}

export default {
  getContractList,
  getContractDetail,
  getPendingList,
  getParsingResult,
  triggerParsing
}