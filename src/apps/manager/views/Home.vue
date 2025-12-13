<template>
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

    <div class="info-box">
      <h3>使用说明</h3>
      <p>点击上方链接进入对应的模块页面进行测试</p>
      <p><strong>注意：</strong>请确保后端服务已启动（端口：8080 或 8083）</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<style scoped>
.home {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0;
}

h1 {
  text-align: left;
  color: #131921;
  margin-bottom: 1.5rem;
  font-size: 1.75rem;
  font-weight: 600;
  padding-bottom: 0.75rem;
  border-bottom: 2px solid #ff9900;
}

.module-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.module-section {
  background: white;
  padding: 1.5rem;
  border-radius: 4px;
  border: 1px solid #ddd;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.module-section:hover {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.module-section h2 {
  color: #131921;
  margin-bottom: 1rem;
  font-size: 1.1rem;
  font-weight: 600;
  border-bottom: 1px solid #e6e6e6;
  padding-bottom: 0.75rem;
}

.link-group {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.module-link {
  display: inline-block;
  padding: 0.75rem 1rem;
  background: #ff9900;
  color: white;
  text-decoration: none;
  border-radius: 3px;
  transition: all 0.2s ease;
  font-weight: 500;
  font-size: 0.9rem;
  text-align: center;
  border: 1px solid #ff9900;
}

.module-link:hover {
  background: #e68900;
  border-color: #e68900;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(255, 153, 0, 0.3);
}

.module-link.router-link-active {
  background: #131921;
  border-color: #131921;
}

.info-box {
  background: white;
  border: 1px solid #ddd;
  border-left: 4px solid #ff9900;
  border-radius: 4px;
  padding: 1.5rem;
  margin-top: 2rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.info-box h3 {
  color: #131921;
  margin-top: 0;
  margin-bottom: 1rem;
  font-size: 1.1rem;
  font-weight: 600;
}

.info-box p {
  color: #565959;
  margin: 0.5rem 0;
  line-height: 1.6;
  font-size: 0.9rem;
}

.info-box strong {
  color: #c45500;
  font-weight: 600;
}

/* 移动端样式 */
@media (max-width: 768px) {
  .home {
    padding: 0;
  }

  h1 {
    font-size: 1.5rem;
    margin-bottom: 1.25rem;
  }

  .module-list {
    grid-template-columns: 1fr;
    gap: 1rem;
    margin-bottom: 1.5rem;
  }

  .module-section {
    padding: 1.25rem;
  }

  .module-section h2 {
    font-size: 1rem;
  }

  .link-group {
    gap: 0.625rem;
  }

  .module-link {
    padding: 0.625rem 0.875rem;
    font-size: 0.875rem;
  }

  .info-box {
    padding: 1.25rem;
    margin-top: 1.5rem;
  }

  .info-box h3 {
    font-size: 1rem;
  }

  .info-box p {
    font-size: 0.875rem;
  }
}

@media (max-width: 480px) {
  h1 {
    font-size: 1.25rem;
  }

  .module-section {
    padding: 1rem;
  }
}

/* 平板样式 */
@media (min-width: 769px) and (max-width: 1024px) {
  .module-list {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 1.25rem;
  }
}

/* 大屏幕样式 */
@media (min-width: 1400px) {
  .module-list {
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  }
}
</style>

