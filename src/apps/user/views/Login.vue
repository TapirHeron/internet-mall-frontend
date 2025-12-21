<template>
  <div class="login-box">
    <h2 class="title">用户登录</h2>
    <el-form ref="formRef" :model="loginForm" :rules="rules" @keyup.enter="onLogin">
      <el-form-item prop="username">
        <el-input v-model="loginForm.username" placeholder="用户名/手机号" prefix-icon="User" />
      </el-form-item>
      <el-form-item prop="password">
        <el-input v-model="loginForm.password" type="password" placeholder="密码" prefix-icon="Lock" show-password />
      </el-form-item>
      <el-form-item prop="captcha">
        <div class="captcha-row">
          <el-input v-model="loginForm.captcha" placeholder="验证码" prefix-icon="Key" />
          <img :src="state.captchaUrl" @click="onRefreshCode" class="captcha-img" alt="验证码" />
        </div>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :loading="state.loading" class="w-100" @click="onLogin">登录</el-button>
      </el-form-item>
      <div class="links">
        <router-link to="/user/register">没有账号？去注册</router-link>
      </div>
    </el-form>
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
.captcha-row { display: flex; gap: 10px; }
.captcha-img { height: 32px; cursor: pointer; border-radius: 4px; }
.w-100 { width: 100%; }
.links { text-align: right; font-size: 14px; margin-top: 10px; }
.links a { color: #409eff; text-decoration: none; }
</style>
