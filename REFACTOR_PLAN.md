# 前端项目重构计划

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
│   ├── types/              # TypeScript类型定义
│   ├── constants/          # 常量定义
│   ├── service/            # 共享服务
│   └── stores/             # 共享状态管理
└── assets/                 # 静态资源（图片、样式、图标等）
```

## 重构步骤

1. 创建新目录结构
2. 移动文件到新位置
3. 更新所有导入路径
4. 更新配置文件（vite.config.ts, tsconfig.json）
5. 更新入口文件（index.html, manager.html, user.html）

