<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { getDefinitions, updateDefinition, getCategories } from '@/api/product-line'
import type { ProductLineDefinition, ProductLineCategory } from '@/types'

const loading = ref(false)
const definitions = ref<ProductLineDefinition[]>([])
const dialogVisible = ref(false)
const currentDefinition = ref<ProductLineDefinition | null>(null)
const isSubmitting = ref(false)

const rules = {
  productCode: [{ required: true, message: '请输入产品编码', trigger: 'blur' }],
  productName: [{ required: true, message: '请输入产品名称', trigger: 'blur' }],
  categoryCode: [{ required: true, message: '请选择分类', trigger: 'change' }]
}

const pagination = ref({
  currentPage: 1,
  pageSize: 10
})

const statusOptions = [
  { label: '草稿', value: 'DRAFT' },
  { label: '启用', value: 'ENABLED' },
  { label: '禁用', value: 'DISABLED' }
]

// Get categories map for category name display
const categories = ref<ProductLineCategory[]>([])
const categoryMap = computed(() => {
  const map: Record<string, string> = {}
  categories.value.forEach(cat => {
    map[cat.categoryCode] = cat.categoryName
  })
  return map
})

const total = computed(() => definitions.value.length)

const paginatedList = computed(() => {
  const start = (pagination.value.currentPage - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return definitions.value.slice(start, end)
})

const getStatusLabel = (status: string): string => {
  const option = statusOptions.find(opt => opt.value === status)
  return option?.label || status
}

const getStatusType = (status: string): 'success' | 'danger' | 'info' => {
  const map: Record<string, 'success' | 'danger' | 'info'> = {
    ENABLED: 'success',
    DISABLED: 'danger',
    DRAFT: 'info'
  }
  return map[status] || 'info'
}

const fetchData = () => {
  loading.value = true
  Promise.all([
    getCategories().catch(() => []),
    getDefinitions(0)
  ])
    .then(([cats, result]) => {
      categories.value = Array.isArray(cats) ? cats : []
      definitions.value = result
    })
    .catch(err => {
      console.error('获取产品线定义失败:', err)
      ElMessage.error('获取产品线定义失败，请重试')
    })
    .finally(() => {
      loading.value = false
    })
}

const handleEdit = (row: ProductLineDefinition) => {
  currentDefinition.value = { ...row }
  dialogVisible.value = true
}

const handleSizeChange = () => {
  pagination.value.currentPage = 1
}

const handlePageChange = (page: number) => {
  pagination.value.currentPage = page
}

const handleCloseDialog = () => {
  dialogVisible.value = false
  currentDefinition.value = null
}

const handleSubmit = () => {
  if (!currentDefinition.value) return

  isSubmitting.value = true
  updateDefinition(currentDefinition.value)
    .then(() => {
      ElMessage.success('更新成功')
      dialogVisible.value = false
      fetchData()
    })
    .catch(err => {
      console.error('更新定义失败:', err)
      ElMessage.error('更新失败，请重试')
    })
    .finally(() => {
      isSubmitting.value = false
    })
}

const getCategoryName = (categoryCode: string): string => {
  return categoryMap.value[categoryCode] || categoryCode
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="definition-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <h2>产品线定义管理</h2>
        </div>
      </template>

      <el-table
        :data="paginatedList"
        v-loading="loading"
        border
        stripe
        v-if="paginatedList.length > 0"
      >
        <el-table-column prop="id" label="编号" width="80" />
        <el-table-column prop="productCode" label="产品编码" width="150" />
        <el-table-column prop="productName" label="产品名称" min-width="180" />
        <el-table-column prop="categoryCode" label="所属分类" width="150">
          <template #default="{ row }">
            {{ getCategoryName(row.categoryCode) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">
              编辑
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-empty v-else description="暂无产品线定义数据" :image-size="120" style="margin: 40px 0" />

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      title="编辑产品线定义"
      width="700px"
      :close-on-click-modal="false"
      @close="handleCloseDialog"
    >
        <el-form v-if="currentDefinition" :model="currentDefinition" :rules="rules" label-width="120px">
          <el-form-item label="产品编码" prop="productCode">
            <el-input v-model="currentDefinition.productCode" placeholder="请输入产品编码" />
          </el-form-item>
          <el-form-item label="产品名称" prop="productName">
            <el-input v-model="currentDefinition.productName" placeholder="请输入产品名称" />
          </el-form-item>
          <el-form-item label="分类编码" prop="categoryCode">
            <el-select v-model="currentDefinition.categoryCode" placeholder="请选择分类">
              <el-option
                v-for="category in categories"
                :key="category.categoryCode"
                :label="category.categoryName"
                :value="category.categoryCode"
              />
            </el-select>
          </el-form-item>
         <el-form-item label="产品描述">
           <el-input
             v-model="currentDefinition.productDesc"
             type="textarea"
             :rows="3"
             placeholder="请输入产品描述"
           />
         </el-form-item>
         <el-form-item label="包含范围">
           <el-input
             v-model="currentDefinition.scopeIncluded"
             type="textarea"
             :rows="2"
             placeholder="请输入包含范围"
           />
         </el-form-item>
         <el-form-item label="不包含范围">
           <el-input
             v-model="currentDefinition.scopeExcluded"
             type="textarea"
             :rows="2"
             placeholder="请输入不包含范围"
           />
         </el-form-item>
         <el-form-item label="混淆说明">
           <el-input
             v-model="currentDefinition.confusionNote"
             type="textarea"
             :rows="2"
             placeholder="请输入混淆说明"
           />
         </el-form-item>
         <el-form-item label="排序">
           <el-input-number v-model="currentDefinition.sortOrder" :min="0" />
         </el-form-item>
         <el-form-item label="状态">
           <el-select v-model="currentDefinition.status" placeholder="请选择状态">
             <el-option
               v-for="option in statusOptions"
               :key="option.value"
               :label="option.label"
               :value="option.value"
             />
           </el-select>
         </el-form-item>
         <el-form-item label="备注">
           <el-input
             v-model="currentDefinition.remarks"
             type="textarea"
             :rows="2"
             placeholder="请输入备注"
           />
         </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleCloseDialog">取消</el-button>
          <el-button type="primary" :loading="isSubmitting" @click="handleSubmit">
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.definition-page {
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

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}
</style>
