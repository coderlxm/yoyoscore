import './assets/main.css'
import 'normalize.css';
import 'virtual:uno.css'
// Template components get their styles from VantResolver. These two APIs open overlays from JavaScript.
import 'vant/es/toast/style'
import 'vant/es/dialog/style'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(createPinia().use(piniaPluginPersistedstate))
app.use(router)

app.mount('#app')
