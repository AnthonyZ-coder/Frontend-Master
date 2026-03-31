<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { getSuggestion, type ProductSplitSuggestion } from '@/api/product-split'
import { formatDate } from '@/utils'

const loading = ref(false)
const suggestionId = ref<number | null>(1)
const suggestion = ref<ProductSplitSuggestion | null>(null)

const sourceTypeOptions = [
  { label: 'LLM 生成', value: 'LLM' },
  { label: '手工创建', value: 'MANUAL' },
  { label: '案例检索', value: 'CASE_RAG' },
  { label: '模板生成', value: 'TEMPLATE' }
]

const reviewStatusOptions = [
  { label: '已生成', value: 'GENERATED' },
  { label: '审核中', value: 'REVIEWING' },
  { label: '已废弃', value: 'ABANDONED' },
  { label: '已批准', value: 'APPROVED' },
  { label: '已拒绝', value: 'REJECTED' }
]

const getSourceTypeLabel = (sourceType: string): string => {
  const option = sourceTypeOptions.find(opt => opt.value === sourceType)
  return option?.label || sourceType
}

const getReviewStatusLabel = (status: string): string => {
  const option = reviewStatusOptions.find(opt => opt.value === status)
  return option?.label || status
}

const getReviewStatusType = (
  status: string
): 'success' | 'danger' | 'warning' | 'info' | 'primary' => {
  const map: Record<string, 'success' | 'danger' | 'warning' | 'info' | 'primary'> = {
    GENERATED: 'info',
    REVIEWING: 'warning',
    ABANDONED: 'danger',
    APPROVED: 'success',
    REJECTED: 'danger'
  }
  return map[status] || 'info'
}

const fetchSuggestion = async () => {
  if (!suggestionId.value) {
    ElMessage.warning('请输入 suggestion ID')
    return
  }

  loading.value = true
  try {
    const result = await getSuggestion(suggestionId.value)
    suggestion.value = result
    ElMessage.success('获取拆分建议成功')
  } catch (err) {
    console.error('获取拆分建议失败:', err)
    suggestion.value = null
    ElMessage.error('获取拆分建议失败，请检查 ID 是否存在')
  } finally {
    loading.value = false
  }
}

const formatPercent = (value?: number | null): string => {
  if (value === null || value === undefined) return '-'
  return `${(value * 100).toFixed(2)}%`
}
</script>

<template>
  <div class="split-suggestion-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <h2>拆分建议详情</h2>
        </div>
      </template>

      <el-form inline>
        <el-form-item label="Suggestion ID">
          <el-input-number
            v-model="suggestionId"
            :min="1"
            :step="1"
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="loading" @click="fetchSuggestion">
            查询
          </el-button>
        </el-form-item>
      </el-form>

      <el-empty
        v-if="!suggestion && !loading"
        description="请输入 suggestion ID 后点击查询"
        :image-size="120"
        style="margin: 40px 0"
      />

      <template v-if="suggestion">
        <el-descriptions :column="2" border class="section">
          <el-descriptions-item label="建议ID">
            {{ suggestion.id }}
          </el-descriptions-item>
          <el-descriptions-item label="建议编码">
            {{ suggestion.suggestion_code }}
          </el-descriptions-item>

          <el-descriptions-item label="建议名称">
            {{ suggestion.suggestion_name }}
          </el-descriptions-item>
          <el-descriptions-item label="来源类型">
            {{ getSourceTypeLabel(suggestion.source_type) }}
          </el-descriptions-item>

          <el-descriptions-item label="项目编码">
            {{ suggestion.project_code }}
          </el-descriptions-item>
          <el-descriptions-item label="合同ID">
            {{ suggestion.contract_id ?? '-' }}
          </el-descriptions-item>

          <el-descriptions-item label="合同编码">
            {{ suggestion.contract_code || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="审核状态">
            <el-tag :type="getReviewStatusType(suggestion.review_status)">
              {{ getReviewStatusLabel(suggestion.review_status) }}
            </el-tag>
          </el-descriptions-item>

          <el-descriptions-item label="启用状态">
            {{ suggestion.status }}
          </el-descriptions-item>
          <el-descriptions-item label="版本号">
            {{ suggestion.version_no }}
          </el-descriptions-item>

          <el-descriptions-item label="创建人">
            {{ suggestion.created_by || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">
            {{ formatDate(suggestion.created_at) }}
          </el-descriptions-item>

          <el-descriptions-item label="更新时间">
            {{ formatDate(suggestion.updated_at) }}
          </el-descriptions-item>
          <el-descriptions-item label="证据摘要">
            {{ suggestion.evidence_summary || '-' }}
          </el-descriptions-item>

          <el-descriptions-item label="备注" :span="2">
            {{ suggestion.remarks || '-' }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider>分类拆分</el-divider>

        <pre class="json-block">{{ JSON.stringify(suggestion.category_split_json || {}, null, 2) }}</pre>

        <el-divider>明细列表</el-divider>

        <el-table
          :data="suggestion.details || []"
          border
          stripe
          v-if="suggestion.details && suggestion.details.length > 0"
        >
          <el-table-column prop="id" label="明细ID" width="90" />
          <el-table-column prop="product_code" label="产品编码" width="160" />
          <el-table-column prop="product_name" label="产品名称" min-width="160" />
          <el-table-column prop="category_code" label="分类编码" width="140" />
          <el-table-column prop="split_ratio" label="拆分比例" width="120">
            <template #default="{ row }">
              {{ formatPercent(row.split_ratio) }}
            </template>
          </el-table-column>
          <el-table-column prop="source_type" label="来源类型" width="120" />
          <el-table-column prop="confidence_score" label="置信度" width="120">
            <template #default="{ row }">
              {{ row.confidence_score == null ? '-' : row.confidence_score }}
            </template>
          </el-table-column>
          <el-table-column prop="matrix_weight" label="矩阵权重" width="120">
            <template #default="{ row }">
              {{ row.matrix_weight == null ? '-' : row.matrix_weight }}
            </template>
          </el-table-column>
          <el-table-column prop="evidence_text" label="证据文本" min-width="220">
            <template #default="{ row }">
              {{ row.evidence_text || '-' }}
            </template>
          </el-table-column>
        </el-table>

        <el-empty
          v-else
          description="暂无明细数据"
          :image-size="100"
          style="margin: 20px 0"
        />
      </template>
    </el-card>
  </div>
</template>

<style scoped>
.split-suggestion-page {
  padding: 20px;
}

.card-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.section {
  margin-top: 20px;
}

.json-block {
  background: #f5f7fa;
  padding: 16px;
  border-radius: 6px;
  overflow: auto;
  font-size: 13px;
  line-height: 1.6;
  margin: 0 0 20px 0;
}
</style>