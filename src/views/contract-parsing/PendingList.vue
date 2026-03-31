<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getContractList } from '@/api/contract-parsing'
import { getStatusType, getStatusLabel, formatDate } from '@/utils'
import type { ContractRecord } from '@/api/contract-parsing'

const router = useRouter()
const loading = ref(false)
const contractList = ref<ContractRecord[]>([])

const pagination = ref({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const fetchContractList = async () => {
  loading.value = true
  try {
    const result = await getContractList()
    contractList.value = result
    pagination.value.total = result.length
  } catch (err) {
    console.error('获取合同列表失败:', err)
    ElMessage.error('获取合同列表失败，请重试')
  } finally {
    loading.value = false
  }
}

const paginatedList = computed(() => {
  const start = (pagination.value.currentPage - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return contractList.value.slice(start, end)
})

const handleSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.currentPage = 1
}

const goToParsingResult = (contract: ContractRecord) => {
  if (!contract.file_record_id) {
    ElMessage.warning('该合同未关联文件，暂时无法查看解析结果')
    return
  }
  router.push(`/contract-parsing/result/${contract.id}`)
}

onMounted(() => {
  fetchContractList()
})
</script>

<template>
  <div class="pending-list-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <h2>合同列表</h2>
        </div>
      </template>

      <el-table
        :data="paginatedList"
        v-loading="loading"
        border
        stripe
        v-if="contractList.length > 0"
      >
        <el-table-column prop="id" label="编号" width="80" />
        <el-table-column prop="contract_code" label="合同编号" width="180" />
        <el-table-column prop="contract_name" label="合同名称" min-width="220" />
        <el-table-column prop="project_code" label="项目编号" width="160" />
        <el-table-column prop="customer_name" label="客户名称" min-width="180" />
        <el-table-column prop="contract_amount" label="合同金额" width="140">
          <template #default="{ row }">
            ¥{{ Number(row.contract_amount || 0).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="sign_date" label="签订日期" width="180">
          <template #default="{ row }">
            {{ row.sign_date ? formatDate(row.sign_date) : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="parse_status" label="解析状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.parse_status)">
              {{ getStatusLabel(row.parse_status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="file_record_id" label="文件ID" width="100">
          <template #default="{ row }">
            {{ row.file_record_id ?? '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="goToParsingResult(row)"
            >
              查看解析结果
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-empty v-else description="暂无合同数据" :image-size="120" style="margin: 40px 0" />

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.pending-list-page {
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

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>