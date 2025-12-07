import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/manager',
      name: 'manager-home',
      component: () => import('../views/Home.vue')
    },
    // Authentication 模块
    {
      path: '/manager/authentication/users',
      name: 'users',
      component: () => import('@/components/modules/authentication/users.vue')
    },
    {
      path: '/manager/authentication/roles',
      name: 'roles',
      component: () => import('@/components/modules/authentication/roles.vue')
    },
    {
      path: '/manager/authentication/userroles',
      name: 'userroles',
      component: () => import('@/components/modules/authentication/userroles.vue')
    },
    // Product 模块
    {
      path: '/manager/product/products',
      name: 'products',
      component: () => import('@/components/modules/product/products.vue')
    },
    {
      path: '/manager/product/brands',
      name: 'brands',
      component: () => import('@/components/modules/product/brands.vue')
    },
    {
      path: '/manager/product/productcategory',
      name: 'productcategory',
      component: () => import('@/components/modules/product/productcategory.vue')
    },
    // Order 模块
    {
      path: '/manager/order/orders',
      name: 'orders',
      component: () => import('@/components/modules/order/orders.vue')
    },
    {
      path: '/manager/order/orderitems',
      name: 'orderitems',
      component: () => import('@/components/modules/order/orderitems.vue')
    },
    // Cart 模块
    {
      path: '/manager/cart',
      name: 'cart',
      component: () => import('@/components/modules/cart/cart.vue')
    },
    // Secondkill 模块
    {
      path: '/manager/secondkill/session',
      name: 'session',
      component: () => import('@/components/modules/secondkill/session.vue')
    },
    {
      path: '/manager/secondkill/sku',
      name: 'sku',
      component: () => import('@/components/modules/secondkill/sku.vue')
    }
  ],
})

export default router

