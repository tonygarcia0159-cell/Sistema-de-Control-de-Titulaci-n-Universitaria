import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { useTitulacionStore } from './stores/titulacionStore'
import './assets/main.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

const store = useTitulacionStore()
store.inicializar()

window.addEventListener('storage', (e) => {
  if (['projects', 'users', 'periods', 'activities'].includes(e.key)) {
    store.cargarDesdeStorage()
  }
})

app.mount('#app')
