<template>
  <div id="app">
    <header class="app-header">
      <div class="header-content">
        <div class="header-left">
          <button class="mobile-menu-btn" @click="toggleMobileMenu" aria-label="菜单">
            <span class="hamburger-icon">
              <span></span>
              <span></span>
              <span></span>
            </span>
          </button>
          <RouterLink to="/" class="app-title">商城管理系统</RouterLink>
        </div>
        <nav class="main-nav" :class="{ 'mobile-open': mobileMenuOpen }">
          <RouterLink to="/" class="nav-link" @click="closeMobileMenu">首页</RouterLink>
          <RouterLink to="/api/authentication/users" class="nav-link" @click="closeMobileMenu">用户</RouterLink>
          <RouterLink to="/api/product/products" class="nav-link" @click="closeMobileMenu">商品</RouterLink>
          <RouterLink to="/api/order/orders" class="nav-link" @click="closeMobileMenu">订单</RouterLink>
          <RouterLink to="/api/cart/cart" class="nav-link" @click="closeMobileMenu">购物车</RouterLink>
          <RouterLink to="/api/secondkill/session" class="nav-link" @click="closeMobileMenu">秒杀</RouterLink>
        </nav>
      </div>
    </header>
    <main class="app-main">
      <RouterView />
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, RouterView } from 'vue-router'

const mobileMenuOpen = ref(false)

const toggleMobileMenu = () => {
  mobileMenuOpen.value = !mobileMenuOpen.value
}

const closeMobileMenu = () => {
  mobileMenuOpen.value = false
}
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
  background: #131921;
  color: white;
  padding: 0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.header-content {
  max-width: 100%;
  margin: 0 auto;
  padding: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.mobile-menu-btn {
  display: none;
  background: transparent;
  border: none;
  color: white;
  padding: 0.75rem;
  cursor: pointer;
  align-items: center;
  justify-content: center;
}

.hamburger-icon {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 24px;
}

.hamburger-icon span {
  display: block;
  width: 100%;
  height: 2px;
  background: white;
  transition: all 0.3s ease;
}

.app-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: white;
  text-decoration: none;
  padding: 1rem 1.5rem;
  display: block;
  white-space: nowrap;
}

.main-nav {
  display: flex;
  gap: 0;
  align-items: stretch;
}

.nav-link {
  color: white;
  text-decoration: none;
  padding: 1rem 1.25rem;
  transition: all 0.2s ease;
  font-weight: 500;
  font-size: 0.9rem;
  border-left: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  white-space: nowrap;
}

.nav-link:first-of-type {
  border-left: none;
}

.nav-link:hover {
  background: rgba(255, 255, 255, 0.1);
}

.nav-link.router-link-active {
  background: rgba(255, 255, 255, 0.15);
  font-weight: 600;
}

.app-main {
  flex: 1;
  background: #eaeded;
  padding: 1.5rem;
  min-height: calc(100vh - 60px);
}

/* 移动端样式 */
@media (max-width: 768px) {
  .mobile-menu-btn {
    display: flex;
  }

  .app-title {
    padding: 1rem;
    font-size: 1.25rem;
  }

  .main-nav {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: #131921;
    flex-direction: column;
    max-height: 0;
    overflow: hidden;
    transition: max-height 0.3s ease;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  }

  .main-nav.mobile-open {
    max-height: 500px;
  }

  .nav-link {
    border-left: none;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    padding: 1rem 1.5rem;
    width: 100%;
  }

  .nav-link:last-child {
    border-bottom: none;
  }

  .app-main {
    padding: 1rem;
  }
}

@media (max-width: 480px) {
  .app-title {
    font-size: 1.1rem;
    padding: 0.875rem;
  }

  .app-main {
    padding: 0.75rem;
  }
}

/* 平板样式 */
@media (min-width: 769px) and (max-width: 1024px) {
  .nav-link {
    padding: 1rem 1rem;
    font-size: 0.85rem;
  }

  .app-main {
    padding: 1.25rem;
  }
}
</style>
