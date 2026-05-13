import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import './style/light-theme.css'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import App from './App.vue'
import router from './router'
import { initDB } from './db/index.js'

async function bootstrap() {
  await initDB()
  const app = createApp(App)
  const pinia = createPinia()
  app.use(pinia)
  app.use(router)
  app.use(ElementPlus, { locale: zhCn })

  for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    app.component(key, component)
  }

  // Initialize auth (validates stored token with backend)
  const { useAuthStore } = await import('./stores/auth.js')
  const authStore = useAuthStore(pinia)
  await authStore.initAuth()

  app.mount('#app')
}

bootstrap()
