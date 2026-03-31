<script setup lang="ts">
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { Menu as MenuIcon, Fold, Expand, ArrowDown } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const appStore = useAppStore()
const userStore = useUserStore()
const router = useRouter()

const menuItems = [
  {
    title: '数据输入',
    children: [
      { title: '文件上传', path: '/data-input/upload' },
      { title: '文件列表', path: '/data-input/list' }
    ]
  },
  {
    title: '合同解析',
    children: [
      { title: '合同列表', path: '/contract-parsing/pending' }
    ]
  },
  {
    title: '产品拆分',
    children: [
      { title: '拆分建议', path: '/product-split/suggestion' },
      { title: '拆分规则管理', path: '/product-split/rules' },
      { title: '项目绑定', path: '/product-split/binding' }
    ]
  },
  {
    title: '收入计算',
    children: [
      { title: '阶段收入', path: '/income-calculation/phase-income' }
    ]
  }
]

function handleMenuSelect(path: string) {
  router.push(path)
}

async function handleLogout() {
  userStore.logout()
  await router.push('/dashboard')
}
</script>

<template>
  <el-container class="main-container">
    <el-aside :width="appStore.collapsed ? '64px' : '200px'" class="sidebar">
      <el-menu
        :default-active="$route.path"
        :collapse="appStore.collapsed"
        :collapse-transition="false"
        mode="vertical"
        @select="handleMenuSelect"
      >
        <el-sub-menu v-for="(group, index) in menuItems" :key="index" :index="String(index)">
          <template #title>
            <menu-icon v-if="appStore.collapsed" />
            <span v-if="!appStore.collapsed">{{ group.title }}</span>
          </template>
          <el-menu-item
            v-for="item in group.children"
            :key="item.path"
            :index="item.path"
          >
            {{ item.title }}
          </el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="header">
        <div class="header-left">
          <el-button
            :icon="appStore.collapsed ? Expand : Fold"
            circle
            @click="appStore.toggleSidebar"
          />
          <h1 class="app-title" v-if="!appStore.collapsed">智能合同管理系统</h1>
        </div>

        <div class="header-right">
          <el-dropdown @command="handleLogout">
            <span class="user-info">
              <img
                v-if="userStore.userInfo?.avatar"
                :src="userStore.userInfo.avatar"
                class="avatar"
                alt="avatar"
              />
              <span v-else class="default-avatar">👤</span>
              <span class="username">{{ userStore.userInfo?.username || '用户' }}</span>
              <el-icon class="el-icon--right">
                <arrow-down />
              </el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="logout">退出</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.main-container {
  height: 100vh;
  width: 100%;
}

.sidebar {
  background-color: #fff;
  border-right: 1px solid #e4e7ed;
  overflow-y: auto;
}

.header {
  background-color: #fff;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  height: 60px;
  box-sizing: border-box;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.app-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}

.default-avatar {
  font-size: 24px;
}

.username {
  color: #606266;
}

.main-content {
  background-color: #f5f7fa;
  overflow-y: auto;
  min-height: calc(100vh - 60px);
  padding: 20px;
}
</style>