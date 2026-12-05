<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Component } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElIcon, ElMenu, ElMenuItem, ElMenuItemGroup } from 'element-plus'
import {
  Folder,
  Grid,
  Headset,
  List,
  Menu,
  Setting,
  Tickets,
  TrendCharts,
  User,
} from '@element-plus/icons-vue'
import { useUserStore } from '@/stores'
import { sidebarMenus } from '../config/menu'

interface Props {
  /** 桌面端是否隐藏菜单文字 */
  collapsed?: boolean
}

defineProps<Props>()

// 当前路由与登录信息
const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// 图标白名单，未知图标使用通用菜单图标
const menuIcons: Record<string, Component> = {
  Folder,
  Grid,
  Headset,
  List,
  Setting,
  Tickets,
  TrendCharts,
  User,
}

// 未接入业务路由时，用于预览菜单选中样式
const previewActive = ref('dashboard')

// 详情页沿用所属一级菜单的选中状态
const detailMenuCodes: Record<string, string> = {
  LeadDetail: 'leads',
  CustomerDetail: 'customers',
  ProjectDetail: 'projects',
  ProjectAssets: 'projects',
  ProjectReceipts: 'projects',
  ServiceTicketDetail: 'service',
  ServiceTermDetail: 'service',
  ServiceServerDetail: 'service',
}

// 登录类型中 ADMIN = 0；身份未恢复时不显示管理员专属入口
const isAdmin = computed(() => userStore.userInfo?.role === 0)

// 同级按 sort 排序，编号用于相同排序值的稳定排列
const visibleMenus = computed(() =>
  sidebarMenus
    .filter((item) => item.enabled === 1 && (item.admin_only === 0 || isAdmin.value))
    .slice()
    .sort((a, b) => a.sort - b.sort || a.id - b.id),
)

// 分组不作为跳转入口，隐藏没有可见子项的空分组
const menuSections = computed(() =>
  visibleMenus.value
    .filter((item) => item.parent_id === null)
    .map((item) => ({
      ...item,
      children: visibleMenus.value.filter(
        (child) => child.parent_id === item.id && child.type === 'page',
      ),
    }))
    .filter((item) => item.type === 'page' || item.children.length > 0),
)

// 已有业务路由时由路由决定高亮，未接入时保留预览状态
const activeMenu = computed(
  () =>
    visibleMenus.value.find((item) => item.type === 'page' && item.route_name === route.name)
      ?.code ?? detailMenuCodes[String(route.name)] ?? previewActive.value,
)

// 已注册页面按命名路由跳转，其余入口只切换样式
const handleSelect = async (code: string) => {
  const item = visibleMenus.value.find((menu) => menu.code === code && menu.type === 'page')
  console.log(item)
  if (!item) return
  if (item.route_name && router.hasRoute(item.route_name)) {
    await router.push({ name: item.route_name })
    return
  }
  previewActive.value = code
}
</script>

<template>
  <div class="sidebarContent" :class="{ isCollapsed: collapsed }">
    <div class="sidebarBrand">
      <div class="brandMark" aria-hidden="true"></div>
      <div class="brandCopy">
        <div class="brandName">序册</div>
        <div class="brandDescription">客户与项目交付</div>
      </div>
    </div>

    <nav class="sidebarNavigation" aria-label="主菜单">
      <el-menu class="sidebarMenu" :default-active="activeMenu" @select="handleSelect">
        <template v-for="section in menuSections" :key="section.id">
          <el-menu-item-group v-if="section.type === 'group'" :title="section.title">
            <el-menu-item
              v-for="item in section.children"
              :key="item.id"
              :index="item.code"
              :aria-label="item.title"
              :title="collapsed ? item.title : undefined"
            >
              <el-icon aria-hidden="true"
                ><component :is="menuIcons[item.icon ?? ''] ?? Menu"
              /></el-icon>
              <span>{{ item.title }}</span>
            </el-menu-item>
          </el-menu-item-group>
          <el-menu-item
            v-else
            :index="section.code"
            :class="{ accountEntry: section.code === 'account-settings' }"
            :aria-label="section.title"
            :title="collapsed ? section.title : undefined"
          >
            <el-icon aria-hidden="true"
              ><component :is="menuIcons[section.icon ?? ''] ?? Menu"
            /></el-icon>
            <span>{{ section.title }}</span>
          </el-menu-item>
        </template>
      </el-menu>
    </nav>
  </div>
</template>

<style scoped lang="scss">
.sidebarContent {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  color: $menu-text;
}

.sidebarContent.isCollapsed {
  .sidebarBrand {
    justify-content: center;
    margin-right: 0;
    margin-left: 0;
  }

  .brandCopy {
    display: none;
  }

  .sidebarNavigation {
    padding-right: 4px;
    padding-left: 4px;
  }

  .sidebarMenu {
    :deep(.el-menu-item-group__title),
    :deep(.el-menu-item span) {
      display: none;
    }

    :deep(.el-menu-item) {
      justify-content: center;
      padding-right: 0;
      padding-left: 0;
    }
  }
}

.sidebarBrand {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 10px;
  min-height: $header-wide;
  margin: 0 16px;
  padding: 12px 0;
  border-bottom: 1px solid $border;
}

.brandMark {
  flex: 0 0 32px;
  height: 32px;
  border-radius: 8px;
  background-color: $brand-mark-bg;
}

.brandCopy {
  min-width: 0;
}

.brandName {
  color: $text-title;
  font-size: 17px;
  font-weight: 600;
  line-height: 24px;
}

.brandDescription {
  color: $text-muted;
  font-size: 11px;
  line-height: 16px;
  white-space: nowrap;
}

.sidebarNavigation {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 16px 12px;
  scrollbar-width: thin;
}

.sidebarMenu {
  --el-menu-bg-color: transparent;
  --el-menu-text-color: #{$menu-text};
  --el-menu-active-color: #{$menu-active-text};
  --el-menu-hover-bg-color: #{$menu-hover-bg};
  --el-menu-item-height: #{$menu-height};
  --el-menu-item-font-size: #{$font-size-body};
  --el-menu-base-level-padding: 12px;
  border-right: 0;

  :deep(.el-menu-item) {
    position: relative;
    gap: 10px;
    height: $menu-height;
    margin-bottom: 4px;
    border-radius: $radius-menu;
    line-height: $menu-height;
    transition:
      background-color 0.16s ease,
      color 0.16s ease;

    .el-icon {
      flex: 0 0 18px;
      width: 18px;
      margin-right: 0;
      font-size: 18px;
    }

    &:hover {
      color: $menu-hover-text;
    }

    &:focus-visible {
      outline: 2px solid $menu-active-indicator;
      outline-offset: -2px;
    }

    &.is-active {
      color: $menu-active-text;
      background-color: $menu-active-bg;
      font-weight: 500;

      &::before {
        position: absolute;
        top: 12px;
        bottom: 12px;
        left: 0;
        width: 3px;
        border-radius: 0 3px 3px 0;
        background-color: $menu-active-indicator;
        content: '';
      }
    }
  }

  :deep(.el-menu-item-group__title) {
    padding: 20px 12px 8px;
    color: $text-muted;
    font-size: 12px;
    line-height: 20px;
  }

  :deep(.accountEntry) {
    margin-top: 24px;

    &::after {
      position: absolute;
      top: -12px;
      right: 0;
      left: 0;
      height: 1px;
      background-color: $border;
      content: '';
    }
  }
}

@media (max-width: $breakpoint-desktop) {
  .sidebarBrand {
    min-height: $header-desktop;
    margin: 0 12px;
    padding: 8px 0;
  }
}

@media (max-width: $breakpoint-tablet) {
  .sidebarBrand {
    gap: 8px;
  }

  .sidebarNavigation {
    padding-right: 8px;
    padding-left: 8px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sidebarMenu :deep(.el-menu-item) {
    transition: none;
  }
}
</style>
