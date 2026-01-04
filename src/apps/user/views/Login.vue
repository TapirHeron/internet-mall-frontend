<template>
  <div class="login-container">
    <div class="login-background">
      <div class="background-shapes">
        <div class="shape shape-1"></div>
        <div class="shape shape-2"></div>
        <div class="shape shape-3"></div>
      </div>
    </div>
    <div class="login-box">
      <div class="login-header">
        <h2 class="title">欢迎回来</h2>
        <p class="subtitle">登录您的账户以继续</p>
      </div>
      <el-form ref="formRef" :model="loginForm" :rules="rules" @keyup.enter="onLogin" class="login-form">
        <el-form-item prop="username">
          <el-input 
            v-model="loginForm.username" 
            placeholder="用户名/手机号" 
            prefix-icon="User" 
            size="large"
            class="custom-input"
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input 
            v-model="loginForm.password" 
            type="password" 
            placeholder="密码" 
            prefix-icon="Lock" 
            show-password 
            size="large"
            class="custom-input"
          />
        </el-form-item>
        <el-form-item prop="captcha">
          <div class="captcha-row">
            <el-input 
              v-model="loginForm.captcha" 
              placeholder="验证码" 
              prefix-icon="Key" 
              size="large"
              class="custom-input captcha-input"
            />
            <div class="captcha-wrapper" @click="onRefreshCode">
              <img :src="state.captchaUrl" class="captcha-img" alt="验证码" />
              <div class="captcha-hint">点击刷新</div>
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
          >
            {{ state.loading ? '登录中...' : '登录' }}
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
import { CacheToken } from "@/constants/cacheKey";
import { setCache } from '@/shared/utils/cache'
import { useHttp } from '@/shared/composables/useHttp'
import { BusinessCode } from '@/constants/response'
import { validateTokenThenRedirect } from '@/shared/utils/utils'
import { IHttpResponse } from "@/types/interface";

const http = useHttp();
const router = useRouter();
const formRef = ref();
const state = reactive({ captchaUrl: "", loading: false });
const loginForm = reactive({ username: "", password: "", captcha: "", uuid: "" });

const rules = {
  username: [{ required: true, message: "请输入用户名", trigger: "blur" }],
  password: [{ required: true, message: "请输入密码", trigger: "blur" }],
  captcha: [{ required: true, message: "请输入验证码", trigger: "blur" }]
};

const getCaptchaUrl = () => {
  http.request({
    url: http.adornUrl("/authentication/authenticate/captchaImage"),
    method: "get",
  }).then((res: IHttpResponse) => {
    if (res.code === BusinessCode.SUCCESS) {
      return res.data;
    }
    throw new Error("获取验证码失败");
  }).then((data: any) => {
    loginForm.uuid = data.uuid;
    state.captchaUrl = `data:image/png;base64,${data.img}`;
  }).catch((err: Error) => {
    ElMessage.error(err.message);
  });
};

const onRefreshCode = () => getCaptchaUrl();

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
        // 登录成功后，通常跳转回主应用的首页，或者用户中心的首页
        router.push("/user/product/products");
      }).catch((err: Error) => {
        ElMessage.error(err.message || "登录失败");
        state.loading = false;
        onRefreshCode();
      });
    }
  });
};

onMounted(() => {
  validateTokenThenRedirect("/user/product/products");
  getCaptchaUrl()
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
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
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
  background: rgba(255, 255, 255, 0.1);
  animation: float 20s infinite ease-in-out;
}

.shape-1 {
  width: 300px;
  height: 300px;
  top: -100px;
  left: -100px;
  animation-delay: 0s;
}

.shape-2 {
  width: 200px;
  height: 200px;
  bottom: -50px;
  right: -50px;
  animation-delay: 5s;
}

.shape-3 {
  width: 150px;
  height: 150px;
  top: 50%;
  right: 10%;
  animation-delay: 10s;
}

@keyframes float {
  0%, 100% {
    transform: translate(0, 0) rotate(0deg);
  }
  33% {
    transform: translate(30px, -30px) rotate(120deg);
  }
  66% {
    transform: translate(-20px, 20px) rotate(240deg);
  }
}

.login-box {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 420px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 40px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: slideUp 0.5s ease-out;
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
  margin-bottom: 32px;
}

.title {
  font-size: 28px;
  font-weight: 700;
  color: #2c3e50;
  margin: 0 0 8px 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.subtitle {
  font-size: 14px;
  color: #7f8c8d;
  margin: 0;
}

.login-form {
  margin-top: 24px;
}

.custom-input {
  transition: all 0.3s ease;
}

.custom-input :deep(.el-input__wrapper) {
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.custom-input :deep(.el-input__wrapper:hover) {
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.2);
}

.custom-input :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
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
  border-radius: 10px;
  overflow: hidden;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.captcha-wrapper:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.captcha-img {
  height: 40px;
  display: block;
  border-radius: 10px;
}

.captcha-hint {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.6);
  color: white;
  font-size: 10px;
  text-align: center;
  padding: 2px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.captcha-wrapper:hover .captcha-hint {
  opacity: 1;
}

.login-button {
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 10px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.login-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
}

.login-button:active {
  transform: translateY(0);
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
  gap: 4px;
  font-size: 14px;
  color: #7f8c8d;
  text-decoration: none;
  transition: all 0.3s ease;
}

.link-text:hover {
  color: #667eea;
}

.link-highlight {
  color: #667eea;
  font-weight: 600;
  transition: all 0.3s ease;
}

.link-text:hover .link-highlight {
  color: #764ba2;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .login-box {
    padding: 30px 20px;
    border-radius: 15px;
  }
  
  .title {
    font-size: 24px;
  }
  
  .captcha-row {
    flex-direction: column;
  }
  
  .captcha-wrapper {
    width: 100%;
  }
  
  .captcha-img {
    width: 100%;
    height: auto;
  }
}
</style>
