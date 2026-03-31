<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

const quickEntries = [
  {
    title: '文件上传',
    desc: '上传合同或计收单 PDF 文件',
    path: '/data-input/upload',
    type: 'primary'
  },
  {
    title: '文件列表',
    desc: '查看已上传文件及解析状态',
    path: '/data-input/list',
    type: 'success'
  },
  {
    title: '合同解析',
    desc: '查看合同列表与解析结果',
    path: '/contract-parsing/pending',
    type: 'warning'
  },
  {
    title: '拆分建议',
    desc: '查看产品拆分建议详情',
    path: '/product-split/suggestion',
    type: 'info'
  },
  {
    title: '拆分规则',
    desc: '查看拆分规则详情',
    path: '/product-split/rules',
    type: 'primary'
  },
  {
    title: '项目绑定',
    desc: '查看项目与规则绑定关系',
    path: '/product-split/binding',
    type: 'success'
  },
  {
    title: '阶段收入',
    desc: '创建并查看阶段收入记录',
    path: '/income-calculation/phase-income',
    type: 'danger'
  }
] as const

const goTo = (path: string) => {
  router.push(path)
}
</script>

<template>
  <div class="dashboard-page">
    <el-card class="welcome-card">
      <h2>经分系统智能体前端</h2>
      <p>当前已打通的业务链路：</p>
      <ul class="summary-list">
        <li>数据输入：文件上传、文件列表</li>
        <li>合同解析：合同列表、解析结果</li>
        <li>产品拆分：建议、规则、项目绑定</li>
        <li>收入计算：阶段收入记录创建</li>
      </ul>
    </el-card>

    <el-row :gutter="20" class="entry-row">
      <el-col
        v-for="item in quickEntries"
        :key="item.path"
        :xs="24"
        :sm="12"
        :md="8"
        :lg="8"
      >
        <el-card class="entry-card" shadow="hover">
          <div class="entry-content">
            <h3>{{ item.title }}</h3>
            <p>{{ item.desc }}</p>
            <el-button :type="item.type" @click="goTo(item.path)">
              进入
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.dashboard-page {
  padding: 20px;
}

.welcome-card {
  margin-bottom: 20px;
}

.welcome-card h2 {
  margin: 0 0 12px 0;
  font-size: 22px;
  font-weight: 700;
  color: #303133;
}

.welcome-card p {
  margin: 0 0 8px 0;
  color: #606266;
}

.summary-list {
  margin: 0;
  padding-left: 20px;
  color: #606266;
  line-height: 1.8;
}

.entry-row {
  margin-top: 10px;
}

.entry-card {
  margin-bottom: 20px;
  min-height: 180px;
}

.entry-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.entry-content h3 {
  margin: 0;
  font-size: 18px;
  color: #303133;
}

.entry-content p {
  margin: 0;
  min-height: 44px;
  color: #606266;
  line-height: 1.6;
}
</style>