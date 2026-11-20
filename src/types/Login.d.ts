// 登录表单类型
export interface AccountInfo {
  username: string
  password: string
}

// 性别
enum UserGender {
  UNKNOWN,
  MALE,
  FEMALE
}

// 角色
enum Role {
  ADMIN,
  USER
}

// 返回的用户信息
export interface UserInfo {
  id: number
  username: string
  role: Role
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