import { useUserStore } from '@/stores'
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      component: () => import('@/views/login/LoginPage.vue'),
      meta: { title: '账号登录' },
    },
    {
      path: '/',
      component: () => import('@/views/layout/LayoutContainer.vue'),
      redirect: '/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'DashboardPage',
          component: () => import('@/views/dashboard/DashboardPage.vue'),
          meta: { title: '工作台' },
        },
        {
          path: 'todos',
          name: 'TodoList',
          component: () => import('@/views/todos/TodosPage.vue'),
          meta: { title: '全部待办' },
        },
        {
          path: 'leads',
          name: 'LeadList',
          component: () => import('@/views/PlaceholderPage.vue'),
          meta: { title: '线索' },
        },
        {
          path: 'leads/:id',
          name: 'LeadDetail',
          component: () => import('@/views/PlaceholderPage.vue'),
          meta: { title: '线索详情' },
        },
        {
          path: 'customers',
          name: 'CustomerList',
          component: () => import('@/views/PlaceholderPage.vue'),
          meta: { title: '客户' },
        },
        {
          path: 'customers/:id',
          name: 'CustomerDetail',
          component: () => import('@/views/PlaceholderPage.vue'),
          meta: { title: '客户详情' },
        },
        {
          path: 'projects',
          name: 'ProjectList',
          component: () => import('@/views/PlaceholderPage.vue'),
          meta: { title: '项目交付' },
        },
        {
          path: 'projects/:id',
          name: 'ProjectDetail',
          component: () => import('@/views/PlaceholderPage.vue'),
          meta: { title: '项目详情' },
        },
        {
          path: 'projects/:id/assets',
          name: 'ProjectAssets',
          component: () => import('@/views/PlaceholderPage.vue'),
          meta: { title: '项目资料' },
        },
        {
          path: 'projects/:id/receipts',
          name: 'ProjectReceipts',
          component: () => import('@/views/PlaceholderPage.vue'),
          meta: { title: '项目收款' },
        },
        {
          path: 'revenue',
          name: 'RevenuePage',
          component: () => import('@/views/PlaceholderPage.vue'),
          meta: { title: '营收分析' },
        },
        {
          path: 'service',
          name: 'ServicePage',
          component: () => import('@/views/PlaceholderPage.vue'),
          meta: { title: '售后维保' },
        },
        {
          path: 'service/tickets/:id',
          name: 'ServiceTicketDetail',
          component: () => import('@/views/PlaceholderPage.vue'),
          meta: { title: '售后记录详情' },
        },
        {
          path: 'service/terms/:id',
          name: 'ServiceTermDetail',
          component: () => import('@/views/PlaceholderPage.vue'),
          meta: { title: '维保台账详情' },
        },
        {
          path: 'service/servers/:id',
          name: 'ServiceServerDetail',
          component: () => import('@/views/PlaceholderPage.vue'),
          meta: { title: '服务器详情' },
        },
        {
          path: 'settings/brand',
          name: 'BrandSettings',
          component: () => import('@/views/PlaceholderPage.vue'),
          meta: { title: '品牌信息设置' },
        },
        {
          path: 'settings/accounts',
          name: 'AccountSettings',
          component: () => import('@/views/PlaceholderPage.vue'),
          meta: { title: '账号设置' },
        },
        {
          path: 'profile',
          name: 'ProfilePage',
          component: () => import('@/views/profile/ProfilePage.vue'),
          meta: { title: '个人信息' },
        },
        {
          path: '403',
          name: 'ForbiddenPage',
          component: () => import('@/views/PlaceholderPage.vue'),
          meta: { title: '页面访问受限' },
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFoundPage',
      component: () => import('@/views/PlaceholderPage.vue'),
      meta: { title: '页面不存在' },
    },
  ],
})

router.beforeEach((to) => {
  const userStore = useUserStore()

  if (!userStore.token && to.path !== '/login') {
    return '/login'
  }
})

export default router
