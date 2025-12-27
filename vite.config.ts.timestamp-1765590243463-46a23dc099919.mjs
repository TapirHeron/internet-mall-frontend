// vite.config.ts
import vue from "file:///F:/%E4%BA%92%E8%81%94%E7%BD%91%E9%A1%B9%E7%9B%AE/mall-practice-frontend/node_modules/@vitejs/plugin-vue/dist/index.mjs";
import { resolve } from "path";
import { defineConfig, loadEnv } from "file:///F:/%E4%BA%92%E8%81%94%E7%BD%91%E9%A1%B9%E7%9B%AE/mall-practice-frontend/node_modules/vite/dist/node/index.js";
import { createHtmlPlugin } from "file:///F:/%E4%BA%92%E8%81%94%E7%BD%91%E9%A1%B9%E7%9B%AE/mall-practice-frontend/node_modules/vite-plugin-html/dist/index.mjs";
import tsconfigPaths from "file:///F:/%E4%BA%92%E8%81%94%E7%BD%91%E9%A1%B9%E7%9B%AE/mall-practice-frontend/node_modules/vite-tsconfig-paths/dist/index.mjs";
import { createSvgIconsPlugin } from "file:///F:/%E4%BA%92%E8%81%94%E7%BD%91%E9%A1%B9%E7%9B%AE/mall-practice-frontend/node_modules/vite-plugin-svg-icons/dist/index.mjs";
var __vite_injected_original_dirname = "F:\\\u4E92\u8054\u7F51\u9879\u76EE\\mall-practice-frontend";
var vite_config_default = (config) => {
  const mode = config.mode;
  return defineConfig({
    base: "./",
    plugins: [
      vue(),
      createHtmlPlugin({
        minify: true,
        inject: {
          data: {
            apiURL: loadEnv(mode, process.cwd()).VITE_APP_API,
            title: ""
          },
          tags: [
            {
              injectTo: "body-prepend",
              tag: "div",
              attrs: {
                id: "tag"
              }
            }
          ]
        }
      }),
      tsconfigPaths(),
      createSvgIconsPlugin({
        iconDirs: [resolve(__vite_injected_original_dirname, "src/assets/icons/svg")],
        symbolId: "icon-[dir]-[name]"
      })
    ],
    build: {
      chunkSizeWarningLimit: 1024,
      commonjsOptions: {
        include: /node_modules|lib/
      },
      rollupOptions: {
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
        // 配置别名
        "@": resolve(__vite_injected_original_dirname, "./src"),
        "@shared": resolve(__vite_injected_original_dirname, "./src/shared"),
        "@manager": resolve(__vite_injected_original_dirname, "./src/apps/manager"),
        "@main": resolve(__vite_injected_original_dirname, "./src/apps/main"),
        "@user": resolve(__vite_injected_original_dirname, "./src/apps/user")
      }
    },
    server: {
      open: false,
      // 自动启动浏览器
      host: "localhost",
      // localhost
      port: 1e4,
      // 端口号
      hmr: { overlay: false }
    }
  });
};
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJGOlxcXFxcdTRFOTJcdTgwNTRcdTdGNTFcdTk4NzlcdTc2RUVcXFxcbWFsbC1wcmFjdGljZS1mcm9udGVuZFwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiRjpcXFxcXHU0RTkyXHU4MDU0XHU3RjUxXHU5ODc5XHU3NkVFXFxcXG1hbGwtcHJhY3RpY2UtZnJvbnRlbmRcXFxcdml0ZS5jb25maWcudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0Y6LyVFNCVCQSU5MiVFOCU4MSU5NCVFNyVCRCU5MSVFOSVBMSVCOSVFNyU5QiVBRS9tYWxsLXByYWN0aWNlLWZyb250ZW5kL3ZpdGUuY29uZmlnLnRzXCI7aW1wb3J0IHZ1ZSBmcm9tIFwiQHZpdGVqcy9wbHVnaW4tdnVlXCI7XG5pbXBvcnQgeyByZXNvbHZlIH0gZnJvbSBcInBhdGhcIjtcbmltcG9ydCB7IGRlZmluZUNvbmZpZywgbG9hZEVudiwgVXNlckNvbmZpZywgVXNlckNvbmZpZ0V4cG9ydCB9IGZyb20gXCJ2aXRlXCI7XG5pbXBvcnQgeyBjcmVhdGVIdG1sUGx1Z2luIH0gZnJvbSBcInZpdGUtcGx1Z2luLWh0bWxcIjtcbmltcG9ydCB0c2NvbmZpZ1BhdGhzIGZyb20gXCJ2aXRlLXRzY29uZmlnLXBhdGhzXCI7XG5pbXBvcnQgeyBjcmVhdGVTdmdJY29uc1BsdWdpbiB9IGZyb20gXCJ2aXRlLXBsdWdpbi1zdmctaWNvbnNcIjtcblxuZXhwb3J0IGRlZmF1bHQgKGNvbmZpZzogVXNlckNvbmZpZyk6IFVzZXJDb25maWdFeHBvcnQgPT4ge1xuICBjb25zdCBtb2RlID0gY29uZmlnLm1vZGUgYXMgc3RyaW5nO1xuICByZXR1cm4gZGVmaW5lQ29uZmlnKHtcbiAgICBiYXNlOiBcIi4vXCIsXG4gICAgcGx1Z2luczogW1xuICAgICAgdnVlKCksXG4gICAgICBjcmVhdGVIdG1sUGx1Z2luKHtcbiAgICAgICAgbWluaWZ5OiB0cnVlLFxuICAgICAgICBpbmplY3Q6IHtcbiAgICAgICAgICBkYXRhOiB7XG4gICAgICAgICAgICBhcGlVUkw6IGxvYWRFbnYobW9kZSwgcHJvY2Vzcy5jd2QoKSkuVklURV9BUFBfQVBJLFxuICAgICAgICAgICAgdGl0bGU6IFwiXCJcbiAgICAgICAgICB9LFxuICAgICAgICAgIHRhZ3M6IFtcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgaW5qZWN0VG86ICdib2R5LXByZXBlbmQnLFxuICAgICAgICAgICAgICB0YWc6ICdkaXYnLFxuICAgICAgICAgICAgICBhdHRyczoge1xuICAgICAgICAgICAgICAgIGlkOiAndGFnJ1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgXVxuICAgICAgICB9XG4gICAgICB9KSxcbiAgICAgIHRzY29uZmlnUGF0aHMoKSxcbiAgICAgIGNyZWF0ZVN2Z0ljb25zUGx1Z2luKHtcbiAgICAgICAgaWNvbkRpcnM6IFtyZXNvbHZlKF9fZGlybmFtZSwgXCJzcmMvYXNzZXRzL2ljb25zL3N2Z1wiKV0sXG4gICAgICAgIHN5bWJvbElkOiBcImljb24tW2Rpcl0tW25hbWVdXCJcbiAgICAgIH0pXG4gICAgXSxcbiAgICBidWlsZDoge1xuICAgICAgY2h1bmtTaXplV2FybmluZ0xpbWl0OiAxMDI0LFxuICAgICAgY29tbW9uanNPcHRpb25zOiB7XG4gICAgICAgIGluY2x1ZGU6IC9ub2RlX21vZHVsZXN8bGliL1xuICAgICAgfSxcbiAgICAgIHJvbGx1cE9wdGlvbnM6IHtcbiAgICAgICAgb3V0cHV0OiB7XG4gICAgICAgICAgbWFudWFsQ2h1bmtzOiB7XG4gICAgICAgICAgICBsb2Rhc2g6IFtcImxvZGFzaFwiXSxcbiAgICAgICAgICAgIHZsaWI6IFtcInZ1ZVwiLCBcInZ1ZS1yb3V0ZXJcIiwgXCJlbGVtZW50LXBsdXNcIl1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9LFxuICAgIHJlc29sdmU6IHtcbiAgICAgIGFsaWFzOiB7XG4gICAgICAgIC8vIFx1OTE0RFx1N0Y2RVx1NTIyQlx1NTQwRFxuICAgICAgICBcIkBcIjogcmVzb2x2ZShfX2Rpcm5hbWUsIFwiLi9zcmNcIiksXG4gICAgICAgIFwiQHNoYXJlZFwiOiByZXNvbHZlKF9fZGlybmFtZSwgXCIuL3NyYy9zaGFyZWRcIiksXG4gICAgICAgIFwiQG1hbmFnZXJcIjogcmVzb2x2ZShfX2Rpcm5hbWUsIFwiLi9zcmMvYXBwcy9tYW5hZ2VyXCIpLFxuICAgICAgICBcIkBtYWluXCI6IHJlc29sdmUoX19kaXJuYW1lLCBcIi4vc3JjL2FwcHMvbWFpblwiKSxcbiAgICAgICAgXCJAdXNlclwiOiByZXNvbHZlKF9fZGlybmFtZSwgXCIuL3NyYy9hcHBzL3VzZXJcIilcbiAgICAgIH1cbiAgICB9LFxuICAgIHNlcnZlcjoge1xuICAgICAgb3BlbjogZmFsc2UsIC8vIFx1ODFFQVx1NTJBOFx1NTQyRlx1NTJBOFx1NkQ0Rlx1ODlDOFx1NTY2OFxuICAgICAgaG9zdDogXCJsb2NhbGhvc3RcIiwgLy8gbG9jYWxob3N0XG4gICAgICBwb3J0OiAxMDAwMCwgLy8gXHU3QUVGXHU1M0UzXHU1M0Y3XG4gICAgICBobXI6IHsgb3ZlcmxheTogZmFsc2UgfVxuICAgIH1cbiAgfSk7XG59O1xuIl0sCiAgIm1hcHBpbmdzIjogIjtBQUE2VCxPQUFPLFNBQVM7QUFDN1UsU0FBUyxlQUFlO0FBQ3hCLFNBQVMsY0FBYyxlQUE2QztBQUNwRSxTQUFTLHdCQUF3QjtBQUNqQyxPQUFPLG1CQUFtQjtBQUMxQixTQUFTLDRCQUE0QjtBQUxyQyxJQUFNLG1DQUFtQztBQU96QyxJQUFPLHNCQUFRLENBQUMsV0FBeUM7QUFDdkQsUUFBTSxPQUFPLE9BQU87QUFDcEIsU0FBTyxhQUFhO0FBQUEsSUFDbEIsTUFBTTtBQUFBLElBQ04sU0FBUztBQUFBLE1BQ1AsSUFBSTtBQUFBLE1BQ0osaUJBQWlCO0FBQUEsUUFDZixRQUFRO0FBQUEsUUFDUixRQUFRO0FBQUEsVUFDTixNQUFNO0FBQUEsWUFDSixRQUFRLFFBQVEsTUFBTSxRQUFRLElBQUksQ0FBQyxFQUFFO0FBQUEsWUFDckMsT0FBTztBQUFBLFVBQ1Q7QUFBQSxVQUNBLE1BQU07QUFBQSxZQUNKO0FBQUEsY0FDRSxVQUFVO0FBQUEsY0FDVixLQUFLO0FBQUEsY0FDTCxPQUFPO0FBQUEsZ0JBQ0wsSUFBSTtBQUFBLGNBQ047QUFBQSxZQUNGO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGLENBQUM7QUFBQSxNQUNELGNBQWM7QUFBQSxNQUNkLHFCQUFxQjtBQUFBLFFBQ25CLFVBQVUsQ0FBQyxRQUFRLGtDQUFXLHNCQUFzQixDQUFDO0FBQUEsUUFDckQsVUFBVTtBQUFBLE1BQ1osQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUNBLE9BQU87QUFBQSxNQUNMLHVCQUF1QjtBQUFBLE1BQ3ZCLGlCQUFpQjtBQUFBLFFBQ2YsU0FBUztBQUFBLE1BQ1g7QUFBQSxNQUNBLGVBQWU7QUFBQSxRQUNiLFFBQVE7QUFBQSxVQUNOLGNBQWM7QUFBQSxZQUNaLFFBQVEsQ0FBQyxRQUFRO0FBQUEsWUFDakIsTUFBTSxDQUFDLE9BQU8sY0FBYyxjQUFjO0FBQUEsVUFDNUM7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBLFNBQVM7QUFBQSxNQUNQLE9BQU87QUFBQTtBQUFBLFFBRUwsS0FBSyxRQUFRLGtDQUFXLE9BQU87QUFBQSxRQUMvQixXQUFXLFFBQVEsa0NBQVcsY0FBYztBQUFBLFFBQzVDLFlBQVksUUFBUSxrQ0FBVyxvQkFBb0I7QUFBQSxRQUNuRCxTQUFTLFFBQVEsa0NBQVcsaUJBQWlCO0FBQUEsUUFDN0MsU0FBUyxRQUFRLGtDQUFXLGlCQUFpQjtBQUFBLE1BQy9DO0FBQUEsSUFDRjtBQUFBLElBQ0EsUUFBUTtBQUFBLE1BQ04sTUFBTTtBQUFBO0FBQUEsTUFDTixNQUFNO0FBQUE7QUFBQSxNQUNOLE1BQU07QUFBQTtBQUFBLE1BQ04sS0FBSyxFQUFFLFNBQVMsTUFBTTtBQUFBLElBQ3hCO0FBQUEsRUFDRixDQUFDO0FBQ0g7IiwKICAibmFtZXMiOiBbXQp9Cg==
