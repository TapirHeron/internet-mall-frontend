import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/Home.vue')
    },
    // Authentication 模块
    {
      path: '/api/authentication/users',
      name: 'users',
      component: () => import('@/components/modules/authentication/users.vue')
    },
    {
      path: '/api/authentication/roles',
      name: 'roles',
      component: () => import('@/components/modules/authentication/roles.vue')
    },
    {
      path: '/api/authentication/userroles',
      name: 'userroles',
      component: () => import('@/components/modules/authentication/userroles.vue')
    },
    // Product 模块
    {
      path: '/api/product/products',
      name: 'products',
      component: () => import('@/components/modules/product/products.vue')
    },
    {
      path: '/api/product/brands',
      name: 'brands',
      component: () => import('@/components/modules/product/brands.vue')
    },
    {
      path: '/api/product/productcategory',
      name: 'productcategory',
      component: () => import('@/components/modules/product/productcategory.vue')
    },
    // Order 模块
    {
      path: '/api/order/orders',
      name: 'orders',
      component: () => import('@/components/modules/order/orders.vue')
    },
    {
      path: '/api/order/orderitems',
      name: 'orderitems',
      component: () => import('@/components/modules/order/orderitems.vue')
    },
    // Cart 模块
    {
      path: '/api/cart/cart',
      name: 'cart',
      component: () => import('@/components/modules/cart/cart.vue')
    },
    // Secondkill 模块
    {
      path: '/api/secondkill/session',
      name: 'session',
      component: () => import('@/components/modules/secondkill/session.vue')
    },
    {
      path: '/api/secondkill/sku',
      name: 'sku',
      component: () => import('@/components/modules/secondkill/sku.vue')
    }
  ],
})

export default router
