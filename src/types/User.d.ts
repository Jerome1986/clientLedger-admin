// 管理员信息
export interface AdminInfo {
  id: number
  username: string
  role: AdminRole
  /** 登录账号绑定的手机号 */
  phone?: string
  /** 头像图片地址 */
  avatar?: string
  /** 性别资料，可兼容服务端数字枚举与页面文本值 */
  gender?: string | number
}
