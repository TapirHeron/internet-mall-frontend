<template>
  <div class="app-container">
    <!-- 固定导航栏 -->
    <nav class="navbar">
      <div class="navbar-content">
        <div class="navbar-left">
          <el-button type="primary" @click="goHome" color="#ffffff">首页</el-button>
        </div>
        <div class="navbar-right">
          <el-dropdown trigger="hover" @command="handleCommand">
            <span class="el-dropdown-link">
              认证模块 <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="/authentication/users">用户管理</el-dropdown-item>
                <el-dropdown-item command="/authentication/roles">角色管理</el-dropdown-item>
                <el-dropdown-item command="/authentication/userroles">用户角色管理</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>

          <el-dropdown trigger="hover" @command="handleCommand">
            <span class="el-dropdown-link">
              商品模块 <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="/product/products">商品管理</el-dropdown-item>
                <el-dropdown-item command="/product/brands">品牌管理</el-dropdown-item>
                <el-dropdown-item command="/product/productcategory">商品分类管理</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>

          <el-dropdown trigger="hover" @command="handleCommand">
            <span class="el-dropdown-link">
              订单模块 <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="/order/orders">订单管理</el-dropdown-item>
                <el-dropdown-item command="/order/orderitems">订单项管理</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>

          <el-dropdown trigger="hover" @command="handleCommand">
            <span class="el-dropdown-link">
              购物车模块 <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="/cart">购物车管理</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>

          <el-dropdown trigger="hover" @command="handleCommand">
            <span class="el-dropdown-link">
              秒杀模块 <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="/secondkill/session">秒杀场次管理</el-dropdown-item>
                <el-dropdown-item command="/secondkill/sku">秒杀商品管理</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </nav>

    <!-- 主内容区域 -->
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ArrowDown } from '@element-plus/icons-vue'

const router = useRouter()

// 返回首页
const goHome = () => {
  router.push('/manager')
}

// 处理下拉菜单命令
const handleCommand = (command: string) => {
  router.push(`/manager${command}`)
}
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  position: relative;
}

/* 固定导航栏 - 占满屏幕全长 */
.navbar {
  background-color: #ffffff;
  color: black;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  height: 60px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  width: 100%; /* 确保宽度100% */
}
.navbar-left .el-button {
  color: black;
}

/* 导航栏内容容器 */
.navbar-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
  padding: 0 20px;
  max-width: 1400px; /* 内容最大宽度 */
  margin: 0 auto; /* 居中 */
  width: 100%; /* 容器宽度100% */
}

.navbar-right {
  display: flex;
  align-items: center;
  height: 100%;
  color: black;
}

.navbar-right {
  gap: 20px;
}

/* 下拉菜单样式 */
.el-dropdown-link {
  display: flex;
  align-items: center;
  color: black;
  font-size: 14px;
  cursor: pointer;
  height: 100%;
  padding: 0 10px;
  transition: background-color 0.3s;
}

.el-dropdown-link:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

/* 主内容区域 */
.main-content {
  padding-top: 60px; /* 等于导航栏高度 */
  min-height: calc(100vh - 60px);
  background-color: #f5f5f5;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .navbar-content {
    padding: 0 10px;
  }

  .navbar-right {
    gap: 10px;
    flex-wrap: wrap;
    justify-content: flex-end;
  }

  .el-dropdown-link {
    font-size: 12px;
    padding: 0 5px;
  }
}

@media (max-width: 480px) {
  .navbar-right {
    gap: 5px;
  }

  .el-dropdown-link {
    font-size: 11px;
    padding: 0 3px;
  }
}
</style>
