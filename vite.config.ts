import vue from "@vitejs/plugin-vue";
import { resolve } from "path";
import { defineConfig, loadEnv } from "vite";
import { createHtmlPlugin } from "vite-plugin-html";
import tsconfigPaths from "vite-tsconfig-paths";
import { createSvgIconsPlugin } from "vite-plugin-svg-icons";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());
  const apiURL = env.VITE_APP_API || "/api";

  return {
    base: "./",
    plugins: [
      vue(),
      createHtmlPlugin({
        minify: true,
        inject: {
          data: {
            apiURL,
            title: "91商城"
          }
        },
        pages: [
          {
            filename: 'index.html',
            template: 'index.html',
            injectOptions: {
              data: {
                apiURL: apiURL,
                title: "91商城"
              }
            }
          },
          {
            filename: 'user.html',
            template: 'user.html',
            injectOptions: {
              data: {
                apiURL: apiURL,
                title: "用户中心"
              }
            }
          },
          // 【新增】Manager 页面配置
          {
            filename: 'manager.html',
            template: 'manager.html',
            injectOptions: {
              data: {
                apiURL: apiURL,
                title: "后台管理系统"
              }
            }
          }
        ]
      }),
      tsconfigPaths(),
      createSvgIconsPlugin({
        iconDirs: [resolve(__dirname, "src/assets/icons/svg")],
        symbolId: "icon-[dir]-[name]"
      })
    ],
    build: {
      chunkSizeWarningLimit: 1024,
      commonjsOptions: {
        include: /node_modules|lib/
      },
      rollupOptions: {
        input: {
          main: resolve(process.cwd(), 'index.html'),
          user: resolve(process.cwd(), 'user.html'),
          // 【新增】Manager 打包入口
          manager: resolve(process.cwd(), 'manager.html')
        },
        output: {
          manualChunks: {
            lodash: ["lodash"],
            vlib: ["vue", "vue-router", "element-plus"]
          }
        }
      }
    },
    resolve: {
      alias: {
        "@": resolve(__dirname, "./src"),
        // 【新增】Manager 路径别名
        "@manager": resolve(__dirname, "./src/pages/manager")
      }
    },
    server: {
      open: false,
      host: "0.0.0.0",
      port: 8801,
      hmr: { overlay: false }
    }
  };
});