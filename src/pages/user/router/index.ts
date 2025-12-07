import { createRouter, createWebHashHistory, RouteRecordRaw } from "vue-router";
import Login from "../views/Login.vue";
import Register from "../views/Register.vue";

const routes: Array<RouteRecordRaw> = [
  { path: "/", redirect: "/login" },
  { path: "/login", component: Login },
  { path: "/register", component: Register }
];

// 使用 Hash 模式，避免多页应用部署时的 404 问题
const router = createRouter({
  history: createWebHashHistory(),
  routes
});

export default router;