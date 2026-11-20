import type { LoginResult } from "@/types/Login"
import { request } from "@/utils/request"

/**
 * PC端登录
 * @param username 
 * @param password 
 */
export const loginPcService = (username: string, password: string) => {
  return request<LoginResult>({
    method: 'POST',
    url: '/admin/loginPc',
    data: { username, password }
  })
}