/** 后端菜单记录，保留接口字段名称 */
export interface MenuRecord {
  /** 菜单编号 */
  id: number
  /** 父级编号，顶级菜单为 null */
  parent_id: number | null
  /** 唯一菜单编码 */
  code: string
  /** 页面入口或分组标题 */
  type: 'page' | 'group'
  /** 显示名称 */
  title: string
  /** Vue Router 命名路由，分组为 null */
  route_name: string | null
  /** Element Plus 图标名称，分组可为空 */
  icon: string | null
  /** 同级排序值，升序排列 */
  sort: number
  /** 是否启用，1 为启用 */
  enabled: 0 | 1
  /** 是否仅管理员可见，1 为仅管理员 */
  admin_only: 0 | 1
}
