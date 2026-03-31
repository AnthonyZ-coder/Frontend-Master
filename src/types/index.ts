// 产品线分类
export interface ProductLineCategory {
  id: number;
  categoryCode: string;
  categoryName: string;
  categoryDesc: string;
  sortOrder: number;
  status: 'DRAFT' | 'ENABLED' | 'DISABLED';
  versionNo: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
  remarks: string;
}

// 产品线定义
export interface ProductLineDefinition {
  id: number;
  productCode: string;
  productName: string;
  categoryCode: string;
  productDesc: string;
  scopeIncluded: string;
  scopeExcluded: string;
  confusionNote: string;
  isActive: boolean;
  status: 'DRAFT' | 'ENABLED' | 'DISABLED';
  versionNo: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
  remarks: string;
}

// 项目信息
export interface Project {
  id: number;
  projectCode: string;
  projectName: string;
  customerName: string;
  contractTotalAmount: number;
  signingDate: Date;
  projectManager: string;
  department: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
  remarks: string;
}

// 合同信息
export interface Contract {
  id: number;
  contractCode: string;
  contractName: string;
  projectCode: string;
  projectId: number;
  totalAmount: number;
  signingDate: Date;
  effectiveDate: Date;
  expireDate: Date;
  pdfFileId: number;
  parseStatus: 'SUCCESS' | 'FAILED' | 'PENDING';
  parsedJson: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
  remarks: string;
}

// 计收单信息
export interface BillingRecord {
  id: number;
  billingCode: string;
  billingName: string;
  projectCode: string;
  projectId: number;
  contractId: number;
  contractCode: string;
  billingAmount: number;
  billingRatio: number;
  billingDate: Date;
  pdfFileId: number;
  parseStatus: 'SUCCESS' | 'FAILED' | 'PENDING';
  parsedJson: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
  remarks: string;
}

// 拆分建议
export interface SplitSuggestion {
  id: number;
  suggestionCode: string;
  projectCode: string;
  contractId?: number;
  contractCode?: string;
  suggestionName: string;
  sourceType: 'LLM' | 'CASE_RAG' | 'TEMPLATE';
  sourceModel?: string;
  llmEnabledFlag: boolean;
  categorySplitJson?: string;
  evidenceSummary?: string;
  referenceCaseIds?: string;
  matrixAppliedFlag: boolean;
  reviewStatus: 'GENERATED' | 'REVIEWING' | 'ABANDONED' | 'APPROVED' | 'REJECTED';
  reviewer?: string;
  reviewedAt?: Date;
  status: 'ENABLED' | 'DISABLED';
  versionNo: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;
  remarks?: string;
}

// 拆分建议明细
export interface SplitSuggestionDetail {
  id: number;
  suggestionId: number;
  productCode: string;
  productName: string;
  categoryCode: string;
  splitRatio: number;
  confidenceScore?: number;
  sourceType: 'LLM' | 'MATRIX' | 'TEMPLATE' | 'CASE_RAG';
  evidenceText?: string;
  evidencePageInfo?: string;
  matrixWeight?: number;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  remarks?: string;
}

// 拆分规则
export interface SplitRule {
  id: number;
  ruleCode: string;
  ruleName: string;
  ruleType: 'MANUAL' | 'LLM_CONFIRMED' | 'TEMPLATE' | 'CASE_RAG';
  projectTypeTag?: string;
  applicableScope?: string;
  categorySplitJson?: string;
  sourceDraftId: number;
  reviewStatus: 'APPROVED' | 'DISABLED';
  reviewer?: string;
  reviewedAt?: Date;
  isDefault: boolean;
  status: 'ENABLED' | 'DISABLED';
  versionNo: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;
  remarks?: string;
}

// 拆分规则明细
export interface SplitRuleDetail {
  id: number;
  ruleId: number;
  productCode: string;
  productName: string;
  categoryCode: string;
  splitRatio: number;
  sourceType: 'FROM_DRAFT' | 'TEMPLATE' | 'MANUAL';
  basedDraftDetailId?: number;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  remarks?: string;
}

// 项目规则绑定
export interface ProjectBinding {
  id: number;
  projectCode: string;
  contractId?: number;
  contractCode?: string;
  ruleId: number;
  bindingStatus: 'ACTIVE' | 'INACTIVE';
  selectedBy?: string;
  selectedAt: Date;
  effectiveFrom?: Date;
  effectiveTo?: Date;
  createdAt: Date;
  updatedAt: Date;
  remarks?: string;
}

// 文件记录（按后端真实字段）
export interface FileRecord {
  id: number;
  file_uuid: string;
  file_name: string;
  file_type: 'contract_pdf' | 'billing_pdf';
  storage_path: string;
  file_size: number;
  file_hash: string;
  mime_type?: string | null;
  upload_time: string;
  uploader?: string | null;
  parse_status: 'SUCCESS' | 'FAILED' | 'PENDING';
}

// 转换后端字段到前端页面更容易使用的结构
export function convertFileRecord(record: FileRecord): {
  id: number;
  fileName: string;
  fileType: 'contract_pdf' | 'billing_pdf';
  storagePath: string;
  fileSize: number;
  fileHash: string;
  mimeType?: string | null;
  uploadTime: Date;
  uploader: string;
  parseStatus: 'SUCCESS' | 'FAILED' | 'PENDING';
} {
  return {
    id: record.id,
    fileName: record.file_name,
    fileType: record.file_type,
    storagePath: record.storage_path,
    fileSize: record.file_size,
    fileHash: record.file_hash,
    mimeType: record.mime_type,
    uploadTime: new Date(record.upload_time),
    uploader: record.uploader ?? '',
    parseStatus: record.parse_status,
  };
}

// 阶段性收入
export interface PhaseIncome {
  id: number;
  billingRecordId: number;
  billingCode: string;
  projectCode: string;
  contractId: number;
  contractCode: string;
  ruleId: number;
  productCode: string;
  productName: string;
  categoryCode: string;
  billingAmount: number;
  splitRatio: number;
  phaseIncome: number;
  calculatedAt: Date;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
  remarks?: string;
}