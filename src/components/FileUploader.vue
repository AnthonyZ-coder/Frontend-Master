<script setup lang="ts">
import { ref } from 'vue'
import { UploadFilled, Document } from '@element-plus/icons-vue'
import type { FileRecord } from '@/types'

interface Props {
  accept?: string
  disabled?: boolean
}

interface Emits {
  (e: 'success', fileRecord: FileRecord): void
}

const props = withDefaults(defineProps<Props>(), {
  accept: '.pdf',
  disabled: false,
})

const emit = defineEmits<Emits>()

const file = ref<File | null>(null)
const progress = ref(0)
const uploading = ref(false)
const error = ref<string | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)

const isDragOver = ref(false)

const handleDragOver = (e: DragEvent) => {
  e.preventDefault()
  if (props.disabled || uploading.value) return
  isDragOver.value = true
}

const handleDragLeave = (e: DragEvent) => {
  e.preventDefault()
  isDragOver.value = false
}

const handleDrop = (e: DragEvent) => {
  e.preventDefault()
  if (props.disabled || uploading.value) return
  isDragOver.value = false

  const files = e.dataTransfer?.files
  if (!files || files.length === 0) return

  validateAndSetFile(files[0])
}

const validateAndSetFile = (selectedFile: File) => {
  error.value = null

  const isPdfExtension = selectedFile.name.toLowerCase().endsWith('.pdf')
  const isPdfMimeType = selectedFile.type === 'application/pdf'
  
  if (!isPdfExtension || !isPdfMimeType) {
    error.value = '只支持 PDF 文件'
    return
  }

  file.value = selectedFile
}

const handleSelectClick = () => {
  if (props.disabled || uploading.value) return
  inputRef.value?.click()
}

const handleFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  const files = target.files
  if (!files || files.length === 0) return

  validateAndSetFile(files[0])
}

const uploadFile = async (apiCall: Promise<FileRecord>) => {
  try {
    uploading.value = true
    progress.value = 0

    // Simulate progress
    const interval = setInterval(() => {
      if (progress.value < 90) {
        progress.value += 10
      }
    }, 100)

    const result = await apiCall
    clearInterval(interval)
    progress.value = 100
    emit('success', result)
    reset()
  } catch (err: any) {
    error.value = err.message || '上传失败'
    progress.value = 0
  } finally {
    uploading.value = false
  }
}

const reset = () => {
  file.value = null
  progress.value = 0
  error.value = null
  if (inputRef.value) {
    inputRef.value.value = ''
  }
}

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
}

defineExpose({
  uploadFile,
  currentFile: file,
})
</script>

<template>
  <div class="file-uploader">
    <div
      class="upload-area"
      :class="{ 'is-drag-over': isDragOver, 'is-disabled': disabled }"
      @dragover="handleDragOver"
      @dragleave="handleDragLeave"
      @drop="handleDrop"
    >
      <el-icon class="upload-icon" :size="40">
        <UploadFilled />
      </el-icon>
      <p class="upload-tip">拖拽 PDF 文件到此处，或</p>
      <el-button type="primary" :disabled="disabled || uploading" @click="handleSelectClick">
        选择文件
      </el-button>
      <input
        ref="inputRef"
        type="file"
        :accept="accept"
        :disabled="disabled || uploading"
        @change="handleFileChange"
        hidden
      />
    </div>

    <div v-if="file" class="file-info">
      <div class="file-name">
        <el-icon><Document /></el-icon>
        <span>{{ file.name }}</span>
      </div>
      <div class="file-size">{{ formatFileSize(file.size) }}</div>
      <div v-if="uploading" class="progress-wrapper">
        <el-progress :percentage="progress" :stroke-width="8" />
      </div>
    </div>

    <el-alert v-if="error" :title="error" type="error" show-icon class="error-alert" />
  </div>
</template>

<style scoped>
.file-uploader {
  width: 100%;
}

.upload-area {
  border: 2px dashed #dcdfe6;
  border-radius: 8px;
  padding: 40px 20px;
  text-align: center;
  transition: all 0.3s;
  background-color: #f5f7fa;
  cursor: pointer;
}

.upload-area:hover {
  border-color: #409eff;
}

.upload-area.is-drag-over {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.upload-area.is-disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.upload-icon {
  color: #909399;
  margin-bottom: 16px;
}

.upload-tip {
  color: #606266;
  margin-bottom: 16px;
  font-size: 14px;
}

.file-info {
  margin-top: 16px;
  padding: 16px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background-color: #fafafa;
}

.file-name {
  display: flex;
  align-items: center;
  font-size: 14px;
  color: #303133;
  margin-bottom: 8px;
}

.file-name svg {
  margin-right: 8px;
  color: #409eff;
}

.file-size {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}

.progress-wrapper {
  margin-top: 8px;
}

.error-alert {
  margin-top: 16px;
}
</style>
