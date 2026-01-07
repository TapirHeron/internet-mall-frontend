#file:E:\work\大三上\互联网综合项目实战\frontend\src\shared\components\UserAvatar.vue
<template>
  <el-dropdown class="user-dropdown" trigger="click" @command="handleUserCommand">
    <div class="user-avatar-wrapper">
      <el-avatar :size="36" :src="userAvatar" class="user-avatar" />
      <el-icon class="arrow-down"><ArrowDown /></el-icon>
    </div>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item command="mallHome">
          <el-icon><House /></el-icon> 商城首页
        </el-dropdown-item>
        <el-dropdown-item command="userInfo">
          <el-icon><User /></el-icon> 用户信息
        </el-dropdown-item>
        <el-dropdown-item command="myOrders">
          <el-icon><Document /></el-icon> 我的订单
        </el-dropdown-item>
        <el-dropdown-item command="cart">
          <el-icon><ShoppingCart /></el-icon> 我的购物车
        </el-dropdown-item>
        <el-dropdown-item command="orders">
          <el-icon><CreditCard /></el-icon> 订单支付
        </el-dropdown-item>
        <el-dropdown-item command="logout" divided>
          <el-icon><SwitchButton /></el-icon> 退出登录
        </el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<script setup lang="ts">
import { onMounted, ref, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  ArrowDown,
  User,
  Document,
  ShoppingCart,
  SwitchButton,
  CreditCard
} from '@element-plus/icons-vue'
import { useHttp } from '@/shared/composables/useHttp'
import { IHttpResponse } from '@/types/interface'
import { BusinessCode } from '@/constants/response'
import { House } from '@element-plus/icons-vue'
import { getCache, removeCache } from '@/shared/utils/cache'
import { CacheToken } from '@/constants/cacheKey'

const router = useRouter()
const http = useHttp()
// 用户头像
const userAvatar = ref('/images/user.png')

const updateAvatarFromCache = () => {
  const localAvatar = getCache('custom_avatar')
  if (localAvatar) {
    userAvatar.value = localAvatar
  }
}

onMounted(() => {
  // 优先读取本地缓存
  updateAvatarFromCache()

  http.request({
    url: http.adornUrl('/authentication/users/info'),
    method: 'get'
  }).then((response: IHttpResponse) => {
    if (response && response.code === BusinessCode.SUCCESS) {
      // 如果本地没有缓存，才使用接口返回的头像
      if (!getCache('custom_avatar')) {
        userAvatar.value = response.data.users?.avatarUrl
      }
      return
    }
    throw new Error('获取用户信息失败')
  }).catch((error: Error) => {
    console.error(error.message)
  })

  window.addEventListener('avatar-changed', updateAvatarFromCache as EventListener)
})

onUnmounted(() => {
  window.removeEventListener('avatar-changed', updateAvatarFromCache as EventListener)
})

// 处理用户下拉菜单命令
const handleUserCommand = (command: string) => {
  switch (command) {
    case 'mallHome':
      router.push('/user/product/products')
      break
    case 'userInfo':
      router.push('/user/info')
      break
    case 'myOrders':
      router.push('/user/orders')
      break
    case 'cart':
      router.push('/user/cart')
      break
    case 'orders':
      router.push('/user/orders')
      break
    case 'logout':
      http.request({
        url: http.adornUrl('/authentication/authenticate/logout'),
        method: 'post',
        data: {}
      }).then((response: IHttpResponse) => {
        if (response && response.code === BusinessCode.SUCCESS) {
          ElMessage.success('退出登录成功')
          removeCache(CacheToken)
          router.push('/user/login')
          return
        }
        throw new Error('退出登录失败')
      }).catch((error: Error) => {
        ElMessage.error(error.message)
      })
      break
    default:
      break
  }
}
</script>

<style scoped>
.user-dropdown {
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
}

.user-avatar-wrapper {
  display: flex;
  align-items: center;
  gap: 5px;
}

.user-avatar {
  border: 2px solid #e4393c;
}

.arrow-down {
  color: #999;
  font-size: 14px;
}
</style>
