import type { UserGender } from "./User"

export interface ProfileRuleForm {
  avatar: string
  username: string
  phone: string
  gender: UserGender
}