<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { getRule, type ProductSplitRule } from '@/api/product-split'
import { formatDate } from '@/utils'

const loading = ref(false)
const ruleId = ref<number | null>(4)
const rule = ref<ProductSplitRule | null>(null)

const ruleTypeOptions = [
  { label: '手工规则', value: 'MANUAL' },
  { label: 'LLM确认规则', value: 'LLM_CONFIRMED' },
  { label: '模板规则', value: 'TEMPLATE' },
  { label: '案例规则', value: 'CASE_RAG' }
]

const reviewStatusOptions = [
  { label: '已批准', value: 'APPROVED' },
  { label: '已禁用', value: 'DISABLED' }
]

const getRuleTypeLabel = (ruleType: string): string => {
  const option = ruleTypeOptions.find(opt => opt.value === ruleType)
  return option?.label || ruleType
}

const getReviewStatusLabel = (status: string): string => {
  const option = reviewStatusOptions.find(opt => opt.value === status)
  return option?.label || status
}

const getReviewStatusType = (
  status: string
): 'success' | 'danger' | 'warning' | 'info' | 'primary' => {
  const map: Record<string, 'success' | 'danger' | 'warning' | 'info' | 'primary'> = {
    APPROVED: 'success',
    DISABLED: 'danger'
  }
  return map[status] || 'info'
}

const fetchRule = async () => {
  if (!ruleId.value) {
    ElMessage.warning('请输入 rule ID')
    return
  }

  loading.value = true
  try {
    const result = await getRule(ruleId.value)
    rule.value = result
    ElMessage.success('获取拆分规则成功')
  } catch (err) {
    console.error('获取拆分规则失败:', err)
    rule.value = null
    ElMessage.error('获取拆分规则失败，请检查 ID 是否存在')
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
  <div class="split-rule-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <h2>拆分规则详情</h2>
        </div>
      </template>

      <el-form inline>
        <el-form-item label="Rule ID">
          <el-input-number
            v-model="ruleId"
            :min="1"
            :step="1"
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="loading" @click="fetchRule">
            查询
          </el-button>
        </el-form-item>
      </el-form>

      <el-empty
        v-if="!rule && !loading"
        description="请输入 rule ID 后点击查询"
        :image-size="120"
        style="margin: 40px 0"
      />

      <template v-if="rule">
        <el-descriptions :column="2" border class="section">
          <el-descriptions-item label="规则ID">
            {{ rule.id }}
          </el-descriptions-item>
          <el-descriptions-item label="规则编码">
            {{ rule.rule_code }}
          </el-descriptions-item>

          <el-descriptions-item label="规则名称">
            {{ rule.rule_name }}
          </el-descriptions-item>
          <el-descriptions-item label="规则类型">
            {{ getRuleTypeLabel(rule.rule_type) }}
          </el-descriptions-item>

          <el-descriptions-item label="来源草稿ID">
            {{ rule.source_draft_id }}
          </el-descriptions-item>
          <el-descriptions-item label="审核状态">
            <el-tag :type="getReviewStatusType(rule.review_status)">
              {{ getReviewStatusLabel(rule.review_status) }}
            </el-tag>
          </el-descriptions-item>

          <el-descriptions-item label="启用状态">
            {{ rule.status }}
          </el-descriptions-item>
          <el-descriptions-item label="默认规则">
            {{ Number(rule.is_default) === 1 ? '是' : '否' }}
          </el-descriptions-item>

          <el-descriptions-item label="项目类型标签">
            {{ rule.project_type_tag || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="适用范围">
            {{ rule.applicable_scope || '-' }}
          </el-descriptions-item>

          <el-descriptions-item label="创建人">
            {{ rule.created_by || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">
            {{ formatDate(rule.created_at) }}
          </el-descriptions-item>

          <el-descriptions-item label="更新时间">
            {{ formatDate(rule.updated_at) }}
          </el-descriptions-item>
          <el-descriptions-item label="备注">
            {{ rule.remarks || '-' }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider>分类拆分</el-divider>

        <pre class="json-block">{{ JSON.stringify(rule.category_split_json || {}, null, 2) }}</pre>

        <el-divider>明细列表</el-divider>

        <el-table
          :data="rule.details || []"
          border
          stripe
          v-if="rule.details && rule.details.length > 0"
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
          <el-table-column prop="source_type" label="来源类型" width="140" />
          <el-table-column prop="based_draft_detail_id" label="来源草稿明细ID" width="140">
            <template #default="{ row }">
              {{ row.based_draft_detail_id ?? '-' }}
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
.split-rule-page {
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