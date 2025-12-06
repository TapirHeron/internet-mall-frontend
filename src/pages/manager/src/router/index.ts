import { createRouter, createWebHashHistory } from 'vue-router' // 修改 1: 使用 Hash 模式

const router = createRouter({
  history: createWebHashHistory(), // 修改 1: 使用 Hash 模式
  routes: [
    {
      path: '/',
      name: 'home',
      // 这里使用了 @/pages/... 是对的，指向根目录下的 src/pages/...
      // 但既然 router 就在 src/pages/manager/src/router 下，
      // 建议改为相对路径，或者使用 @manager/src/views/Home.vue
      component: () => import('../views/Home.vue') 
    },
    // Authentication 模块
    {
      path: '/api/authentication/users',
      name: 'users',
      // 修改 2: 如果组件在根目录 src/components 下，请用 @/components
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
      // 注意：请确认文件名是 productcategory.vue 还是 product-category.vue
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