import { createRouter, createWebHashHistory } from 'vue-router'

// 由于我们将整合项目结构，不再需要这个独立的路由文件
// 所有路由将在 src/router/base.ts 中统一管理

const router = createRouter({
  history: createWebHashHistory(),
  routes: []
})

export default router
