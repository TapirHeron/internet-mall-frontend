<template>
  <div id="app">
    <header class="app-header">
      <div class="header-content">
        <h1 class="app-title">商城管理系统</h1>
        <nav class="main-nav">
          <RouterLink to="/" class="nav-link">首页</RouterLink>
          <RouterLink to="/api/authentication/users" class="nav-link">用户</RouterLink>
          <RouterLink to="/api/product/products" class="nav-link">商品</RouterLink>
          <RouterLink to="/api/order/orders" class="nav-link">订单</RouterLink>
          <RouterLink to="/api/cart/cart" class="nav-link">购物车</RouterLink>
          <RouterLink to="/api/secondkill/session" class="nav-link">秒杀</RouterLink>
        </nav>
      </div>
    </header>
    <main class="app-main">
      <RouterView />
    </main>
  </div>
</template>

<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1rem 0;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.app-title {
  font-size: 1.5rem;
  font-weight: 600;
}

.main-nav {
  display: flex;
  gap: 1rem;
}

.nav-link {
  color: white;
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  transition: all 0.3s ease;
  font-weight: 500;
}

.nav-link:hover {
  background: rgba(255, 255, 255, 0.2);
}

.nav-link.router-link-active {
  background: rgba(255, 255, 255, 0.3);
  font-weight: 600;
}

.app-main {
  flex: 1;
  background: #f5f5f5;
  padding: 2rem;
  min-height: calc(100vh - 80px);
}
</style>
