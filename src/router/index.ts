import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('@/layouts/MainLayout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'DashboardHome',
        component: () => import('@/views/Dashboard.vue')
      }
    ]
  },
  {
    path: '/data-input',
    name: 'DataInput',
    component: () => import('@/layouts/MainLayout.vue'),
    redirect: '/data-input/upload',
    children: [
      {
        path: 'upload',
        name: 'FileUpload',
        component: () => import('@/views/data-input/FileUpload.vue')
      },
      {
        path: 'list',
        name: 'FileList',
        component: () => import('@/views/data-input/FileList.vue')
      }
    ]
  },
  {
    path: '/contract-parsing',
    name: 'ContractParsing',
    component: () => import('@/layouts/MainLayout.vue'),
    redirect: '/contract-parsing/pending',
    children: [
      {
        path: 'pending',
        name: 'PendingList',
        component: () => import('@/views/contract-parsing/PendingList.vue')
      },
      {
        path: 'result/:id',
        name: 'ParsingResult',
        component: () => import('@/views/contract-parsing/ParsingResult.vue')
      }
    ]
  },
  {
    path: '/product-split',
    name: 'ProductSplit',
    component: () => import('@/layouts/MainLayout.vue'),
    redirect: '/product-split/suggestion',
    children: [
      {
        path: 'suggestion',
        name: 'SplitSuggestion',
        component: () => import('@/views/product-split/SplitSuggestion.vue')
      },
      {
        path: 'rules',
        name: 'SplitRuleManagement',
        component: () => import('@/views/product-split/SplitRuleManagement.vue')
      },
      {
        path: 'binding',
        name: 'ProjectBinding',
        component: () => import('@/views/product-split/ProjectBinding.vue')
      }
    ]
  },
  {
    path: '/income-calculation',
    name: 'IncomeCalculation',
    component: () => import('@/layouts/MainLayout.vue'),
    redirect: '/income-calculation/phase-income',
    children: [
      {
        path: 'phase-income',
        name: 'PhaseIncome',
        component: () => import('@/views/income-calculation/PhaseIncome.vue')
      }
    ]
  },
  {
    path: '/product-line',
    name: 'ProductLine',
    component: () => import('@/layouts/MainLayout.vue'),
    redirect: '/product-line/category',
    children: [
      {
        path: 'category',
        name: 'Category',
        component: () => import('@/views/product-line/Category.vue')
      },
      {
        path: 'definition',
        name: 'Definition',
        component: () => import('@/views/product-line/Definition.vue')
      }
    ]
  },
  {
    path: '/system',
    name: 'System',
    component: () => import('@/layouts/MainLayout.vue'),
    redirect: '/system/login',
    children: [
      {
        path: 'login',
        name: 'Login',
        component: () => import('@/views/system/Login.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

export default router