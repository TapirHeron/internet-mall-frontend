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
    path: "/admin-login",
    component: () => import("@/apps/manager/views/AdminLogin.vue"),
    meta: { title: "登录", isNavigationMenu: false }
  },
  {
    path: "/user",
    component: () => import("@/shared/components/views/Layout.vue"),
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
      },
      {
        path: "profile",
        name: "UserProfile",
        component: () => import("@/apps/user/views/UserProfile.vue"),
        meta: { title: "个人中心", isNavigationMenu: false }
      },
      {
        path: "product/products",
        component: () => import("@/apps/mall/views/products.vue"),
        meta: { title: "商品列表", isNavigationMenu: false }
      },
      {
        path: "cart",
        component: () => import("@/apps/mall/views/cart.vue"),
        meta: { title: "购物车", isNavigationMenu: false }
      },
      {
        path: "info",
        component: () => import("@/apps/user/views/UserInfo.vue"),
        meta: { title: "用户信息", isNavigationMenu: false }
      },
      {
        path: "orders",
        component: () => import("@/apps/user/views/MyOrders.vue"),
        meta: { title: "我的订单", isNavigationMenu: false }
      },
      {
        path: "payorder",
        component: () => import("@/apps/user/views/PayOrder.vue"),
        meta: { title: "订单支付", isNavigationMenu: false }
      },
      {
        path: "mall/detail/:productId",
        name: "ProductDetail",
        component: () => import("@/apps/mall/detail/ProductDetail.vue"),
        meta: { title: "商品详情", isNavigationMenu: false }
      }
    ]
  },
  {
    path: "/manager",
    component: () => import("@/shared/components/views/NavLayout.vue"),
    meta: { title: "管理端", isNavigationMenu: false },
    children: [
      {
        path: "",
        name: "ManagerHome",
        component: () => import("@/apps/manager/views/Home.vue"),
        meta: { title: "管理端首页" }
      },
      // Authentication 模块
      {
        path: "authentication/users",
        name: "Users",
        component: () => import("@/shared/components/modules/authentication/users.vue")
      },
      {
        path: "authentication/roles",
        name: "Roles",
        component: () => import("@/shared/components/modules/authentication/roles.vue")
      },
      {
        path: "authentication/userroles",
        name: "UserRoles",
        component: () => import("@/shared/components/modules/authentication/userroles.vue")
      },
      // Product 模块

      {
        path: "product/products",
        name: "Products",
        component: () => import("@/shared/components/modules/product/products.vue")
      },
      {
        path: "product/brands",
        name: "Brands",
        component: () => import("@/shared/components/modules/product/brands.vue")
      },
      {
        path: "product/productcategory",
        name: "ProductCategory",
        component: () => import("@/shared/components/modules/product/productcategory.vue")
      },
      // Order 模块
      {
        path: "order/orders",
        name: "Orders",
        component: () => import("@/shared/components/modules/order/orders.vue")
      },
      {
        path: "order/orderitems",
        name: "OrderItems",
        component: () => import("@/shared/components/modules/order/orderitems.vue")
      },
      // Cart 模块
      {
        path: "cart",
        name: "Cart",
        component: () => import("@/shared/components/modules/cart/cart.vue")
      },
      // Secondkill 模块
      {
        path: "secondkill/session",
        name: "Session",
        component: () => import("@/shared/components/modules/secondkill/session.vue")
      },
      {
        path: "secondkill/sku",
        name: "Sku",
        component: () => import("@/shared/components/modules/secondkill/sku.vue")
      }
    ]
  },

  {
    path: "/error",
    name: "error",
    component: () => import("@shared/components/views/Error.vue"),
    meta: { title: "错误页面", isNavigationMenu: false }
  },
  {
    path: "/:path(.*)*",
    redirect: { path: "/error", query: { to: 404 }, replace: true },
    meta: { isNavigationMenu: false }
  }
];

export default routes;
