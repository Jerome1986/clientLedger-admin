<script lang="ts" setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import SidebarMenu from './components/SidebarMenu.vue'
import TopBar from './components/TopBar.vue'

// 与布局样式中的移动端断点保持一致
const MOBILE_BREAKPOINT = 760

// 控制桌面侧栏折叠与移动端抽屉显示
const isSidebarCollapsed = ref(false)
const isMobileSidebarOpen = ref(false)
const isMobileViewport = ref(false)

// 同步视口尺寸，供顶栏按钮和移动抽屉使用
const handleViewportChange = () => {
  isMobileViewport.value = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`).matches
  if (!isMobileViewport.value) isMobileSidebarOpen.value = false
}

onMounted(() => {
  handleViewportChange()
  window.addEventListener('resize', handleViewportChange)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleViewportChange)
})

// 根据当前视口切换侧栏交互状态
const handleSidebarToggle = () => {
  if (window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`).matches) {
    isMobileSidebarOpen.value = !isMobileSidebarOpen.value
    return
  }

  isSidebarCollapsed.value = !isSidebarCollapsed.value
}

// 点击遮罩关闭移动端侧栏
const handleCloseMobileSidebar = () => {
  isMobileSidebarOpen.value = false
}
</script>

<template>
  <div class="layoutContainer">
    <!-- 侧边栏 -->
    <aside
      class="sideMenu"
      :class="{ isCollapsed: isSidebarCollapsed, isMobileOpen: isMobileSidebarOpen }"
      aria-label="侧边导航"
    >
      <SidebarMenu :collapsed="isSidebarCollapsed && !isMobileSidebarOpen" />
    </aside>
    <button
      v-if="isMobileSidebarOpen"
      class="railShade"
      type="button"
      aria-label="关闭侧边导航"
      @click="handleCloseMobileSidebar"
    />
    <div class="contentColumn">
      <TopBar
        :sidebar-collapsed="isSidebarCollapsed"
        :mobile-sidebar-open="isMobileSidebarOpen"
        :mobile-viewport="isMobileViewport"
        @toggle-sidebar="handleSidebarToggle"
      />
      <main class="pageContent">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style scoped lang="scss">
/* 页面背景 */
.layoutContainer {
  display: flex;
  min-width: 0;
  height: 100vh;
  height: 100dvh;
  background-color: #f7f8fb;
  background-image:
    radial-gradient(ellipse at 7% 6%, #dce7fa 0%, transparent 48%),
    radial-gradient(ellipse at 98% 4%, #ede6f3 0%, transparent 44%);
}

/* 侧边栏 */
.sideMenu {
  position: relative;
  z-index: 1;
  flex: 0 0 $sidebar-wide;
  width: $sidebar-wide;
  height: 100%;
  min-height: 0;
  overflow-y: auto;
  border-right: 1px solid rgba(255, 255, 255, 0.85);
  background-color: $nav-glass-fallback;
  box-shadow: $shadow-sidebar;

  // 支持背景滤镜时使用半透明玻璃，其他浏览器保留实色回退
  @supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    background-color: $nav-glass;
    -webkit-backdrop-filter: $nav-filter;
    backdrop-filter: $nav-filter;
  }

  // 顶部微弱高光，保持侧栏表面通透
  &::before {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.24), transparent 36%);
    content: '';
  }
}

.sideMenu.isCollapsed {
  flex-basis: $sidebar-collapsed;
  width: $sidebar-collapsed;
}

.contentColumn {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.pageContent {
  flex: 1;
  min-width: 0;
  min-height: 0;
  padding: 26px 32px 36px;
  overflow: auto;
}

.railShade {
  display: none;
}

@media (max-width: $breakpoint-desktop) {
  .pageContent {
    padding: 20px 24px 28px;
  }

  .sideMenu {
    flex-basis: $sidebar-desktop;
    width: $sidebar-desktop;
  }
}

@media (max-width: $breakpoint-tablet) {
  .pageContent {
    padding: 16px;
  }

  .sideMenu {
    flex-basis: $sidebar-tablet;
    width: $sidebar-tablet;
  }
}

@media (max-width: $breakpoint-mobile) {
  .pageContent {
    padding: 20px 16px;
  }

  .sideMenu,
  .sideMenu.isCollapsed {
    position: fixed;
    inset: $header-mobile auto 0 0;
    z-index: 21;
    display: none;
    width: min(240px, 85vw);
    height: auto;
    padding: 16px 12px;
    border-right: 1px solid $border;
    background-color: $nav-glass-mobile;
    box-shadow: $shadow-sidebar;
  }

  .sideMenu.isMobileOpen {
    display: block;
  }

  .sideMenu.isCollapsed {
    flex-basis: auto;
  }

  .railShade {
    position: fixed;
    inset: $header-mobile 0 0;
    z-index: 20;
    display: block;
    width: 100%;
    border: 0;
    border-radius: 0;
    background: #20263a44;
  }
}
</style>
