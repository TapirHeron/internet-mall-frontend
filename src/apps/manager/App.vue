<template>
  <div class="manager-app">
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
          <RouterLink to="/manager" class="app-title">商城管理系统</RouterLink>
        </div>
        <nav class="main-nav" :class="{ 'mobile-open': mobileMenuOpen }">
          <RouterLink to="/manager" class="nav-link" @click="closeMobileMenu">首页</RouterLink>
          
          <!-- 认证模块下拉 -->
          <div class="nav-dropdown" @mouseenter="showAuthMenu = true" @mouseleave="showAuthMenu = false">
            <span class="nav-link dropdown-trigger">认证模块</span>
            <div class="dropdown-menu" v-show="showAuthMenu || mobileMenuOpen">
              <RouterLink to="/manager/authentication/users" class="dropdown-item" @click="closeMobileMenu">用户管理</RouterLink>
              <RouterLink to="/manager/authentication/roles" class="dropdown-item" @click="closeMobileMenu">角色管理</RouterLink>
              <RouterLink to="/manager/authentication/userroles" class="dropdown-item" @click="closeMobileMenu">用户角色管理</RouterLink>
            </div>
          </div>

          <!-- 商品模块下拉 -->
          <div class="nav-dropdown" @mouseenter="showProductMenu = true" @mouseleave="showProductMenu = false">
            <span class="nav-link dropdown-trigger">商品模块</span>
            <div class="dropdown-menu" v-show="showProductMenu || mobileMenuOpen">
              <RouterLink to="/manager/product/products" class="dropdown-item" @click="closeMobileMenu">商品管理</RouterLink>
              <RouterLink to="/manager/product/brands" class="dropdown-item" @click="closeMobileMenu">品牌管理</RouterLink>
              <RouterLink to="/manager/product/productcategory" class="dropdown-item" @click="closeMobileMenu">商品分类管理</RouterLink>
            </div>
          </div>

          <!-- 订单模块下拉 -->
          <div class="nav-dropdown" @mouseenter="showOrderMenu = true" @mouseleave="showOrderMenu = false">
            <span class="nav-link dropdown-trigger">订单模块</span>
            <div class="dropdown-menu" v-show="showOrderMenu || mobileMenuOpen">
              <RouterLink to="/manager/order/orders" class="dropdown-item" @click="closeMobileMenu">订单管理</RouterLink>
              <RouterLink to="/manager/order/orderitems" class="dropdown-item" @click="closeMobileMenu">订单项管理</RouterLink>
            </div>
          </div>

          <RouterLink to="/manager/cart" class="nav-link" @click="closeMobileMenu">购物车</RouterLink>

          <!-- 秒杀模块下拉 -->
          <div class="nav-dropdown" @mouseenter="showSecondkillMenu = true" @mouseleave="showSecondkillMenu = false">
            <span class="nav-link dropdown-trigger">秒杀模块</span>
            <div class="dropdown-menu" v-show="showSecondkillMenu || mobileMenuOpen">
              <RouterLink to="/manager/secondkill/session" class="dropdown-item" @click="closeMobileMenu">秒杀场次管理</RouterLink>
              <RouterLink to="/manager/secondkill/sku" class="dropdown-item" @click="closeMobileMenu">秒杀商品管理</RouterLink>
            </div>
          </div>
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
const showAuthMenu = ref(false)
const showProductMenu = ref(false)
const showOrderMenu = ref(false)
const showSecondkillMenu = ref(false)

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

.manager-app {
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

.nav-dropdown {
  position: relative;
}

.dropdown-trigger {
  cursor: pointer;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  background: #232f3e;
  min-width: 180px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.2);
  z-index: 1000;
  border-top: 2px solid #ff9900;
}

.dropdown-item {
  display: block;
  padding: 0.75rem 1.25rem;
  color: white;
  text-decoration: none;
  transition: all 0.2s ease;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  font-size: 0.9rem;
}

.dropdown-item:last-child {
  border-bottom: none;
}

.dropdown-item:hover {
  background: rgba(255, 255, 255, 0.1);
  padding-left: 1.5rem;
}

.dropdown-item.router-link-active {
  background: rgba(255, 153, 0, 0.2);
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

  .nav-dropdown {
    width: 100%;
  }

  .dropdown-menu {
    position: static;
    background: rgba(0, 0, 0, 0.2);
    box-shadow: none;
    border-top: none;
    margin-left: 1rem;
    margin-top: 0.5rem;
  }

  .dropdown-item {
    padding: 0.875rem 1.5rem;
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

