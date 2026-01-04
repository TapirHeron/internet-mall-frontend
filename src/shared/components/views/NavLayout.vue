<template>
  <el-container style="height: 100vh;">
    <!-- 侧边导航栏 -->
    <el-aside width="200px" style="background-color: #2e3b4e;">
      <el-menu
        default-active="ManagerHome"
        class="el-menu-vertical-demo"
        background-color="#2e3b4e"
        text-color="#fff"
        active-text-color="#ffd04b"
        :router="true">
      <!-- 管理端首页 -->
      <el-menu-item index="/manager">
        <el-icon><House/></el-icon>
        <template #title>管理端首页</template>
      </el-menu-item>

      <!-- 认证管理模块（下拉菜单） -->
      <el-sub-menu index="authentication">
        <template #title>
          <el-icon><UserFilled /></el-icon>
          <span>认证管理</span>
        </template>
        <el-menu-item index="/manager/authentication/users">用户管理</el-menu-item>
        <el-menu-item index="/manager/authentication/roles">角色管理</el-menu-item>
        <el-menu-item index="/manager/authentication/userroles">权限配置</el-menu-item>
      </el-sub-menu>

      <!-- 产品管理模块（下拉菜单） -->
      <el-sub-menu index="product">
        <template #title>
          <el-icon><Goods /></el-icon>
          <span>商品管理</span>
        </template>
        <el-menu-item index="/manager/product/products">商品管理</el-menu-item>
        <el-menu-item index="/manager/product/brands">品牌管理</el-menu-item>
        <el-menu-item index="/manager/product/productcategory">商品分类</el-menu-item>
      </el-sub-menu>

      <!-- 订单管理模块（下拉菜单） -->
      <el-sub-menu index="order">
        <template #title>
          <el-icon><Document/></el-icon>
          <span>订单管理</span>
        </template>
        <el-menu-item index="/manager/order/orders">订单管理</el-menu-item>
        <el-menu-item index="/manager/order/orderItems">订单详情管理</el-menu-item>
      </el-sub-menu>

      <!-- 购物车管理（单菜单） -->
      <el-menu-item index="/manager/cart">
        <el-icon><ShoppingCart /></el-icon>
        <template #title>购物车管理</template>
      </el-menu-item>

      <!-- 秒杀管理模块（下拉菜单） -->
      <el-sub-menu index="secondkill">
        <template #title>
          <el-icon><Clock /></el-icon>
          <span>秒杀管理</span>
        </template>
        <el-menu-item index="/manager/secondkill/session">秒杀场次</el-menu-item>
        <el-menu-item index="/manager/secondkill/sku">秒杀商品</el-menu-item>
      </el-sub-menu>
      </el-menu>
    </el-aside>

    <!-- 主内容区域 -->
    <el-main>
      <router-view /> <!-- 渲染子路由组件 -->
    </el-main>
  </el-container>
</template>

<script setup>
// 导入Element Plus图标
import {
  House, UserFilled, Document, Goods, ShoppingCart, Clock
} from '@element-plus/icons-vue'
</script>

<style scoped>
/* 侧边栏菜单样式优化 */
.el-menu-vertical-demo {
  height: 100%;
  border-right: none;
}

.el-aside {
  color: #333;
}
</style>
