import request from '@/utils/request'

export interface ProductSplitDetailItem {
  product_code: string
  split_ratio: number
  adjust_reason?: string | null
  remarks?: string | null
}

export interface ProductSplitSuggestion {
  id: number
  suggestion_code: string
  project_code: string
  contract_id?: number | null
  contract_code?: string | null
  suggestion_name: string
  source_type: string
  source_model?: string | null
  llm_enabled_flag: number
  category_split_json?: Record<string, number> | null
  evidence_summary?: string | null
  reference_case_ids?: string | null
  matrix_applied_flag: number
  review_status: string
  reviewer?: string | null
  reviewed_at?: string | null
  status: string
  version_no: string
  created_at: string
  updated_at: string
  created_by?: string | null
  updated_by?: string | null
  remarks?: string | null
  details: ProductSplitSuggestionDetail[]
}

export interface ProductSplitSuggestionDetail {
  id: number
  suggestion_id: number
  product_code: string
  product_name: string
  category_code: string
  split_ratio: number
  confidence_score?: number | null
  source_type: string
  evidence_text?: string | null
  evidence_page_info?: string | null
  matrix_weight?: number | null
  sort_order: number
  created_at: string
  updated_at: string
  remarks?: string | null
}

export interface ProductSplitDraft {
  id: number
  draft_code: string
  project_code: string
  contract_id?: number | null
  contract_code?: string | null
  draft_name: string
  draft_source_type: string
  llm_enabled_flag: number
  from_suggestion_id?: number | null
  category_split_json?: Record<string, number> | null
  edit_status: string
  review_status: string
  reviewer?: string | null
  reviewed_at?: string | null
  status: string
  version_no: string
  created_at: string
  updated_at: string
  created_by?: string | null
  updated_by?: string | null
  remarks?: string | null
  details: ProductSplitDraftDetail[]
}

export interface ProductSplitDraftDetail {
  id: number
  draft_id: number
  product_code: string
  product_name: string
  category_code: string
  split_ratio: number
  source_type: string
  based_suggestion_detail_id?: number | null
  adjust_reason?: string | null
  sort_order: number
  created_at: string
  updated_at: string
  remarks?: string | null
}

export interface ProductSplitRule {
  id: number
  rule_code: string
  rule_name: string
  rule_type: string
  project_type_tag?: string | null
  applicable_scope?: string | null
  category_split_json?: Record<string, number> | null
  source_draft_id: number
  review_status: string
  reviewer?: string | null
  reviewed_at?: string | null
  is_default: number
  status: string
  version_no: string
  created_at: string
  updated_at: string
  created_by?: string | null
  updated_by?: string | null
  remarks?: string | null
  details: ProductSplitRuleDetail[]
}

export interface ProductSplitRuleDetail {
  id: number
  rule_id: number
  product_code: string
  product_name: string
  category_code: string
  split_ratio: number
  source_type: string
  based_draft_detail_id?: number | null
  sort_order: number
  created_at: string
  updated_at: string
  remarks?: string | null
}

export interface ProjectRuleBinding {
  id: number
  project_code: string
  contract_id?: number | null
  contract_code?: string | null
  rule_id: number
  binding_status: string
  selected_by?: string | null
  selected_at: string
  effective_from?: string | null
  effective_to?: string | null
  created_at: string
  updated_at: string
  remarks?: string | null
}

export interface CreateSuggestionPayload {
  project_code: string
  contract_id?: number
  contract_code?: string
  suggestion_name: string
  source_type: string
  source_model?: string
  llm_enabled_flag?: number
  category_split_json?: Record<string, number>
  evidence_summary?: string
  reference_case_ids?: number[]
  matrix_applied_flag?: number
  created_by?: string
  remarks?: string
  details: ProductSplitDetailItem[]
}

export interface CreateDraftPayload {
  project_code: string
  contract_id?: number
  contract_code?: string
  draft_name: string
  draft_source_type: string
  llm_enabled_flag?: number
  from_suggestion_id?: number
  category_split_json?: Record<string, number>
  created_by?: string
  remarks?: string
  details: ProductSplitDetailItem[]
}

export interface UpdateDraftPayload {
  draft_name?: string
  category_split_json?: Record<string, number>
  updated_by?: string
  remarks?: string
  details?: ProductSplitDetailItem[]
}

export interface SubmitDraftPayload {
  rule_name: string
  rule_type: string
  project_type_tag?: string
  applicable_scope?: string
  is_default?: number
  reviewer?: string
  remarks?: string
}

export interface CreateBindingPayload {
  project_code: string
  contract_id?: number
  contract_code?: string
  rule_id: number
  selected_by?: string
  effective_from?: string
  effective_to?: string
  remarks?: string
}

export function createSuggestion(payload: CreateSuggestionPayload): Promise<ProductSplitSuggestion> {
  return request.post('/api/v1/product-split/suggestions', payload)
}

export function getSuggestion(suggestionId: number): Promise<ProductSplitSuggestion> {
  return request.get(`/api/v1/product-split/suggestions/${suggestionId}`)
}

export function createDraft(payload: CreateDraftPayload): Promise<ProductSplitDraft> {
  return request.post('/api/v1/product-split/drafts', payload)
}

export function getDraft(draftId: number): Promise<ProductSplitDraft> {
  return request.get(`/api/v1/product-split/drafts/${draftId}`)
}

export function updateDraft(draftId: number, payload: UpdateDraftPayload): Promise<ProductSplitDraft> {
  return request.put(`/api/v1/product-split/drafts/${draftId}`, payload)
}

export function submitDraftToRule(draftId: number, payload: SubmitDraftPayload): Promise<ProductSplitRule> {
  return request.post(`/api/v1/product-split/drafts/${draftId}/submit`, payload)
}

export function getRule(ruleId: number): Promise<ProductSplitRule> {
  return request.get(`/api/v1/product-split/rules/${ruleId}`)
}

export function createProjectRuleBinding(payload: CreateBindingPayload): Promise<ProjectRuleBinding> {
  return request.post('/api/v1/product-split/bindings', payload)
}

export function getProjectRuleBinding(bindingId: number): Promise<ProjectRuleBinding> {
  return request.get(`/api/v1/product-split/bindings/${bindingId}`)
}

export function getRuleInternalPayload(ruleId: number): Promise<any> {
  return request.get(`/api/v1/product-split/internal/rules/${ruleId}/payload`)
}

export default {
  createSuggestion,
  getSuggestion,
  createDraft,
  getDraft,
  updateDraft,
  submitDraftToRule,
  getRule,
  createProjectRuleBinding,
  getProjectRuleBinding,
  getRuleInternalPayload
}