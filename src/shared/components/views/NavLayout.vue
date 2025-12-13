template>
<div class="home">
<h1>商城管理系统 - 模块测试页面</h1>
<div class="module-list">
  <div class="module-section">
    <h2>认证模块 (Authentication)</h2>
    <div class="link-group">
      <RouterLink to="/manager/authentication/users" class="module-link">用户管理</RouterLink>
      <RouterLink to="/manager/authentication/roles" class="module-link">角色管理</RouterLink>
      <RouterLink to="/manager/authentication/userroles" class="module-link">用户角色管理</RouterLink>
    </div>
  </div>

  <div class="module-section">
    <h2>商品模块 (Product)</h2>
    <div class="link-group">
      <RouterLink to="/manager/product/products" class="module-link">商品管理</RouterLink>
      <RouterLink to="/manager/product/brands" class="module-link">品牌管理</RouterLink>
      <RouterLink to="/manager/product/productcategory" class="module-link">商品分类管理</RouterLink>
    </div>
  </div>

  <div class="module-section">
    <h2>订单模块 (Order)</h2>
    <div class="link-group">
      <RouterLink to="/manager/order/orders" class="module-link">订单管理</RouterLink>
      <RouterLink to="/manager/order/orderitems" class="module-link">订单项管理</RouterLink>
    </div>
  </div>

  <div class="module-section">
    <h2>购物车模块 (Cart)</h2>
    <div class="link-group">
      <RouterLink to="/manager/cart" class="module-link">购物车管理</RouterLink>
    </div>
  </div>

  <div class="module-section">
    <h2>秒杀模块 (Secondkill)</h2>
    <div class="link-group">
      <RouterLink to="/manager/secondkill/session" class="module-link">秒杀场次管理</RouterLink>
      <RouterLink to="/manager/secondkill/sku" class="module-link">秒杀商品管理</RouterLink>
    </div>
  </div>
</div>

</div>
<script setup lang="ts">


// 处理菜单打开和关闭事件
const handleOpen = (key: string) => {
  console.log('opened', key)
}

const handleClose = (key: string) => {
  console.log('closed', key)
}
</script>

<style scoped>
.nav-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.el-menu--horizontal {
  border-bottom: none;
  min-height: 60px;
}

.main-content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}
</style>
