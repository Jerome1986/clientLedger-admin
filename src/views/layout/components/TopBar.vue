<script setup lang="ts">
import { computed } from 'vue'
import { Menu } from '@element-plus/icons-vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores'
import { sidebarMenus } from '../config/menu'

interface Props {
  /** 桌面端侧栏是否已折叠 */
  sidebarCollapsed: boolean
  /** 移动端侧栏抽屉是否已展开 */
  mobileSidebarOpen: boolean
  /** 当前视口是否使用移动端抽屉交互 */
  mobileViewport: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  /** 请求切换侧栏状态 */
  toggleSidebar: []
}>()

// 当前路由与登录用户信息
const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// 根据当前路由生成面包屑标题
const currentPageTitle = computed(() => {
  const menu = sidebarMenus.find((item) => item.route_name === route.name)
  if (menu) return menu.title
  if (typeof route.meta.title === 'string') return route.meta.title
  if (route.path === '/') return '工作台'
  return route.name?.toString() ?? '管理后台'
})

// 获取登录用户的显示名称
const userName = computed(() => userStore.userInfo?.username || '管理员')

// 生成头像中的用户名称首字
const avatarInitial = computed(() => userName.value.slice(0, 1).toUpperCase())

// 根据本地时间生成简短问候
const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 11) return '早上好'
  if (hour < 18) return '下午好'
  return '晚上好'
})

// 为侧栏按钮提供符合当前交互状态的辅助名称
const sidebarToggleLabel = computed(() => {
  if (props.mobileViewport) return props.mobileSidebarOpen ? '关闭侧边导航' : '展开侧边导航'
  return props.sidebarCollapsed ? '展开侧边导航' : '折叠侧边导航'
})

// 反映当前视口下侧栏的展开状态
const isSidebarExpanded = computed(() =>
  props.mobileViewport ? props.mobileSidebarOpen : !props.sidebarCollapsed,
)

// 从顶栏进入个人信息页
const handleOpenProfile = () => router.push({ name: 'ProfilePage' })
</script>

<template>
  <header
    class="topBar"
    :class="{ isSidebarOpen: mobileSidebarOpen }"
    aria-label="顶部栏"
  >
    <div class="headerStart">
      <button
        class="railToggle"
        type="button"
        :aria-label="sidebarToggleLabel"
        :aria-expanded="isSidebarExpanded"
        :title="sidebarToggleLabel"
        @click="emit('toggleSidebar')"
      >
        <el-icon aria-hidden="true"><Menu /></el-icon>
      </button>
      <el-breadcrumb class="breadcrumb" separator="/" aria-label="当前位置">
        <el-breadcrumb-item class="workspacePrefix">个人运营空间</el-breadcrumb-item>
        <el-breadcrumb-item :aria-current="'page'">{{ currentPageTitle }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <div class="topTools">
      <button
        class="profileEntry"
        type="button"
        :aria-label="`个人信息，当前登录用户：${userName}`"
        title="个人信息"
        @click="handleOpenProfile"
      >
        <span class="portrait" aria-hidden="true">{{ avatarInitial }}</span>
        <span class="identity">
          <small>{{ greeting }}</small>
          <strong :title="userName">{{ userName }}</strong>
        </span>
      </button>
    </div>
  </header>
</template>

<style scoped lang="scss">
.topBar {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  flex: 0 0 $header-wide;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-width: 0;
  height: $header-wide;
  padding: 0 32px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.76);
  background-color: $nav-glass-fallback;
  box-shadow: $shadow-header;

  // 玻璃背景叠加轻微噪点，滤镜不可用时保留浅色底
  @supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    background-color: $nav-glass;
    background-image:
      url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='144' height='144'%3E%3Cfilter id='grain' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.82' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Cpath fill='%23888' opacity='.13' filter='url(%23grain)' d='M0 0h144v144H0z'/%3E%3C/svg%3E"),
      linear-gradient(125deg, rgba(255, 255, 255, 0.29), rgba(236, 235, 255, 0.07));
    -webkit-backdrop-filter: $nav-filter;
    backdrop-filter: $nav-filter;
  }
}

.topBar.isSidebarOpen {
  z-index: 22;
}

.headerStart,
.topTools {
  display: flex;
  align-items: center;
  min-width: 0;
}

.headerStart {
  flex: 1;
  gap: 12px;
}

.railToggle {
  display: grid;
  flex: 0 0 36px;
  place-items: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 1px solid $border;
  border-radius: 6px;
  color: $text-title;
  background-color: $surface;
  cursor: pointer;

  &:hover {
    background-color: $canvas-base;
  }

  &:focus-visible {
    outline: 2px solid $menu-active-indicator;
    outline-offset: 2px;
  }
}

.breadcrumb {
  min-width: 0;
  overflow: hidden;
  color: $text-muted;
  text-overflow: ellipsis;
  white-space: nowrap;

  :deep(.el-breadcrumb__inner) {
    color: inherit;
    font-weight: 400;
  }

  :deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) {
    color: $text-title;
    font-weight: 500;
  }
}

.topTools {
  flex-shrink: 0;
  gap: 14px;
}

.profileEntry {
  display: flex;
  align-items: center;
  gap: 9px;
  max-width: min(34vw, 280px);
  padding: 3px 6px;
  border: 0;
  border-radius: 8px;
  color: inherit;
  background: transparent;
  font: inherit;
  text-align: left;
  cursor: pointer;

  &:hover {
    background: rgba(255, 255, 255, 0.48);
  }

  &:focus-visible {
    outline: 2px solid $menu-active-indicator;
    outline-offset: 2px;
  }
}

.portrait {
  display: grid;
  flex: 0 0 34px;
  place-items: center;
  width: 34px;
  height: 34px;
  overflow: hidden;
  border-radius: 50%;
  color: $menu-active-text;
  background-color: #e7eafa;
  font-weight: 650;
}

.identity {
  display: grid;
  min-width: 0;
  line-height: 1.25;

  small {
    color: $text-muted;
    font-size: 11px;
  }

  strong {
    overflow: hidden;
    color: $text-title;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

@media (max-width: $breakpoint-desktop) {
  .topBar {
    flex-basis: $header-desktop;
    height: $header-desktop;
    padding: 0 24px;
  }
}

@media (max-width: $breakpoint-tablet) {
  .topBar {
    padding: 0 16px;
  }
}

@media (max-width: $breakpoint-mobile) {
  .topBar {
    flex-basis: $header-mobile;
    height: $header-mobile;
    padding: 0 16px;
  }

  .topTools {
    gap: 8px;
  }
}

@media (max-width: 650px) {
  .topBar {
    padding: 0 8px;
  }

  .workspacePrefix {
    display: none;
  }

  .breadcrumb :deep(.workspacePrefix .el-breadcrumb__separator) {
    display: none;
  }

  .profileEntry {
    max-width: 42vw;
  }

  .identity strong {
    max-width: 7em;
  }
}
</style>
