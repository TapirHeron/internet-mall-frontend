<template>
  <div class="register-box">
    <h2 class="title">用户注册</h2>
    <el-form ref="formRef" :model="registerForm" :rules="rules" label-width="80px">
      <el-form-item label="用户名" prop="username">
        <el-input v-model="registerForm.username" placeholder="请输入用户名" />
      </el-form-item>
      <el-form-item label="密码" prop="password">
        <el-input v-model="registerForm.password" type="password" placeholder="请输入密码" show-password />
      </el-form-item>
      <el-form-item label="手机号" prop="mobile">
        <el-input v-model="registerForm.mobile" placeholder="请输入手机号" />
      </el-form-item>
      <el-form-item label="邮箱" prop="email">
        <el-input v-model="registerForm.email" placeholder="请输入邮箱" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :loading="loading" class="w-100" @click="onRegister">注册</el-button>
      </el-form-item>
      <div class="links">
        <router-link to="/user/login">已有账号？去登录</router-link>
      </div>
    </el-form>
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
const registerForm = reactive({ username: "", password: "", mobile: "", email: "" });

const rules = {
  username: [{ required: true, message: "必填", trigger: "blur" }],
  password: [{ required: true, message: "必填", trigger: "blur" }],
  mobile: [{ required: true, message: "必填", trigger: "blur" }],
  email: [{ required: true, message: "必填", trigger: "blur" }]
};

const onRegister = () => {
  formRef.value.validate((valid: boolean) => {
    if (valid) {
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
.w-100 { width: 100%; }
.links { text-align: right; font-size: 14px; margin-top: 10px; }
.links a { color: #409eff; text-decoration: none; }
</style>
