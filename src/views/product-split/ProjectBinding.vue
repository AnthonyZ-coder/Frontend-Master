<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { getProjectRuleBinding, type ProjectRuleBinding } from '@/api/product-split'
import { formatDate } from '@/utils'

const loading = ref(false)
const bindingId = ref<number | null>(2)
const binding = ref<ProjectRuleBinding | null>(null)

const fetchBinding = async () => {
  if (!bindingId.value) {
    ElMessage.warning('请输入 binding ID')
    return
  }

  loading.value = true
  try {
    const result = await getProjectRuleBinding(bindingId.value)
    binding.value = result
    ElMessage.success('获取项目绑定成功')
  } catch (err) {
    console.error('获取项目绑定失败:', err)
    binding.value = null
    ElMessage.error('获取项目绑定失败，请检查 ID 是否存在')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="project-binding-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <h2>项目绑定详情</h2>
        </div>
      </template>

      <el-form inline>
        <el-form-item label="Binding ID">
          <el-input-number
            v-model="bindingId"
            :min="1"
            :step="1"
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="loading" @click="fetchBinding">
            查询
          </el-button>
        </el-form-item>
      </el-form>

      <el-empty
        v-if="!binding && !loading"
        description="请输入 binding ID 后点击查询"
        :image-size="120"
        style="margin: 40px 0"
      />

      <template v-if="binding">
        <el-descriptions :column="2" border class="section">
          <el-descriptions-item label="绑定ID">
            {{ binding.id }}
          </el-descriptions-item>
          <el-descriptions-item label="项目编码">
            {{ binding.project_code }}
          </el-descriptions-item>

          <el-descriptions-item label="合同ID">
            {{ binding.contract_id ?? '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="合同编码">
            {{ binding.contract_code || '-' }}
          </el-descriptions-item>

          <el-descriptions-item label="规则ID">
            {{ binding.rule_id }}
          </el-descriptions-item>
          <el-descriptions-item label="绑定状态">
            {{ binding.binding_status }}
          </el-descriptions-item>

          <el-descriptions-item label="选择人">
            {{ binding.selected_by || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="选择时间">
            {{ formatDate(binding.selected_at) }}
          </el-descriptions-item>

          <el-descriptions-item label="生效开始时间">
            {{ binding.effective_from ? formatDate(binding.effective_from) : '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="生效结束时间">
            {{ binding.effective_to ? formatDate(binding.effective_to) : '-' }}
          </el-descriptions-item>

          <el-descriptions-item label="创建时间">
            {{ formatDate(binding.created_at) }}
          </el-descriptions-item>
          <el-descriptions-item label="更新时间">
            {{ formatDate(binding.updated_at) }}
          </el-descriptions-item>

          <el-descriptions-item label="备注" :span="2">
            {{ binding.remarks || '-' }}
          </el-descriptions-item>
        </el-descriptions>
      </template>
    </el-card>
  </div>
</template>

<style scoped>
.project-binding-page {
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
</style>