<template>
  <div class="rr-login">
    <div class="rr-login-wrap">
      <div class="rr-login-left hidden-sm-and-down">
        <p class="rr-login-left-title">管理员权限系统</p>
      </div>

      <div class="rr-login-right">
        <div class="rr-login-right-main">
          <h4 class="rr-login-right-main-title">登录</h4>
          <el-form ref="formRef" label-width="80px" :status-icon="true" :model="login" :rules="rules" @keyup.enter="onLogin">
            <el-form-item label-width="0" prop="username">
              <el-input v-model="login.username" placeholder="用户名" prefix-icon="user" autocomplete="off"></el-input>
            </el-form-item>
            <el-form-item label-width="0" prop="password">
              <el-input placeholder="密码" v-model="login.password" prefix-icon="lock" autocomplete="off" show-password></el-input>
            </el-form-item>
            <el-form-item label-width="0" prop="captcha">
              <el-space class="rr-login-right-main-code">
                <el-input v-model="login.captcha" placeholder="验证码" prefix-icon="first-aid-kit"></el-input>
                <img style="vertical-align: middle; height: 40px; cursor: pointer" :src="state.captchaUrl" @click="onRefreshCode" alt="" />
              </el-space>
            </el-form-item>
            <el-form-item label-width="0">
              <el-button type="primary" size="small" :disabled="state.loading" @click="onLogin" class="rr-login-right-main-btn"> 登录 </el-button>
            </el-form-item>
          </el-form>
          <el-button id="back-button" type="primary" @click="handleReturnMain">返回主界面</el-button>
        </div>
      </div>
    </div>
    <div class="login-footer">
      <p>91商城 {{ state.year }}</p>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive, ref } from "vue";
import { CacheToken } from "@/constants/cacheKey";
import { setCache } from "@/shared/utils/cache";
import { ElMessage } from "element-plus";
import { useAppStore } from "@/stores/stores";
import { useRouter } from "vue-router";
import { useHttp } from "@/shared/composables/useHttp";
import { IHttpResponse } from '@/types/interface'
import { BusinessCode } from '@/constants/response'
import { validateTokenThenRedirect } from '@/shared/utils/utils'

const store = useAppStore();
const router = useRouter();
const http = useHttp();
const state = reactive({
  captchaUrl: "",
  loading: false,
  year: new Date().getFullYear()
});

const login = reactive({ username: "", password: "", captcha: "", uuid: "" });

onMounted(() => {
  validateTokenThenRedirect('/manager')
  //清理数据
  store.logout();
  getCaptchaUrl();
});
const formRef = ref();
const rules = ref({
  username: [{ required: true, message: "必填项不能为空", trigger: "blur" }],
  password: [{ required: true, message: "必填项不能为空", trigger: "blur" }],
  captcha: [{ required: true, message: "必填项不能为空", trigger: "blur" }]
});
const handleReturnMain = () => {
  router.push('/')
};
const getCaptchaUrl = () => {
  http.request({
      url: http.adornUrl("/authentication/admin/captchaImage"),
      method: "get",
    }).then((response: IHttpResponse) => {
    if (response.code !== BusinessCode.SUCCESS) {
      throw new Error(response.msg);
    }
    return response.data;
  }).then((data: any) => {
    login.uuid = data.uuid;
    state.captchaUrl = `data:image/jpeg;base64,${data.img}`;
  }).catch((err: Error) => {
    ElMessage.error(err.message || "登录失败");
  });
};

const onRefreshCode = () => {
  getCaptchaUrl();
};

const onLogin = () => {
  formRef.value.validate((valid: boolean) => {
    if (valid) {
      state.loading = true;
      http.request({
        url: http.adornUrl("/authentication/admin/login"),
        method: "post",
        data: login
      }).then((response: IHttpResponse) => {
        state.loading = false;
        if (response.code === BusinessCode.SUCCESS) {
          return response.data;
        }
        onRefreshCode();
        throw new Error(response.msg);
      }).then((data: any) => {
        setCache(CacheToken, data?.token, false);
        ElMessage.success(data?.message);
        router.push('/manager')
      }).catch((err: Error) => {
        state.loading = false;
        ElMessage.error(err.message);
        onRefreshCode();
      });
    }
  });
};
</script>

<style lang="less" scoped>
.rr-login-right-main #back-button {
  background-color: white;
  border-color: white;
  color: black;
  margin-top: 20px;
  text-align: center;
  margin-left: 230px;
  opacity: 0.3;
}
.rr-login-right-main #back-button:hover {
  opacity: 1;
  color: #019ec4;
}
@import url("@/assets/theme/base.less");
.rr-login {
  width: 100vw;
  height: 100vh;
  background: #019ec4;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  @media only screen and (max-width: 992px) {
    .rr-login-wrap {
      width: 96% !important;
    }
    .rr-login-right {
      width: 100% !important;
    }
  }

  &-wrap {
    margin: 0 auto;
    width: 1000px;
    box-shadow: -4px 5px 10px rgba(0, 0, 0, 0.4);
    animation-duration: 1s;
    animation-fill-mode: both;
    border-radius: 5px;
    overflow: hidden;
  }

  &-left {
    justify-content: center;
    flex-direction: column;
    background-color: @--color-primary;
    color: #fff;
    float: left;
    width: 50%;

    &-title {
      text-align: center;
      color: #fff;
      font-weight: 300;
      letter-spacing: 2px;
      font-size: 32px;
    }
  }

  &-right {
    border-left: none;
    color: #fff;
    background-color: #fff;
    width: 50%;
    float: left;

    &-main {
      margin: 0 auto;
      width: 65%;
      &-title {
        color: #333;
        margin-bottom: 40px;
        font-weight: 500;
        font-size: 24px;
        text-align: center;
        letter-spacing: 4px;
      }

      &-lang .iconfont {
        font-size: 20px;
        color: #606266;
        font-weight: 800;
        width: 20px;
        height: 20px;
      }

      .el-input__inner {
        border-width: 0;
        border-radius: 0;
        border-bottom: 1px solid #dcdfe6;
      }

      &-code {
        width: 100%;
        .el-space__item:first-child {
          flex: 1;
        }
      }
      &-btn {
        width: 100%;
        height: 45px;
        font-size: 18px !important;
        letter-spacing: 2px;
        font-weight: 300 !important;
        cursor: pointer;
        margin-top: 30px;
        font-family: neo, sans-serif;
        transition: 0.25s;
      }
    }
  }

  .login-footer {
    text-align: center;
    position: absolute;
    bottom: 0;
    padding: 20px;
    color: rgba(255, 255, 255, 0.6);
    p {
      margin: 10px 0;
    }
    a {
      padding: 0 5px;
      color: rgba(255, 255, 255, 0.6);
      &:focus,
      &:hover {
        color: #fff;
      }
    }
  }

  &-left,
  &-right {
    position: relative;
    min-height: 500px;
    align-items: center;
    display: flex;
  }

  @keyframes animate-down {
    0%,
    60%,
    75%,
    90%,
    to {
      animation-timing-function: cubic-bezier(0.215, 0.61, 0.355, 1);
    }
    0% {
      opacity: 0;
      transform: translate3d(0, -3000px, 0);
    }
    60% {
      opacity: 1;
      transform: translate3d(0, 25px, 0);
    }
    75% {
      transform: translate3d(0, -10px, 0);
    }
    90% {
      transform: translate3d(0, 5px, 0);
    }
    to {
      transform: none;
    }
  }

  .animate-down {
    animation-name: animate-down;
  }
}
</style>
