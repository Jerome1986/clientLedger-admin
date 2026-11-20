<script setup lang="ts">
import { loginPcService } from '@/api/login'
import { useUserStore } from '@/stores'
import type { AccountInfo } from '@/types/Login'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'

const userStore = useUserStore()
const router = useRouter()

// 表单内容
const accountForm = reactive<AccountInfo>({
  username: '',
  password: '',
})

// 表单规则
const ruleFormRef = ref<FormInstance>()
const rules = reactive<FormRules<AccountInfo>>({
  username: [{ required: true, message: '请填写账号', trigger: 'blur' }],
  password: [{ required: true, message: '请填写密码', trigger: 'blur' }],
})

// 提交登录
const onSubmit = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  await formEl.validate(async (valid, fields) => {
    if (valid) {
      // 登录接口
      const result = await loginPcService(accountForm.username, accountForm.password)
      const token = result.data.token
      ElMessage.success(result.message)

      // 存入store
      userStore.setToken(token)
      userStore.userInfo = result.data.userInfo
      setTimeout(() => {
        router.push('/')
      }, 800)
    } else {
      console.log('error submit!', fields)
    }
  })
}
</script>

<template>
  <div class="loginPage">
    <!-- 登录 -->
    <div class="loginCard">
      <!-- 品牌区 -->
      <div class="brand">
        <div class="logo"></div>
        <div class="content">
          <div class="name">序册</div>
          <div class="dec">客户与项目交付</div>
        </div>
      </div>
      <!-- 标题 -->
      <div class="title">登录工作台</div>
      <!-- 登录表单 -->
      <el-form
        :model="accountForm"
        ref="ruleFormRef"
        :rules="rules"
        @submit.prevent="onSubmit(ruleFormRef)"
      >
        <el-form-item label="账号" label-position="top" prop="username">
          <el-input v-model="accountForm.username" autocomplete="username" />
        </el-form-item>
        <el-form-item label="密码" label-position="top" prop="password">
          <el-input v-model="accountForm.password" type="password" autocomplete="password" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="large" native-type="submit">登录</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<style lang="scss" scoped>
/* 页面 */
.loginPage {
  display: grid;
  place-items: center;
  min-height: 100vh;
  min-height: 100dvh;
  padding: 24px 16px;
  background: $canvas-background;
  font-size: $font-size-body;
  line-height: 1.6;
  color: $text-body;
}

/* 登录卡片 */
.loginCard {
  padding: clamp(24px, 5vw, 38px);
  width: min(100%, $login-max-width);
  min-width: 0;
  background-color: $surface-login;
  border: 1px solid $border;
  border-radius: $radius-card;
  box-shadow: $shadow-card;
}

/* 品牌内容区域 */
.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 20px;
  border-bottom: 1px solid $border;

  .logo {
    flex-shrink: 0;
    width: 44px;
    height: 44px;
    border-radius: $radius-card;
    background-color: $brand-mark-bg;
  }

  .content {
    min-width: 0;
    overflow-wrap: anywhere;

    .name {
      font-weight: bold;
    }

    .dec {
      font-size: 12px;
    }
  }
}

/* 页面标题 */
.title {
  padding: 24px 0 18px;
  font-size: 26px;
  line-height: 1.3;
  font-weight: bold;
}

.loginCard {
  :deep(.el-form-item) {
    margin-bottom: 16px;
  }

  :deep(.el-form-item:last-child) {
    margin-bottom: 0;
  }

  :deep(.el-form-item__label) {
    margin-bottom: 5px;
    line-height: 1.6;
    color: $text-body;
  }

  :deep(.el-input) {
    width: 100%;
    --el-input-height: #{$control-height};
    --el-input-border-color: #{$border-control};
    --el-input-border-radius: #{$radius-control};
    --el-input-bg-color: #{$surface};
    --el-input-text-color: #{$text-body};
    --el-input-focus-border-color: #{$brand-mark-bg};
  }

  // 保留组件的边框阴影机制，使校验失败时仍显示错误边框。
  :deep(.el-input__wrapper) {
    height: $control-height;
    padding: 5px 10px;
  }

  :deep(.el-input__inner) {
    height: 22px;
    line-height: 22px;
  }

  :deep(.el-input__wrapper.is-focus) {
    box-shadow: 0 0 0 2px var(--el-input-focus-border-color) inset;
  }
}

.el-button {
  --el-button-bg-color: #{$primary};
  --el-button-border-color: #{$primary};
  --el-button-text-color: #{$on-primary};
  --el-button-hover-bg-color: #{$primary-hover};
  --el-button-hover-border-color: #{$primary-hover};
  --el-button-hover-text-color: #{$on-primary};
  --el-button-active-bg-color: #{$primary-pressed};
  --el-button-active-border-color: #{$primary-pressed};
  --el-button-active-text-color: #{$on-primary};
  margin-top: 4px;
  width: 100%;
  height: $login-button-height;
  border-radius: $radius-control;
  font-size: $font-size-body;
}
</style>
