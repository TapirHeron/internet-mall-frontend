import Layout from "@/layout/layout.vue";
import Error from "@/views/error.vue";
import { RouteRecordRaw } from "vue-router";
import Login from "@/views/login.vue";
import Iframe from "@/views/iframe.vue";
import AdminLogin from '@manager/views/AdminLogin.vue'

/**
 * 框架基础路由
 */
const routes: Array<RouteRecordRaw> = [
  {
    path: "/",
    component: Layout,
    redirect: "/home",
    meta: { title: "工作台", icon: "icon-desktop" },
    children: [
      {
        path: "/home",
        component: () => import("@/apps/main/views/Home.vue"),
        meta: { title: "主页", icon: "icon-home" }
      }
    ]
  },
  {
    path: "/admin-login",
    component: () => import("@/apps/manager/views/AdminLogin.vue"),
    meta: { title: "登录", isNavigationMenu: false }
  },
  {
    path: "/user",
    component: () => import("@/layout/layout.vue"),
    meta: { title: "用户端", isNavigationMenu: false },
    children: [
      {
        path: "login",
        component: () => import("@/apps/user/views/Login.vue"),
        meta: { title: "用户登录", isNavigationMenu: false }
      },
      {
        path: "register",
        component: () => import("@/apps/user/views/Register.vue"),
        meta: { title: "用户注册", isNavigationMenu: false }
      }
    ]
  },
  {
    path: "/manager",
    component: () => import("@/apps/manager/views/Home.vue"),
    meta: { title: "管理端", isNavigationMenu: false },
    children: [
      {
        path: "",
        name: "ManagerHome",
        component: () => import("@manager/views/Home.vue"),
        meta: { title: "管理端首页" }
      },
      // Authentication 模块
      {
        path: "authentication/users",
        name: "Users",
        component: () => import("@/components/modules/authentication/users.vue")
      },
      {
        path: "authentication/roles",
        name: "Roles",
        component: () => import("@/components/modules/authentication/roles.vue")
      },
      {
        path: "authentication/userroles",
        name: "UserRoles",
        component: () => import("@/components/modules/authentication/userroles.vue")
      },
      // Product 模块
      {
        path: "product/products",
        name: "Products",
        component: () => import("@/components/modules/product/products.vue")
      },
      {
        path: "product/brands",
        name: "Brands",
        component: () => import("@/components/modules/product/brands.vue")
      },
      {
        path: "product/productcategory",
        name: "ProductCategory",
        component: () => import("@/components/modules/product/productcategory.vue")
      },
      // Order 模块
      {
        path: "order/orders",
        name: "Orders",
        component: () => import("@/components/modules/order/orders.vue")
      },
      {
        path: "order/orderitems",
        name: "OrderItems",
        component: () => import("@/components/modules/order/orderitems.vue")
      },
      // Cart 模块
      {
        path: "cart",
        name: "Cart",
        component: () => import("@/components/modules/cart/cart.vue")
      },
      // Secondkill 模块
      {
        path: "secondkill/session",
        name: "Session",
        component: () => import("@/components/modules/secondkill/session.vue")
      },
      {
        path: "secondkill/sku",
        name: "Sku",
        component: () => import("@/components/modules/secondkill/sku.vue")
      }
    ]
  },
  {
    path: "/user/password",
    component: () => import("@/views/sys/user-update-password.vue"),
    meta: { title: "修改密码", requiresAuth: true, isNavigationMenu: false }
  },
  {
    path: "/iframe/:id?",
    component: Iframe,
    meta: { title: "iframe", isNavigationMenu: false }
  },
  {
    path: "/error",
    name: "error",
    component: Error,
    meta: { title: "错误页面", isNavigationMenu: false }
  },
  {
    path: "/:path(.*)*",
    redirect: { path: "/error", query: { to: 404 }, replace: true },
    meta: { isNavigationMenu: false }
  }
];

export default routes;
