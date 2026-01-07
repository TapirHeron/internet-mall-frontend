# 前端项目重构迁移指南

## 新目录结构

```
src/
├── apps/                    # 应用入口（三个独立应用）
│   ├── admin/              # 主管理后台（原 src/ 的主要部分）
│   │   ├── main.ts
│   │   ├── App.vue
│   │   ├── router/
│   │   ├── views/
│   │   └── layout/
│   ├── manager/            # 商城管理后台（原 src/pages/manager/src/）
│   │   ├── main.ts
│   │   ├── App.vue
│   │   ├── router/
│   │   ├── views/
│   │   └── components/
│   └── user/               # 用户端（原 src/pages/user/）
│       ├── main.ts
│       ├── App.vue
│       ├── router/
│       └── views/
├── shared/                  # 共享资源
│   ├── components/         # 共享组件（ren-*, wang-editor等）
│   ├── utils/              # 共享工具函数
│   ├── config/             # 共享配置（http等）
│   ├── composables/        # 共享组合式函数
│   ├── types/              # TypeScript类型定义
│   ├── constants/          # 常量定义
│   ├── service/            # 共享服务
│   └── stores/             # 共享状态管理
└── assets/                 # 静态资源（图片、样式、图标等）
```

## 导入路径映射

### 旧路径 → 新路径d

#### Manager应用（商城管理后台）
- `@/composables/useHttp` → `@/shared/composables/useHttp`
- `@/config/http` → `@/shared/config/http`
- `@/utils/auth` → `@/shared/utils/auth`
- `@/utils/dateFormat` → `@/shared/utils/dateFormat`
- `@/components/modules/*` → `@manager/components/modules/*` (应用内组件)
- `@/views/Home` → `@manager/views/Home`

#### Admin应用（主管理后台）
- `@/layout/*` → `@/admin/layout/*`
- `@/views/*` → `@/admin/views/*`
- `@/components/*` → `@/shared/components/*` (共享组件) 或 `@admin/components/*` (应用内组件)
- `@/config/*` → `@/shared/config/*`
- `@/utils/*` → `@/shared/utils/*`

#### User应用（用户端）
- `@/views/*` → `@/user/views/*`
- `@/config/*` → `@/shared/config/*`
- `@/utils/*` → `@/shared/utils/*`

## 需要更新的配置文件

1. `vite.config.ts` - 更新别名配置
2. `tsconfig.json` - 更新路径映射
3. `index.html` - 更新入口文件路径
4. `manager.html` - 更新入口文件路径
5. `user.html` - 更新入口文件路径

## 迁移步骤

1. ✅ 创建 shared/ 目录并迁移共享资源
2. ✅ 创建 apps/manager/ 目录结构
3. ⏳ 迁移 manager 应用的所有组件
4. ⏳ 更新所有导入路径
5. ⏳ 迁移 admin 应用
6. ⏳ 迁移 user 应用
7. ⏳ 更新配置文件
8. ⏳ 测试验证

