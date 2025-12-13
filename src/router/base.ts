import Layout from "@/shared/components/views/Layout.vue";
import Error from "@/shared/components/views/Error.vue";
import { RouteRecordRaw } from "vue-router";
import Login from "@/apps/manager/views/AdminLogin.vue";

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
    path: "/login",
    component: Login,
    meta: { title: "登录", isNavigationMenu: false }
  },
  {
    path: "/user/login",
    component: () => import("@/apps/user/views/Login.vue"),
    meta: { title: "用户登录", isNavigationMenu: false }
  },
  {
    path: "/user/register",
    component: () => import("@/apps/user/views/Register.vue"),
    meta: { title: "用户注册", isNavigationMenu: false }
  },
  // 商城模块 - 商品浏览界面
  {
    path: "/user/mall/explore",
    name: "MallExplore",
    component: () => import("@/apps/mall/explore/MallExplore.vue"),
    meta: { title: "商城浏览", isNavigationMenu: false }
  },
  // 商城模块 - 商品详细页
  {
    path: "/user/mall/detail/:id",
    name: "ProductDetail",
    component: () => import("@/apps/mall/detail/ProductDetail.vue"),
    meta: { title: "商品详情", isNavigationMenu: false }
  },
  {
    path: "/manager",
    name: "ManagerHome",
    component: () => import("@/apps/manager/views/Home.vue"),
    meta: { title: "管理端首页", isNavigationMenu: false }
  },
  // Authentication 模块
  {
    path: "/manager/authentication/users",
    name: "Users",
    component: () => import("@/shared/components/modules/authentication/users.vue"),
    meta: { title: "用户管理", isNavigationMenu: false }
  },
  {
    path: "/manager/authentication/roles",
    name: "Roles",
    component: () => import("@/shared/components/modules/authentication/roles.vue"),
    meta: { title: "角色管理", isNavigationMenu: false }
  },
  {
    path: "/manager/authentication/userroles",
    name: "UserRoles",
    component: () => import("@/shared/components/modules/authentication/userroles.vue"),
    meta: { title: "用户角色管理", isNavigationMenu: false }
  },
  // Product 模块
  {
    path: "/manager/product/products",
    name: "Products",
    component: () => import("@/shared/components/modules/product/products.vue"),
    meta: { title: "商品管理", isNavigationMenu: false }
  },
  {
    path: "/manager/product/brands",
    name: "Brands",
    component: () => import("@/shared/components/modules/product/brands.vue"),
    meta: { title: "品牌管理", isNavigationMenu: false }
  },
  {
    path: "/manager/product/productcategory",
    name: "ProductCategory",
    component: () => import("@/shared/components/modules/product/productcategory.vue"),
    meta: { title: "商品分类管理", isNavigationMenu: false }
  },
  // Order 模块
  {
    path: "/manager/order/orders",
    name: "Orders",
    component: () => import("@/shared/components/modules/order/orders.vue"),
    meta: { title: "订单管理", isNavigationMenu: false }
  },
  {
    path: "/manager/order/orderitems",
    name: "OrderItems",
    component: () => import("@/shared/components/modules/order/orderitems.vue"),
    meta: { title: "订单项管理", isNavigationMenu: false }
  },
  // Cart 模块
  {
    path: "/manager/cart",
    name: "Cart",
    component: () => import("@/shared/components/modules/cart/cart.vue"),
    meta: { title: "购物车管理", isNavigationMenu: false }
  },
  // Secondkill 模块
  {
    path: "/manager/secondkill/session",
    name: "Session",
    component: () => import("@/shared/components/modules/secondkill/session.vue"),
    meta: { title: "秒杀场次管理", isNavigationMenu: false }
  },
  {
    path: "/manager/secondkill/sku",
    name: "Sku",
    component: () => import("@/shared/components/modules/secondkill/sku.vue"),
    meta: { title: "秒杀商品管理", isNavigationMenu: false }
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
