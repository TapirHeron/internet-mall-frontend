<template>
  <div class="home">
    <h1>商城系统 - 首页</h1>
    <div class="welcome-section">
      <p>欢迎使用商城管理系统</p>
      <div class="actions">
        <el-button type="primary" @click="handleAdminLogin">管理员登录</el-button>
        <el-button type="success" @click="handleUserLogin">用户登录</el-button>
        <el-button type="warning" @click="$router.push('/user/register')">用户注册</el-button>
      </div>
    </div>

    <div class="info-section">
      <h2>系统说明</h2>
      <p>本系统分为两个主要部分:</p>
      <ul>
        <li><strong>管理端</strong>: 用于管理商品、订单、用户等信息</li>
        <li><strong>用户端</strong>: 用户登录、注册及购物相关功能</li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { getToken } from '@/shared/utils/cache'

const router = useRouter()
const handleUserLogin = () => {
  const token = getToken()

  if (token) {
    // 已有账号，直接跳转到用户端首页
    router.push('/user/home')
  } else {
    // 未登录，跳转到登录页面
    router.push('/user/login')
  }
}
// 处理管理员登录跳转
const handleAdminLogin = () => {
  // 检查是否已登录（检查 token）
  const token = getToken()

  if (token) {
    // 已有账号，直接跳转到管理端
    router.push('/manager')
  } else {
    // 未登录，跳转到登录页面
    router.push('/admin-login')
  }
}
</script>

<style scoped>
.home {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

h1 {
  text-align: center;
  color: #131921;
  margin-bottom: 2rem;
  font-size: 2rem;
}

.welcome-section {
  text-align: center;
  margin-bottom: 3rem;
  padding: 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 10px;
  color: white;
}

.welcome-section p {
  font-size: 1.5rem;
  margin-bottom: 2rem;
}

.actions {
  display: flex;
  justify-content: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.actions .el-button {
  font-size: 1.1rem;
  padding: 1rem 1.5rem;
}

.info-section {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.info-section h2 {
  color: #131921;
  margin-bottom: 1rem;
}

.info-section ul {
  padding-left: 1.5rem;
}

.info-section li {
  margin-bottom: 0.5rem;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .home {
    padding: 1rem;
  }

  h1 {
    font-size: 1.5rem;
  }

  .welcome-section {
    padding: 1.5rem 1rem;
  }

  .welcome-section p {
    font-size: 1.2rem;
  }

  .actions {
    flex-direction: column;
    align-items: center;
  }

  .actions .el-button {
    width: 80%;
    margin-bottom: 0.5rem;
  }
}
</style>

