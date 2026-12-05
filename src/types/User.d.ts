import type { UserGender } from "./Login"

// 管理员信息
export interface AdminInfo {
  id: number
  /** 用户名 */
  username: string
  /** 角色 */
  role: AdminRole
  /** 登录账号绑定的手机号 */
  phone?: string
  /** 头像图片地址 */
  avatar?: string
  /** 性别资料，可兼容服务端数字枚举与页面文本值 */
  gender: UserGender
}
