# 前端项目重构状态

## ✅ 已完成

1. **创建共享资源目录 (shared/)**
   - ✅ `shared/config/http.ts` - HTTP 配置
   - ✅ `shared/composables/useHttp.ts` - HTTP 组合式函数
   - ✅ `shared/utils/auth.ts` - 权限工具
   - ✅ `shared/utils/dateFormat.ts` - 日期格式化工具
   - ✅ `shared/assets/main.css` - 主样式文件
   - ✅ `shared/assets/base.css` - 基础样式

2. **创建 Manager 应用基础结构**
   - ✅ `apps/manager/main.ts` - 入口文件
   - ✅ `apps/manager/App.vue` - 主组件（带下拉菜单）
   - ✅ `apps/manager/router/index.ts` - 路由配置
   - ✅ `apps/manager/views/Home.vue` - 首页

3. **更新所有组件导入路径**
   - ✅ 所有 `@/utils/*` → `@shared/utils/*`
   - ✅ 所有 `@/config/*` → `@shared/config/*`
   - ✅ 所有 `@manager/composables/*` → `@shared/composables/*`
   - ✅ 所有 `@/composables/*` → `@shared/composables/*`

4. **更新配置文件**
   - ✅ `vite.config.ts` - 添加 `@shared`, `@admin`, `@manager`, `@user` 别名
   - ✅ `tsconfig.json` - 更新路径映射
   - ✅ `manager.html` - 更新入口文件路径

## ⏳ 进行中

1. **迁移组件到 apps/manager/components/**
   - 需要将 `src/components/modules/*` 复制到 `apps/manager/components/modules/*`
   - 或者更新路由配置，使其指向 `src/components/modules/*`（临时方案）

2. **创建 Admin 应用**
   - 需要迁移 `src/layout/*`, `src/views/*` 等文件到 `apps/admin/`
   - 创建 `apps/admin/main.ts` 和 `apps/admin/App.vue`

3. **创建 User 应用**
   - 需要迁移 `src/pages/user/*` 到 `apps/user/`
   - 创建 `apps/user/main.ts` 和 `apps/user/App.vue`

## 📝 下一步操作

### 方案 A：快速方案（推荐）
保持组件在 `src/components/modules/`，更新路由配置指向这些组件。这样可以快速完成重构，组件位置稍后可以再调整。

### 方案 B：完整迁移
将所有组件复制到 `apps/manager/components/modules/`，然后删除旧的 `src/components/modules/` 目录。

## 当前文件结构

```
src/
├── apps/
│   ├── manager/          ✅ 已创建基础结构
│   │   ├── main.ts
│   │   ├── App.vue
│   │   ├── router/
│   │   └── views/
│   ├── admin/            ⏳ 待创建
│   └── user/             ⏳ 待创建
├── shared/               ✅ 已创建
│   ├── config/
│   ├── composables/
│   ├── utils/
│   └── assets/
└── components/           ⚠️ 需要迁移或更新路由
    └── modules/
```

## 建议

由于组件文件较多，建议采用**方案 A**：
1. 先更新路由配置，使其指向 `src/components/modules/*`
2. 确保应用可以正常运行
3. 后续再逐步迁移组件到 `apps/manager/components/`

这样可以快速完成重构，同时保持代码的可运行性。

