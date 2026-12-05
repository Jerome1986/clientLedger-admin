<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { ArrowLeft, Camera, SwitchButton } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores'
import { UserGender } from '@/types/User'
import type { ProfileRuleForm } from '@/types/Profile'

// 页面导航与当前登录账号
const router = useRouter()
const userStore = useUserStore()
const uploadHeaders = computed(() =>
  userStore.token ? { Authorization: `Bearer ${userStore.token}` } : {},
)

const ruleFormRef = ref<FormInstance>()

const rules = ref<FormRules<ProfileRuleForm>>({
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  phone: [
    {
      validator: (_rule, value: string, callback) => {
        const phone = value.trim()
        if (!phone || /^1[3-9]\d{9}$/.test(phone)) {
          callback()
          return
        }
        callback(new Error('请输入有效的中国大陆手机号'))
      },
      trigger: 'blur',
    },
  ],
})

// 初始化个人资料表单
const profileForm = ref<ProfileRuleForm>({
  avatar: userStore.userInfo?.avatar ?? '',
  username: userStore.userInfo?.username ?? '',
  phone: userStore.userInfo?.phone ?? '',
  gender: userStore.userInfo?.gender ?? UserGender.UNKNOWN,
})

// 根据用户名显示头像占位字
const avatarInitial = computed(() => profileForm.value.username.trim().slice(0, 1) || '管')

// 上传前校验头像图片格式与大小
const beforeAvatarUpload = (file: File) => {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    ElMessage.warning('请选择 JPG、PNG 或 WebP 格式的图片')
    return false
  }
  if (file.size > 2 * 1024 * 1024) {
    ElMessage.warning('头像图片不能超过 2 MB')
    return false
  }
  return true
}

// 上传完成后更新当前头像
const handleAvatarSuccess = (response: any) => {
  const avatarUrl = response.data
  if (!avatarUrl) {
    ElMessage.error('上传成功，但服务器未返回头像地址')
    return
  }

  profileForm.value.avatar = avatarUrl
  ElMessage.success('头像上传成功')
}

// 提示头像上传失败并允许用户重试
const handleAvatarError = () => ElMessage.error('头像上传失败，请重试')

// 返回上一个页面，没有历史记录时回到工作台
const handleBack = () => {
  if (window.history.state?.back) {
    router.back()
    return
  }
  router.push({ name: 'DashboardPage' })
}

// 保存本地登录态中的个人资料
const handleSave = async () => {
  const valid = await ruleFormRef.value?.validate().catch(() => false)
  if (!valid) {
    return
  }
  // TODO 个人信息接口对接
  console.log(profileForm.value)

  // 更新本地
  if (userStore.userInfo) {
    userStore.userInfo = {
      ...userStore.userInfo,
      username: profileForm.value.username.trim(),
      phone: profileForm.value.phone.trim(),
      gender: profileForm.value.gender,
      avatar: profileForm.value.avatar,
    }
  }

  ElMessage.success('个人信息已保存')
}

// 清理登录状态并返回登录页
const handleLogout = async () => {
  userStore.clearToken()
  userStore.userInfo = undefined
  await router.replace('/login')
}
</script>

<template>
  <section class="profilePage" aria-labelledby="profileTitle">
    <div class="pageHeading">
      <button class="backButton" type="button" @click="handleBack">
        <el-icon aria-hidden="true"><ArrowLeft /></el-icon>
        <span>返回上一页</span>
      </button>
      <div class="headingText">
        <h1 id="profileTitle">个人信息</h1>
        <p class="headingDescription">管理你的账号资料与联系方式</p>
      </div>
    </div>

    <section class="profileCard" aria-label="个人资料表单">
      <div class="cardHeading">
        <div>
          <h2>基础信息</h2>
          <p>更新后将用于工作台内的账号显示</p>
        </div>
      </div>

      <el-form
        class="profileForm"
        :model="profileForm"
        label-position="top"
        @submit.prevent="handleSave"
        ref="ruleFormRef"
        :rules="rules"
      >
        <el-form-item class="avatarFormItem">
          <div class="avatarSection">
            <el-upload
              class="avatarUpload"
              action="http://localhost:3000/api/file/upload"
              name="file"
              accept="image/jpeg,image/png,image/webp"
              :show-file-list="false"
              :headers="uploadHeaders"
              :before-upload="beforeAvatarUpload"
              :on-success="handleAvatarSuccess"
              :on-error="handleAvatarError"
            >
              <button class="avatar" type="button" aria-label="上传头像">
                <img v-if="profileForm.avatar" :src="profileForm.avatar" alt="头像预览" />
                <span v-else aria-hidden="true">{{ avatarInitial }}</span>
                <span class="avatarCamera" aria-hidden="true">
                  <el-icon><Camera /></el-icon>
                </span>
              </button>
            </el-upload>
            <div class="avatarDescription">
              <strong>头像</strong>
              <span>支持 JPG、PNG 或 WebP，最大 2 MB</span>
            </div>
          </div>
        </el-form-item>
        <el-form-item label="用户名" prop="username" required>
          <el-input v-model="profileForm.username" maxlength="32" autocomplete="username" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="profileForm.phone" maxlength="11" autocomplete="tel" />
        </el-form-item>
        <el-form-item label="性别">
          <el-select v-model="profileForm.gender" placeholder="请选择性别">
            <el-option label="未知" value="UNKNOWN" />
            <el-option label="男" value="MALE" />
            <el-option label="女" value="FEMALE" />
          </el-select>
        </el-form-item>

        <div class="formActions">
          <el-button type="primary" native-type="submit">保存信息</el-button>
        </div>
      </el-form>
    </section>

    <section class="logoutCard" aria-label="退出登录">
      <div>
        <h2>退出当前账号</h2>
        <p>退出后需要重新登录才能访问工作台</p>
      </div>
      <el-button class="logoutButton" plain @click="handleLogout">
        <el-icon aria-hidden="true"><SwitchButton /></el-icon>
        <span>退出登录</span>
      </el-button>
    </section>
  </section>
</template>

<style scoped lang="scss">
.profilePage {
  width: min(100%, 880px);
  margin: 0 auto;
  color: $text-title;
}

.pageHeading {
  margin-bottom: 20px;
}

.backButton {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 28px;
  padding: 0;
  border: 0;
  color: $text-muted;
  background: transparent;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
  transition: color 140ms ease;

  &:hover {
    color: $primary;
  }

  &:focus-visible {
    outline: 2px solid $menu-active-indicator;
    outline-offset: 2px;
  }
}

.headingText {
  margin-top: 8px;

  h1 {
    font-size: 26px;
    font-weight: 600;
    line-height: 1.3;
  }
}

.headingDescription,
.cardHeading p,
.avatarDescription span,
.logoutCard p {
  margin-top: 6px;
  color: $text-muted;
  font-size: 13px;
  line-height: 1.5;
}

.profileCard,
.logoutCard {
  border: 1px solid $border;
  border-radius: $radius-card;
  background: $surface-card;
  box-shadow: $shadow-card;
}

.profileCard {
  padding: 24px 28px 28px;
}

.cardHeading {
  padding-bottom: 20px;
  border-bottom: 1px solid $border;

  h2,
  .logoutCard h2 {
    font-size: 16px;
    font-weight: 600;
  }
}

.avatarSection {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  padding: 8px 0 20px;
  border-bottom: 1px solid $border;
}

.avatar {
  position: relative;
  display: grid;
  flex: 0 0 64px;
  place-items: center;
  width: 64px;
  height: 64px;
  border: 1px solid #d7e0ee;
  border-radius: 50%;
  color: $menu-active-text;
  background: #e7edf6;
  font-size: 24px;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 140ms ease;

  &:hover {
    border-color: $menu-active-indicator;
  }

  &:focus-visible {
    outline: 2px solid $menu-active-indicator;
    outline-offset: 3px;
  }

  img {
    width: 100%;
    height: 100%;
    border-radius: inherit;
    object-fit: cover;
  }
}

.avatarUpload {
  flex: 0 0 64px;
  width: 64px;
  height: 64px;
}

.avatarCamera {
  position: absolute;
  right: -2px;
  bottom: -2px;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border: 2px solid $surface;
  border-radius: 50%;
  color: $on-primary;
  background: $primary;
  font-size: 12px;
}

.avatarDescription {
  display: grid;
  gap: 3px;

  strong {
    font-size: 14px;
    font-weight: 500;
  }

  span {
    margin-top: 0;
  }
}

.profileForm {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 24px;
  padding-top: 22px;

  :deep(.el-form-item) {
    margin-bottom: 20px;
  }

  :deep(.el-form-item__label) {
    padding-bottom: 7px;
    color: $text-body;
    font-size: 13px;
    line-height: 1.4;
  }

  :deep(.el-input),
  :deep(.el-select) {
    width: 100%;
  }

  :deep(.el-input__wrapper),
  :deep(.el-select__wrapper) {
    min-height: 38px;
    border-radius: $radius-control;
    box-shadow: 0 0 0 1px $border-control inset;
  }

  :deep(.el-input__wrapper.is-focus),
  :deep(.el-select__wrapper.is-focused) {
    box-shadow: 0 0 0 2px $menu-active-indicator inset;
  }
}

.avatarFormItem {
  grid-column: 1 / -1;
  margin-bottom: 16px;

  :deep(.el-form-item__content) {
    display: block;
    width: 100%;
  }
}

.formActions {
  grid-column: 1 / -1;
  padding-top: 2px;

  :deep(.el-button) {
    min-width: 112px;
    height: 38px;
    border-radius: $radius-control;
  }
}

.logoutCard {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-top: 20px;
  padding: 20px 24px;

  h2 {
    font-size: 14px;
    font-weight: 500;
  }

  p {
    margin-top: 4px;
  }
}

.logoutButton {
  flex: 0 0 auto;
  height: 36px;
  border-color: $border-control;
  border-radius: $radius-control;
  color: $text-body;
}

@media (max-width: 600px) {
  .headingText h1 {
    font-size: 23px;
  }

  .profileCard {
    padding: 20px 16px 22px;
  }

  .profileForm {
    grid-template-columns: 1fr;
    column-gap: 0;
  }

  .avatarFormItem {
    grid-column: auto;
  }

  .formActions {
    grid-column: auto;
  }

  .logoutCard {
    align-items: flex-start;
    flex-direction: column;
    padding: 18px 16px;
  }
}
</style>
