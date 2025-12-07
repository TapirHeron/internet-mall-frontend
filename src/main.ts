import "../public/icons/iconfont/iconfont.js";
import "element-plus/theme-chalk/display.css";
import "element-plus/theme-chalk/index.css";
import locale from "element-plus/es/locale/lang/zh-cn";
import * as ElementPlusIcons from "@element-plus/icons-vue";
import 'element-plus/dist/index.css'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import "virtual:svg-icons-register";
import App from './App.vue'
import router from './router/router'


const app = createApp(App);
Object.keys(ElementPlusIcons).forEach((iconName) => {
  app.component(iconName, ElementPlusIcons[iconName as keyof typeof ElementPlusIcons]);
});

app.use(createPinia())
  .use(router)
  .use(ElementPlus, { size: "default", locale: locale })
  .mount("#app");
app.use(ElementPlus)
