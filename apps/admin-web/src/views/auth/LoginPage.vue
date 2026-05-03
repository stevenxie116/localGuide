<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { loginAdmin } from '@/api/auth';
import { getBackendErrorMessage } from '@/api/http';
import { useAuthStore } from '@/stores/auth';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const form = reactive({
  username: 'admin',
  password: 'admin123',
});

async function submit() {
  try {
    const result = await loginAdmin({
      username: form.username,
      password: form.password,
    });
    auth.setAuth(result.accessToken, result.role);
    const redirect =
      typeof route.query.redirect === 'string' && route.query.redirect.length > 0
        ? route.query.redirect
        : '/dashboard';
    await router.push(redirect);
  } catch (error) {
    ElMessage.error(getBackendErrorMessage(error, '登录失败'));
  }
}
</script>

<template>
  <div class="login-page">
    <!-- 装饰圆 -->
    <div class="deco deco-1"></div>
    <div class="deco deco-2"></div>

    <div class="login-card">
      <div class="login-header">
        <div class="login-logo">溟</div>
        <h1 class="login-title">溟鹏管理平台</h1>
        <p class="login-subtitle">登录以继续管理</p>
      </div>
      <el-form label-position="top" class="login-form" @submit.prevent="submit">
        <el-form-item label="用户名">
          <el-input v-model="form.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input
            v-model="form.password"
            type="password"
            show-password
            placeholder="请输入密码"
          />
        </el-form-item>
        <el-button type="primary" class="login-btn" @click="submit">登 录</el-button>
      </el-form>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  display: flex;
  min-height: 100vh;
  align-items: center;
  justify-content: center;
  background: #f4f6f9;
  position: relative;
  overflow: hidden;
}

/* 装饰圆 */
.deco {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
}

.deco-1 {
  width: 400px;
  height: 400px;
  top: -120px;
  right: -100px;
  background: radial-gradient(circle, rgba(15, 76, 129, 0.06) 0%, transparent 70%);
}

.deco-2 {
  width: 300px;
  height: 300px;
  bottom: -80px;
  left: -60px;
  background: radial-gradient(circle, rgba(232, 160, 32, 0.06) 0%, transparent 70%);
}

/* 卡片 */
.login-card {
  width: 400px;
  background: #fff;
  border: 1px solid var(--hp-border, #e8ecf2);
  border-radius: var(--hp-radius-lg, 12px);
  padding: 44px 36px 36px;
  position: relative;
  z-index: 1;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.04);
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.login-logo {
  width: 40px;
  height: 40px;
  background: #e8a020;
  color: #0a3560;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 18px;
  margin-bottom: 16px;
}

.login-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--hp-text-primary, #1e2533);
  margin: 0 0 6px;
}

.login-subtitle {
  font-size: 13px;
  color: var(--hp-text-tertiary, #8a96aa);
  margin: 0;
}

/* 表单 */
.login-form {
  margin-top: 8px;
}

.login-btn {
  width: 100%;
  height: 40px;
  font-size: 15px;
  font-weight: 600;
  border-radius: var(--hp-radius, 8px) !important;
  margin-top: 4px;
}
</style>
