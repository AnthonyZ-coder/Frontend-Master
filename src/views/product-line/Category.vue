<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { getCategories, updateCategory } from '@/api/product-line'
import type { ProductLineCategory } from '@/types'

const loading = ref(false)
const categories = ref<ProductLineCategory[]>([])
const dialogVisible = ref(false)
const currentCategory = ref<ProductLineCategory | null>(null)
const isSubmitting = ref(false)

const rules = {
  categoryCode: [{ required: true, message: '请输入分类编码', trigger: 'blur' }],
  categoryName: [{ required: true, message: '请输入分类名称', trigger: 'blur' }]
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

const total = computed(() => categories.value.length)

const paginatedList = computed(() => {
  const start = (pagination.value.currentPage - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return categories.value.slice(start, end)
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

const fetchCategories = () => {
  loading.value = true
  getCategories()
    .then(result => {
      categories.value = result
    })
    .catch(err => {
      console.error('获取产品线分类失败:', err)
      ElMessage.error('获取产品线分类失败，请重试')
    })
    .finally(() => {
      loading.value = false
    })
}

const handleEdit = (row: ProductLineCategory) => {
  currentCategory.value = { ...row }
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
  currentCategory.value = null
}

const handleSubmit = () => {
  if (!currentCategory.value) return

  isSubmitting.value = true
  updateCategory(currentCategory.value)
    .then(() => {
      ElMessage.success('更新成功')
      dialogVisible.value = false
      fetchCategories()
    })
    .catch(err => {
      console.error('更新分类失败:', err)
      ElMessage.error('更新失败，请重试')
    })
    .finally(() => {
      isSubmitting.value = false
    })
}

onMounted(() => {
  fetchCategories()
})
</script>

<template>
  <div class="category-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <h2>产品线分类管理</h2>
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
        <el-table-column prop="categoryCode" label="分类编码" width="150" />
        <el-table-column prop="categoryName" label="分类名称" min-width="180" />
        <el-table-column prop="sortOrder" label="排序" width="80" />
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

      <el-empty v-else description="暂无产品线分类数据" :image-size="120" style="margin: 40px 0" />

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
      title="编辑产品线分类"
      width="600px"
      :close-on-click-modal="false"
      @close="handleCloseDialog"
    >
        <el-form v-if="currentCategory" :model="currentCategory" :rules="rules" label-width="100px">
          <el-form-item label="分类编码" prop="categoryCode">
            <el-input v-model="currentCategory.categoryCode" placeholder="请输入分类编码" />
          </el-form-item>
          <el-form-item label="分类名称" prop="categoryName">
            <el-input v-model="currentCategory.categoryName" placeholder="请输入分类名称" />
          </el-form-item>
         <el-form-item label="分类描述">
           <el-input
             v-model="currentCategory.categoryDesc"
             type="textarea"
             :rows="3"
             placeholder="请输入分类描述"
           />
         </el-form-item>
         <el-form-item label="排序">
           <el-input-number v-model="currentCategory.sortOrder" :min="0" />
         </el-form-item>
         <el-form-item label="状态">
           <el-select v-model="currentCategory.status" placeholder="请选择状态">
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
             v-model="currentCategory.remarks"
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
.category-page {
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
