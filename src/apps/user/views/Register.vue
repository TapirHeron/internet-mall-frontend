<template>
  <div class="register-container">
    <div class="register-background">
      <div class="background-shapes">
        <div class="shape shape-1"></div>
        <div class="shape shape-2"></div>
        <div class="shape shape-3"></div>
      </div>
    </div>
    <div class="register-box">
      <div class="register-header">
        <h2 class="title">创建账户</h2>
        <p class="subtitle">填写信息以完成注册</p>
      </div>
      <el-form ref="formRef" :model="registerForm" :rules="rules" class="register-form">
        <el-form-item prop="username">
          <el-input
            v-model="registerForm.username"
            placeholder="用户名"
            prefix-icon="User"
            size="large"
            class="custom-input"
          />
        </el-form-item>
        <el-form-item prop="password" id="password-container">
          <el-input id="password1"
            v-model="registerForm.password"
            type="password"
            placeholder="密码由6-20位的字母和数字组成"
            prefix-icon="Lock"
            show-password
            size="large"
            class="custom-input"
          />
        </el-form-item>
        <el-form-item prop="passwordTwice">
          <el-input
            id="password2"
            v-model="registerForm.passwordTwice"
            type="password"
            placeholder="请再次输入密码"
            prefix-icon="Lock"
            show-password
            size="large"
            class="custom-input"
          />
        </el-form-item>

        <el-form-item prop="email">
          <el-input
            v-model="registerForm.email"
            placeholder="邮箱"
            prefix-icon="Message"
            size="large"
            class="custom-input"
          />
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            :loading="loading"
            class="w-100 register-button"
            size="large"
            @click="onRegister"
          >
            {{ loading ? '注册中...' : '立即注册' }}
          </el-button>
        </el-form-item>
        <div class="links">
          <router-link to="/user/login" class="link-text">
            <span>已有账号？</span>
            <span class="link-highlight">去登录</span>
          </router-link>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import { useRouter } from "vue-router";
import { useHttp} from '@/shared/composables/useHttp'
import { BusinessCode } from '@/constants/response'
import { IHttpResponse } from '@/types/interface'

const http = useHttp();
const router = useRouter();
const formRef = ref();
const loading = ref(false);
const registerForm = reactive({ username: "", password: "", passwordTwice: "", mobile: "", email: "" });

const rules = {
  username: [{ required: true, message: "必填", trigger: "blur" }],
  password: [{ required: true, message: "必填", trigger: "blur" }],
  passwordTwice: [{ required: true, message: "必填", trigger: "blur" }],
  email: [{ required: true, message: "必填", trigger: "blur" }]
};
function hasSpecialCharacters(str: string): boolean {
  // 使用正则表达式检查是否包含非字母数字的字符
  const regex = /[^a-zA-Z0-9]/;
  return regex.test(str);
}
const onRegister = () => {
  formRef.value.validate((valid: boolean) => {
    if (registerForm.password.length < 6 || registerForm.password.length > 20) {
      ElMessage.error("密码长度在6-20个字符之间");
      return;
    }
    if (hasSpecialCharacters(registerForm.password)) {
      ElMessage.error("密码不能包含特殊字符");
      return;
    }
    if (valid) {
      if (registerForm.password !== registerForm.passwordTwice) {
        ElMessage.error("密码不一致");
        return;
      }
      loading.value = true;
      http.request({
        url: http.adornUrl('/authentication/authenticate/register'),
        method: "post",
        data: registerForm
      }).then((res: IHttpResponse) => {
        loading.value = false;
        if (res.code === BusinessCode.SUCCESS) {
          ElMessage.success("注册成功");
          router.push("/user/login");
          return;
        }
        throw new Error(res.msg);
      }).catch((err: Error) => {
        ElMessage.error(err.message)
        loading.value = false
      });
    }
  });
};
</script>

<style scoped>

.register-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.register-background {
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

.register-box {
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

.register-header {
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

.register-form {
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

.custom-input :deep(.el-input__prefix) {
  color: #667eea;
}

.register-button {
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 10px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
  margin-top: 8px;
}

.register-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
}

.register-button:active {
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
  .register-box {
    padding: 30px 20px;
    border-radius: 15px;
  }

  .title {
    font-size: 24px;
  }
}
</style>
