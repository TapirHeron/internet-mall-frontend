import NProgress from "nprogress";
import "nprogress/nprogress.css";
import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router'
import baseRoutes from "./base";

NProgress.configure({ showSpinner: false });

const router = createRouter({
  history: createWebHistory(),
  routes: baseRoutes
});

export default router;

