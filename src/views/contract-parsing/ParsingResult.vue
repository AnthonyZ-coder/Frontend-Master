<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  getContractDetail,
  getParsingResult,
  triggerParsing,
  type ContractRecord,
  type ContractParsingResult
} from '@/api/contract-parsing'
import { getStatusType, getStatusLabel, formatDate } from '@/utils'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const reParsingLoading = ref(false)
const contract = ref<ContractRecord | null>(null)
const result = ref<ContractParsingResult | null>(null)

const contractId = computed(() => Number(route.params.id))

const fetchPageData = async () => {
  if (!contractId.value) {
    ElMessage.error('合同ID不存在')
    return
  }

  loading.value = true
  try {
    const [contractData, resultData] = await Promise.all([
      getContractDetail(contractId.value),
      getParsingResult(contractId.value)
    ])
    contract.value = contractData
    result.value = resultData
  } catch (err) {
    console.error('获取解析结果失败:', err)
    ElMessage.error('获取解析结果失败，请重试')
  } finally {
    loading.value = false
  }
}

const handleReParse = async () => {
  if (!contractId.value) return

  reParsingLoading.value = true
  try {
    const data = await triggerParsing(contractId.value, {
      max_preview_chars: 2000,
      max_pages: null,
      force_reparse: true
    })
    result.value = data
    contract.value = await getContractDetail(contractId.value)
    ElMessage.success('重新解析成功')
  } catch (err) {
    console.error('触发解析失败:', err)
    ElMessage.error('触发解析失败，请重试')
  } finally {
    reParsingLoading.value = false
  }
}

const goBack = () => {
  router.push('/contract-parsing/pending')
}

onMounted(() => {
  fetchPageData()
})
</script>

<template>
  <div class="parsing-result-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <h2>合同解析结果</h2>
          <el-button @click="goBack">返回待解析列表</el-button>
        </div>
      </template>

      <el-skeleton v-if="loading" :rows="8" animated />

      <template v-else-if="contract && result">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="合同ID">
            {{ contract.id }}
          </el-descriptions-item>
          <el-descriptions-item label="解析状态">
            <el-tag :type="getStatusType(contract.parse_status)">
              {{ getStatusLabel(contract.parse_status) }}
            </el-tag>
          </el-descriptions-item>

          <el-descriptions-item label="合同编号">
            {{ contract.contract_code }}
          </el-descriptions-item>
          <el-descriptions-item label="合同名称">
            {{ contract.contract_name }}
          </el-descriptions-item>

          <el-descriptions-item label="项目编号">
            {{ contract.project_code }}
          </el-descriptions-item>
          <el-descriptions-item label="客户名称">
            {{ contract.customer_name }}
          </el-descriptions-item>

          <el-descriptions-item label="合同金额">
            ¥{{ Number(contract.contract_amount || 0).toFixed(2) }}
          </el-descriptions-item>
          <el-descriptions-item label="签订日期">
            {{ contract.sign_date ? formatDate(contract.sign_date) : '-' }}
          </el-descriptions-item>

          <el-descriptions-item label="文件ID">
            {{ result.file_record_id }}
          </el-descriptions-item>
          <el-descriptions-item label="文件名">
            {{ result.file_name }}
          </el-descriptions-item>

          <el-descriptions-item label="文件解析状态">
            <el-tag :type="getStatusType(result.file_parse_status)">
              {{ getStatusLabel(result.file_parse_status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="解析时间">
            {{ result.parsed_at ? formatDate(result.parsed_at) : '-' }}
          </el-descriptions-item>

          <el-descriptions-item label="提取文本长度">
            {{ result.extracted_text_length }}
          </el-descriptions-item>
          <el-descriptions-item label="提取页数">
            {{ result.extracted_page_count }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider>文本预览</el-divider>

        <div class="content-wrapper">
          <el-scrollbar height="320px">
            <pre class="parsed-content">{{ result.text_preview || '暂无文本预览' }}</pre>
          </el-scrollbar>
        </div>

        <el-divider>提取字段</el-divider>

        <el-descriptions :column="2" border>
          <el-descriptions-item label="合同编号">
            {{ result.ext?.contract_code || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="合同名称">
            {{ result.ext?.contract_name || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="项目编号">
            {{ result.ext?.project_code || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="客户名称">
            {{ result.ext?.customer_name || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="合同金额">
            {{ result.ext?.contract_amount || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="签订日期">
            {{ result.ext?.sign_date || '-' }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider>警告信息</el-divider>

        <el-empty v-if="!result.warnings || result.warnings.length === 0" description="无警告信息" />

        <el-alert
          v-for="(warning, index) in result.warnings"
          :key="index"
          :title="warning"
          type="warning"
          show-icon
          :closable="false"
          class="warning-item"
        />

        <div class="actions">
          <el-button
            type="primary"
            :loading="reParsingLoading"
            @click="handleReParse"
          >
            重新触发解析
          </el-button>
        </div>
      </template>

      <el-empty v-else description="未找到解析结果" />
    </el-card>
  </div>
</template>

<style scoped>
.parsing-result-page {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.content-wrapper {
  margin-bottom: 20px;
}

.parsed-content {
  padding: 16px;
  background-color: #f5f7fa;
  border-radius: 4px;
  white-space: pre-wrap;
  word-break: break-all;
  margin: 0;
  font-family: monospace;
  font-size: 14px;
  line-height: 1.6;
}

.warning-item {
  margin-bottom: 12px;
}

.actions {
  margin-top: 24px;
  text-align: center;
}
</style>