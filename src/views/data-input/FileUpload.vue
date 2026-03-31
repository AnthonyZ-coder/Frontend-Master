<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import FileUploader from '@/components/FileUploader.vue'
import { uploadContractFile, uploadBillingFile } from '@/api/data-input'
import type { FileRecord } from '@/types'

const router = useRouter()

interface FormData {
  fileType: 'contract_pdf' | 'billing_pdf'
}

const form = ref<FormData>({
  fileType: 'contract_pdf',
})

const uploading = ref(false)
const uploadSuccess = ref(false)
const uploadedFile = ref<FileRecord | null>(null)
const fileUploaderRef = ref<InstanceType<typeof FileUploader> | null>(null)

const handleUploadSuccess = (fileRecord: FileRecord) => {
  uploadedFile.value = fileRecord
  uploadSuccess.value = true
  ElMessage.success('文件上传成功')
}

const handleUpload = async () => {
  const currentFile = fileUploaderRef.value?.currentFile as File | null
  if (!currentFile) {
    ElMessage.warning('请先选择文件')
    return
  }

  uploading.value = true
  try {
    let result: FileRecord
    if (form.value.fileType === 'contract_pdf') {
      result = await uploadContractFile(currentFile)
    } else {
      result = await uploadBillingFile(currentFile)
    }
    handleUploadSuccess(result)
  } catch (err: any) {
    ElMessage.error('上传失败: ' + (err?.message || '未知错误'))
  } finally {
    uploading.value = false
  }
}

const goToFileList = () => {
  router.push('/data-input/list')
}

const getFileTypeLabel = (fileType: string) => {
  return fileType === 'contract_pdf' ? '合同' : '计收单'
}

const fileTypeOptions = [
  { label: '合同', value: 'contract_pdf' },
  { label: '计收单', value: 'billing_pdf' },
]
</script>

<template>
  <div class="file-upload-page">
    <el-card class="upload-card">
      <template #header>
        <h2>文件上传</h2>
      </template>

      <el-form :model="form" label-width="120px">
        <el-form-item label="文件类型">
          <el-radio-group v-model="form.fileType">
            <el-radio
              v-for="option in fileTypeOptions"
              :key="option.value"
              :label="option.value"
            >
              {{ option.label }}
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="上传文件">
          <FileUploader ref="fileUploaderRef" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleUpload" :loading="uploading">
            上传
          </el-button>
          <el-button @click="goToFileList">
            查看文件列表
          </el-button>
        </el-form-item>
      </el-form>

      <el-alert
        v-if="uploadSuccess"
        title="上传成功"
        type="success"
        show-icon
        class="success-alert"
      >
        <template #default>
          <p>文件名称: {{ uploadedFile?.file_name }}</p>
          <p>文件类型: {{ getFileTypeLabel(uploadedFile?.file_type || '') }}</p>
        </template>
      </el-alert>
    </el-card>
  </div>
</template>

<style scoped>
.file-upload-page {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

.upload-card h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.success-alert {
  margin-top: 20px;
}

.success-alert p {
  margin: 4px 0;
}
</style>