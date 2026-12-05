import type { AdminRole, UserGender } from "./User"

// 登录表单类型
export interface AccountInfo {
  username: string
  password: string
}


// 返回的用户信息
export interface UserInfo {
  id: number
  username: string
  role: AdminRole
  status: boolean
  phone?: string
  gender: UserGender
  createdAt: string
  updatedAt: string
}

// 登录返回类型
export interface LoginResult {
  token: string
  userInfo: UserInfo
}