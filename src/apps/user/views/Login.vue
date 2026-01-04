<template>
  <div class="login-container">
    <div class="login-background">
      <div class="background-shapes">
        <div class="shape shape-1"></div>
        <div class="shape shape-2"></div>
        <div class="shape shape-3"></div>
        <div class="shape shape-4"></div>
      </div>
      <div class="particles">
        <div class="particle" v-for="n in 20" :key="n" :style="getParticleStyle(n)"></div>
      </div>
    </div>
    <div class="login-box">
      <div class="login-header">
        <div class="logo-wrapper">
          <div class="logo-icon">
            <el-icon :size="32"><Shop /></el-icon>
          </div>
        </div>
        <h2 class="title">欢迎回来</h2>
        <p class="subtitle">登录您的账户以继续购物之旅</p>
      </div>
      <el-form ref="formRef" :model="loginForm" :rules="rules" @keyup.enter="onLogin" class="login-form">
        <el-form-item prop="username">
          <el-input 
            v-model="loginForm.username" 
            placeholder="请输入用户名或手机号" 
            prefix-icon="User" 
            size="large"
            class="custom-input"
            clearable
            :disabled="state.loading"
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input 
            v-model="loginForm.password" 
            type="password" 
            placeholder="请输入密码" 
            prefix-icon="Lock" 
            show-password 
            size="large"
            class="custom-input"
            clearable
            :disabled="state.loading"
            @keyup.enter="onLogin"
          />
        </el-form-item>
        <el-form-item prop="captcha">
          <div class="captcha-row">
            <el-input 
              v-model="loginForm.captcha" 
              placeholder="请输入验证码" 
              prefix-icon="Key" 
              size="large"
              class="custom-input captcha-input"
              clearable
              :disabled="state.loading"
              maxlength="4"
            />
            <div class="captcha-wrapper" @click="onRefreshCode" :class="{ 'loading': state.captchaLoading }">
              <div class="captcha-loading" v-if="state.captchaLoading">
                <el-icon class="is-loading"><Loading /></el-icon>
              </div>
              <img v-else-if="state.captchaUrl" :src="state.captchaUrl" class="captcha-img" alt="验证码" @error="onCaptchaError" />
              <div v-else class="captcha-placeholder">
                <el-icon><Refresh /></el-icon>
                <span>点击加载</span>
              </div>
              <div class="captcha-hint">{{ state.captchaUrl ? '点击刷新' : '点击加载验证码' }}</div>
            </div>
          </div>
        </el-form-item>
        <el-form-item>
          <el-button 
            type="primary" 
            :loading="state.loading" 
            class="w-100 login-button" 
            size="large"
            @click="onLogin"
            :disabled="state.loading"
          >
            <span v-if="!state.loading">立即登录</span>
            <span v-else>登录中...</span>
          </el-button>
        </el-form-item>
        <div class="links">
          <router-link to="/user/register" class="link-text">
            <span>还没有账号？</span>
            <span class="link-highlight">立即注册</span>
          </router-link>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import { useRouter } from "vue-router";
import { Shop, Loading, Refresh } from "@element-plus/icons-vue";
import { CacheToken } from "@/constants/cacheKey";
import { setCache, getToken } from '@/shared/utils/cache'
import { useHttp } from '@/shared/composables/useHttp'
import { BusinessCode } from '@/constants/response'
import { validateTokenThenRedirect } from '@/shared/utils/utils'
import { IHttpResponse } from "@/types/interface";

const http = useHttp();
const router = useRouter();
const formRef = ref();
const state = reactive({ 
  captchaUrl: "", 
  loading: false,
  captchaLoading: false 
});
const loginForm = reactive({ username: "", password: "", captcha: "", uuid: "" });

const rules = {
  username: [{ required: true, message: "请输入用户名", trigger: "blur" }],
  password: [{ required: true, message: "请输入密码", trigger: "blur" }],
  captcha: [{ required: true, message: "请输入验证码", trigger: "blur" }]
};

const getCaptchaUrl = () => {
  if (state.captchaLoading) return;
  state.captchaLoading = true;
  http.request({
    url: http.adornUrl("/api/authentication/authenticate/captchaImage"),
    method: "get",
  }).then((res: IHttpResponse) => {
    if (res.code === BusinessCode.SUCCESS) {
      return res.data;
    }
    throw new Error(res.msg || "获取验证码失败");
  }).then((data: any) => {
    if (data && data.uuid && data.img) {
      loginForm.uuid = data.uuid;
      state.captchaUrl = `data:image/png;base64,${data.img}`;
    } else {
      throw new Error("验证码数据格式错误");
    }
    state.captchaLoading = false;
  }).catch((err: Error) => {
    console.error("获取验证码失败:", err);
    ElMessage.error(err.message || "获取验证码失败，请刷新重试");
    state.captchaUrl = "";
    state.captchaLoading = false;
  });
};

const onRefreshCode = () => {
  if (state.captchaLoading) return;
  // 清空之前的验证码输入
  loginForm.captcha = "";
  getCaptchaUrl();
};

const onCaptchaError = () => {
  // 验证码图片加载失败时，自动重新获取
  console.warn("验证码图片加载失败，尝试重新获取");
  state.captchaUrl = "";
  setTimeout(() => {
    getCaptchaUrl();
  }, 500);
};

const getParticleStyle = (index: number) => {
  const delay = index * 0.1;
  const duration = 15 + (index % 5) * 5;
  const size = 2 + (index % 3);
  return {
    left: `${(index * 5) % 100}%`,
    top: `${(index * 7) % 100}%`,
    width: `${size}px`,
    height: `${size}px`,
    animationDelay: `${delay}s`,
    animationDuration: `${duration}s`
  };
};

const onLogin = () => {
  formRef.value.validate((valid: boolean) => {
    if (valid) {
      state.loading = true;
      http.request({
        url: http.adornUrl("/api/authentication/authenticate/login"),
        method: "post",
        data: loginForm
      }).then((res: IHttpResponse) => {
        state.loading = false;
        if (res.code === BusinessCode.SUCCESS) {
          return res.data;
        }
        onRefreshCode();
        throw new Error("登录失败");
      }).then((data: any) => {
        setCache(CacheToken, data.token, false);
        ElMessage.success("登录成功");
        // 登录成功后，跳转到首页
        router.push("/home");
      }).catch((err: Error) => {
        ElMessage.error(err.message || "登录失败");
        state.loading = false;
        onRefreshCode();
      });
    }
  });
};

onMounted(() => {
  // 如果已经登录，直接跳转到首页（避免重复登录）
  // 这个检查只影响登录页面，不影响其他页面的访问
  const token = getToken();
  if (token) {
    validateTokenThenRedirect("/home");
  }
  // 自动加载验证码
  setTimeout(() => {
    getCaptchaUrl();
  }, 100);
});
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #ff6b9d 0%, #ff8fab 50%, #ffa8c5 100%);
  background-size: 200% 200%;
  animation: gradientShift 15s ease infinite;
  padding: 20px;
}

@keyframes gradientShift {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

.login-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  overflow: hidden;
}

.background-shapes {
  position: relative;
  width: 100%;
  height: 100%;
}

.shape {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  animation: float 20s infinite ease-in-out;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.shape-1 {
  width: 350px;
  height: 350px;
  top: -100px;
  left: -100px;
  animation-delay: 0s;
}

.shape-2 {
  width: 250px;
  height: 250px;
  bottom: -50px;
  right: -50px;
  animation-delay: 5s;
}

.shape-3 {
  width: 180px;
  height: 180px;
  top: 50%;
  right: 10%;
  animation-delay: 10s;
}

.shape-4 {
  width: 120px;
  height: 120px;
  top: 20%;
  left: 15%;
  animation-delay: 15s;
}

@keyframes float {
  0%, 100% {
    transform: translate(0, 0) rotate(0deg) scale(1);
  }
  33% {
    transform: translate(30px, -30px) rotate(120deg) scale(1.1);
  }
  66% {
    transform: translate(-20px, 20px) rotate(240deg) scale(0.9);
  }
}

.particles {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  overflow: hidden;
}

.particle {
  position: absolute;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 50%;
  animation: particleFloat 20s infinite ease-in-out;
  pointer-events: none;
}

@keyframes particleFloat {
  0% {
    transform: translateY(100vh) translateX(0) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    transform: translateY(-100px) translateX(100px) rotate(360deg);
    opacity: 0;
  }
}

.login-box {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 450px;
  background: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(20px);
  border-radius: 24px;
  padding: 48px 40px;
  box-shadow: 0 25px 80px rgba(0, 0, 0, 0.25), 
              0 0 0 1px rgba(255, 255, 255, 0.3) inset;
  animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.login-box:hover {
  transform: translateY(-2px);
  box-shadow: 0 30px 90px rgba(0, 0, 0, 0.3), 
              0 0 0 1px rgba(255, 255, 255, 0.4) inset;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.login-header {
  text-align: center;
  margin-bottom: 40px;
}

.logo-wrapper {
  margin-bottom: 20px;
  display: flex;
  justify-content: center;
}

.logo-icon {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  background: linear-gradient(135deg, #ff6b9d 0%, #ff8fab 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 8px 24px rgba(255, 107, 157, 0.4);
  animation: logoPulse 2s ease-in-out infinite;
}

@keyframes logoPulse {
  0%, 100% {
    transform: scale(1);
    box-shadow: 0 8px 24px rgba(255, 107, 157, 0.4);
  }
  50% {
    transform: scale(1.05);
    box-shadow: 0 12px 32px rgba(255, 107, 157, 0.6);
  }
}

.title {
  font-size: 32px;
  font-weight: 700;
  color: #2c3e50;
  margin: 0 0 12px 0;
  background: linear-gradient(135deg, #ff6b9d 0%, #ff8fab 50%, #ffa8c5 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  background-size: 200% 200%;
  animation: textGradient 3s ease infinite;
  letter-spacing: -0.5px;
}

@keyframes textGradient {
  0%, 100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}

.subtitle {
  font-size: 15px;
  color: #7f8c8d;
  margin: 0;
  font-weight: 400;
}

.login-form {
  margin-top: 24px;
}

.custom-input {
  transition: all 0.3s ease;
}

.custom-input :deep(.el-input__wrapper) {
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid rgba(0, 0, 0, 0.06);
}

.custom-input :deep(.el-input__wrapper:hover) {
  box-shadow: 0 4px 16px rgba(255, 107, 157, 0.25);
  border-color: rgba(255, 107, 157, 0.3);
  transform: translateY(-1px);
}

.custom-input :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 6px 20px rgba(255, 107, 157, 0.35);
  border-color: #ff6b9d;
  transform: translateY(-1px);
}

.custom-input :deep(.el-input__inner) {
  font-size: 15px;
  padding: 0 12px;
}

.custom-input :deep(.el-input__prefix) {
  color: #ff6b9d;
}

.captcha-row {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.captcha-input {
  flex: 1;
}

.captcha-wrapper {
  position: relative;
  cursor: pointer;
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid rgba(0, 0, 0, 0.06);
  min-width: 120px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8f9fa;
}

.captcha-wrapper:hover:not(.loading) {
  transform: scale(1.05);
  box-shadow: 0 4px 16px rgba(255, 107, 157, 0.3);
  border-color: #ff6b9d;
}

.captcha-wrapper.loading {
  cursor: not-allowed;
  opacity: 0.7;
}

.captcha-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: #ff6b9d;
}

.captcha-img {
  height: 40px;
  width: 100%;
  display: block;
  object-fit: cover;
}

.captcha-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: #ff6b9d;
  font-size: 11px;
  gap: 2px;
}

.captcha-placeholder .el-icon {
  font-size: 16px;
  animation: rotate 2s linear infinite;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.captcha-hint {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.7), transparent);
  color: white;
  font-size: 11px;
  text-align: center;
  padding: 4px 0;
  opacity: 0;
  transition: opacity 0.3s ease;
  font-weight: 500;
}

.captcha-wrapper:hover:not(.loading) .captcha-hint {
  opacity: 1;
}

.login-button {
  height: 50px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 12px;
  background: linear-gradient(135deg, #ff6b9d 0%, #ff8fab 50%, #ffa8c5 100%);
  background-size: 200% 200%;
  border: none;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 6px 20px rgba(255, 107, 157, 0.4);
  letter-spacing: 0.5px;
  position: relative;
  overflow: hidden;
}

.login-button::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transition: left 0.5s;
}

.login-button:hover:not(:disabled) {
  transform: translateY(-3px);
  box-shadow: 0 10px 30px rgba(255, 107, 157, 0.5);
  background-position: 100% 50%;
}

.login-button:hover:not(:disabled)::before {
  left: 100%;
}

.login-button:active:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(255, 107, 157, 0.4);
}

.login-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.w-100 {
  width: 100%;
}

.links {
  text-align: center;
  margin-top: 20px;
}

.link-text {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #7f8c8d;
  text-decoration: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  padding: 8px 12px;
  border-radius: 8px;
}

.link-text:hover {
  color: #ff6b9d;
  background: rgba(255, 107, 157, 0.08);
  transform: translateX(2px);
}

.link-highlight {
  color: #ff6b9d;
  font-weight: 600;
  transition: all 0.3s ease;
  position: relative;
}

.link-highlight::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0;
  height: 2px;
  background: linear-gradient(90deg, #ff6b9d, #ff8fab);
  transition: width 0.3s ease;
}

.link-text:hover .link-highlight {
  color: #ff8fab;
}

.link-text:hover .link-highlight::after {
  width: 100%;
}

/* 表单验证样式优化 */
:deep(.el-form-item__error) {
  color: #f56c6c;
  font-size: 12px;
  padding-top: 4px;
  animation: shake 0.3s ease;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-5px); }
  75% { transform: translateX(5px); }
}

:deep(.el-form-item) {
  margin-bottom: 24px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-box {
    padding: 36px 28px;
    border-radius: 20px;
    max-width: 100%;
  }
  
  .title {
    font-size: 28px;
  }
  
  .logo-icon {
    width: 56px;
    height: 56px;
  }
  
  .subtitle {
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .login-container {
    padding: 16px;
  }
  
  .login-box {
    padding: 32px 24px;
    border-radius: 16px;
  }
  
  .title {
    font-size: 24px;
  }
  
  .logo-icon {
    width: 48px;
    height: 48px;
  }
  
  .captcha-row {
    flex-direction: column;
    gap: 12px;
  }
  
  .captcha-wrapper {
    width: 100%;
    min-width: auto;
  }
  
  .captcha-img {
    width: 100%;
    height: 45px;
  }
  
  .login-button {
    height: 48px;
    font-size: 15px;
  }
  
  .shape {
    display: none;
  }
}
</style>
