<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getFileList } from '@/api/data-input'
import { getStatusType, getStatusLabel, formatDate } from '@/utils'
import type { FileRecord } from '@/types'

interface Filters {
  fileType: string
  parseStatus: string
}

const router = useRouter()
const loading = ref(false)
const fileList = ref<FileRecord[]>([])
const filters = ref<Filters>({
  fileType: '',
  parseStatus: ''
})

const pagination = ref({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const fileTypeOptions = [
  { label: '合同', value: 'contract_pdf' },
  { label: '计收单', value: 'billing_pdf' }
]

const parseStatusOptions = [
  { label: '成功', value: 'SUCCESS' },
  { label: '失败', value: 'FAILED' },
  { label: '处理中', value: 'PENDING' }
]

const filteredList = computed(() => {
  return fileList.value.filter(item => {
    if (filters.value.fileType && item.file_type !== filters.value.fileType) {
      return false
    }
    if (filters.value.parseStatus && item.parse_status !== filters.value.parseStatus) {
      return false
    }
    return true
  })
})

const paginatedList = computed(() => {
  const start = (pagination.value.currentPage - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredList.value.slice(start, end)
})

const fetchFileList = async () => {
  loading.value = true
  try {
    const result = await getFileList()
    fileList.value = result
    pagination.value.total = result.length
  } catch (err) {
    console.error('获取文件列表失败:', err)
    ElMessage.error('获取文件列表失败，请重试')
  } finally {
    loading.value = false
  }
}

const handleFilterChange = () => {
  pagination.value.currentPage = 1
  pagination.value.total = filteredList.value.length
}

const handleReset = () => {
  filters.value = {
    fileType: '',
    parseStatus: ''
  }
  handleFilterChange()
}

const goToUpload = () => {
  router.push('/data-input/upload')
}

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
  if (bytes < 1024 * 1024 * 1024) return (bytes / 1024 / 1024).toFixed(2) + ' MB'
  return (bytes / 1024 / 1024 / 1024).toFixed(2) + ' GB'
}

const getFileTypeLabel = (fileType: string): string => {
  const map: Record<string, string> = {
    contract_pdf: '合同',
    billing_pdf: '计收单'
  }
  return map[fileType] || fileType
}

const handleSizeChange = () => {
  pagination.value.currentPage = 1
}

onMounted(() => {
  fetchFileList()
})
</script>

<template>
  <div class="file-list-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <h2>文件列表</h2>
          <el-button type="primary" @click="goToUpload">
            上传文件
          </el-button>
        </div>
      </template>

      <el-form :model="filters" inline class="filter-form">
        <el-form-item label="文件类型">
          <el-select
            v-model="filters.fileType"
            placeholder="请选择文件类型"
            clearable
            @change="handleFilterChange"
            style="width: 200px"
          >
            <el-option
              v-for="option in fileTypeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="解析状态">
          <el-select
            v-model="filters.parseStatus"
            placeholder="请选择解析状态"
            clearable
            @change="handleFilterChange"
            style="width: 200px"
          >
            <el-option
              v-for="option in parseStatusOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table
        :data="paginatedList"
        v-loading="loading"
        border
        stripe
        v-if="paginatedList.length > 0"
      >
        <el-table-column prop="id" label="编号" width="80" />
        <el-table-column prop="file_name" label="文件名" min-width="220" />
        <el-table-column prop="file_type" label="文件类型" width="120">
          <template #default="{ row }">
            {{ getFileTypeLabel(row.file_type) }}
          </template>
        </el-table-column>
        <el-table-column prop="file_size" label="文件大小" width="120">
          <template #default="{ row }">
            {{ formatFileSize(row.file_size) }}
          </template>
        </el-table-column>
        <el-table-column prop="parse_status" label="解析状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.parse_status)">
              {{ getStatusLabel(row.parse_status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="uploader" label="上传人" width="120" />
        <el-table-column prop="upload_time" label="上传时间" min-width="180">
          <template #default="{ row }">
            {{ formatDate(row.upload_time) }}
          </template>
        </el-table-column>
      </el-table>

      <el-empty v-else description="暂无数据" />

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="filteredList.length"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.file-list-page {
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

.filter-form {
  margin-bottom: 20px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>