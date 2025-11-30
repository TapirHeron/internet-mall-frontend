import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import httpService from '@/config/http.ts'

const app = createApp(App)

app.use(createPinia())
app.use(router)
// app.config.globalProperties.$http = httpService
app.mount('#app')
