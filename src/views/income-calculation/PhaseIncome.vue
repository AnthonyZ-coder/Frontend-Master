<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'
import { formatDate } from '@/utils'

interface ContractSearchItem {
  contract_id: number
  contract_code: string
  contract_name: string
  project_code: string
  customer_name: string
}

interface RuleItem {
  rule_id: number
  rule_code: string
  rule_name: string
  project_code?: string
  contract_code?: string
}

interface PhaseIncomeCreateResult {
  id: number
  billing_period: string
  billing_date: string
  project_code: string
  project_name: string
  contract_id: number
  contract_code: string
  contract_name: string
  rule_id: number
  input_amount: number
  amount_type: string
  tax_rate: number
  source_type: string
  created_by?: string
  remarks?: string
  details?: any[]
}

const loadingContracts = ref(false)
const loadingRules = ref(false)
const creatingRecord = ref(false)

const contractKeyword = ref('HT002')
const contractList = ref<ContractSearchItem[]>([])

const selectedContractId = ref<number | null>(2)
const ruleList = ref<RuleItem[]>([])

const createForm = ref({
  billing_period: '2026-03',
  billing_date: '2026-03-31',
  project_code: 'PJT001',
  project_name: '测试项目001',
  contract_id: 2,
  contract_code: 'HT002',
  contract_name: '测试合同002',
  rule_id: 4,
  input_amount: 100000,
  amount_type: 'TAX_INCLUDED',
  tax_rate: 0.06,
  source_type: 'MANUAL',
  created_by: 'admin',
  remarks: '前端联调测试阶段收入'
})

const createdRecord = ref<PhaseIncomeCreateResult | null>(null)

const searchContracts = async () => {
  if (!contractKeyword.value) {
    ElMessage.warning('请输入合同关键字')
    return
  }

  loadingContracts.value = true
  try {
    const res = await request.get('/api/v1/phase-income/search/contracts', {
      params: {
        q: contractKeyword.value,
        limit: 20
      }
    })
    contractList.value = res || []
    ElMessage.success('合同查询成功')
  } catch (err) {
    console.error(err)
    contractList.value = []
    ElMessage.error('合同查询失败')
  } finally {
    loadingContracts.value = false
  }
}

const loadRules = async () => {
  if (!selectedContractId.value) {
    ElMessage.warning('请先输入合同ID')
    return
  }

  loadingRules.value = true
  try {
    const res = await request.get('/api/v1/phase-income/rules', {
      params: { contract_id: selectedContractId.value }
    })
    ruleList.value = res || []
    ElMessage.success('规则查询成功')
  } catch (err) {
    console.error(err)
    ruleList.value = []
    ElMessage.error('规则查询失败')
  } finally {
    loadingRules.value = false
  }
}

const createIncomeRecord = async () => {
  creatingRecord.value = true
  try {
    const res = await request.post('/api/v1/phase-income/records', {
      billing_period: createForm.value.billing_period,
      billing_date: createForm.value.billing_date,
      project_code: createForm.value.project_code,
      project_name: createForm.value.project_name,
      contract_id: createForm.value.contract_id,
      contract_code: createForm.value.contract_code,
      contract_name: createForm.value.contract_name,
      rule_id: createForm.value.rule_id,
      input_amount: createForm.value.input_amount,
      amount_type: createForm.value.amount_type,
      tax_rate: createForm.value.tax_rate,
      source_type: createForm.value.source_type,
      created_by: createForm.value.created_by,
      remarks: createForm.value.remarks
    })
    createdRecord.value = res
    ElMessage.success('阶段收入记录创建成功')
  } catch (err) {
    console.error(err)
    createdRecord.value = null
    ElMessage.error('阶段收入记录创建失败')
  } finally {
    creatingRecord.value = false
  }
}

const formatAmount = (value?: number | null) => {
  if (value === null || value === undefined) return '-'
  return `¥${Number(value).toFixed(2)}`
}
</script>

<template>
  <div class="phase-income-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <h2>阶段收入处理</h2>
        </div>
      </template>

      <el-divider>1. 查询合同</el-divider>

      <el-form inline>
        <el-form-item label="合同关键字">
          <el-input v-model="contractKeyword" placeholder="请输入合同编号或合同名称" style="width: 240px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="loadingContracts" @click="searchContracts">
            查询合同
          </el-button>
        </el-form-item>
      </el-form>

      <el-table
        v-if="contractList.length > 0"
        :data="contractList"
        border
        stripe
        style="margin-top: 12px"
      >
        <el-table-column prop="contract_id" label="合同ID" width="100" />
        <el-table-column prop="contract_code" label="合同编号" width="180" />
        <el-table-column prop="contract_name" label="合同名称" min-width="220" />
        <el-table-column prop="project_code" label="项目编号" width="140" />
        <el-table-column prop="customer_name" label="客户名称" min-width="160" />
      </el-table>

      <el-divider>2. 查询规则</el-divider>

      <el-form inline>
        <el-form-item label="合同ID">
          <el-input-number v-model="selectedContractId" :min="1" :step="1" style="width: 180px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="loadingRules" @click="loadRules">
            查询规则
          </el-button>
        </el-form-item>
      </el-form>

      <el-table v-if="ruleList.length > 0" :data="ruleList" border stripe style="margin-top: 12px">
        <el-table-column prop="rule_id" label="规则ID" width="100" />
        <el-table-column prop="rule_code" label="规则编码" width="180" />
        <el-table-column prop="rule_name" label="规则名称" min-width="220" />
        <el-table-column prop="project_code" label="项目编号" width="140" />
        <el-table-column prop="contract_code" label="合同编号" width="160" />
      </el-table>

      <el-empty v-else description="暂无规则数据" :image-size="100" />

      <el-divider>3. 创建阶段收入记录</el-divider>

      <el-form :model="createForm" label-width="120px">
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="计费期间">
              <el-input v-model="createForm.billing_period" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="计费日期">
              <el-input v-model="createForm.billing_date" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="项目编码">
              <el-input v-model="createForm.project_code" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="项目名称">
              <el-input v-model="createForm.project_name" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="合同ID">
              <el-input-number v-model="createForm.contract_id" :min="1" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="合同编码">
              <el-input v-model="createForm.contract_code" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="合同名称">
              <el-input v-model="createForm.contract_name" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="规则ID">
              <el-input-number v-model="createForm.rule_id" :min="1" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="输入金额">
              <el-input-number v-model="createForm.input_amount" :min="0" :step="1000" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="金额类型">
              <el-input v-model="createForm.amount_type" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="税率">
              <el-input-number v-model="createForm.tax_rate" :min="0" :max="1" :step="0.01" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="来源类型">
              <el-input v-model="createForm.source_type" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="创建人">
              <el-input v-model="createForm.created_by" />
            </el-form-item>
          </el-col>
          <el-col :span="16">
            <el-form-item label="备注">
              <el-input v-model="createForm.remarks" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item>
          <el-button type="success" :loading="creatingRecord" @click="createIncomeRecord">
            创建阶段收入记录
          </el-button>
        </el-form-item>
      </el-form>

      <el-divider>创建结果</el-divider>

      <el-empty v-if="!createdRecord" description="暂未创建阶段收入记录" :image-size="100" />

      <el-descriptions v-else :column="2" border>
        <el-descriptions-item label="记录ID">
          {{ createdRecord.id }}
        </el-descriptions-item>
        <el-descriptions-item label="计费期间">
          {{ createdRecord.billing_period }}
        </el-descriptions-item>

        <el-descriptions-item label="计费日期">
          {{ formatDate(createdRecord.billing_date) }}
        </el-descriptions-item>
        <el-descriptions-item label="项目编码">
          {{ createdRecord.project_code }}
        </el-descriptions-item>

        <el-descriptions-item label="项目名称">
          {{ createdRecord.project_name }}
        </el-descriptions-item>
        <el-descriptions-item label="合同ID">
          {{ createdRecord.contract_id }}
        </el-descriptions-item>

        <el-descriptions-item label="合同编码">
          {{ createdRecord.contract_code }}
        </el-descriptions-item>
        <el-descriptions-item label="合同名称">
          {{ createdRecord.contract_name }}
        </el-descriptions-item>

        <el-descriptions-item label="规则ID">
          {{ createdRecord.rule_id }}
        </el-descriptions-item>
        <el-descriptions-item label="输入金额">
          {{ formatAmount(createdRecord.input_amount) }}
        </el-descriptions-item>

        <el-descriptions-item label="金额类型">
          {{ createdRecord.amount_type }}
        </el-descriptions-item>
        <el-descriptions-item label="税率">
          {{ createdRecord.tax_rate }}
        </el-descriptions-item>

        <el-descriptions-item label="来源类型">
          {{ createdRecord.source_type }}
        </el-descriptions-item>
        <el-descriptions-item label="备注">
          {{ createdRecord.remarks || '-' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<style scoped>
.phase-income-page {
  padding: 20px;
}

.card-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}
</style>