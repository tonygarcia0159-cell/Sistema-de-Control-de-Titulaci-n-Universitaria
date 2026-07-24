<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-logo">
        <div class="logo-icon">🎓</div>
        <h2>Universidad</h2>
        <p>Sistema de Registro y Control<br>de Trabajos de Titulación</p>
      </div>
      <form class="login-form" @submit.prevent="login">
        <h3>Iniciar Sesión</h3>
        <p v-if="errorMsg" style="color:#ef4444;text-align:center;margin-bottom:12px;font-size:13px;background:#fef2f2;padding:8px 12px;border-radius:8px;">{{ errorMsg }}</p>
        <div class="form-group">
          <label for="email">Correo electrónico</label>
          <input type="email" id="email" v-model="email" @input="errorMsg=''" placeholder="ejemplo@universidad.edu" required>
        </div>
        <div class="form-group">
          <label for="password">Contraseña</label>
          <input type="password" id="password" v-model="password" @input="errorMsg=''" placeholder="••••••••" required>
        </div>
        <button type="submit" class="btn btn-primary btn-block">Ingresar</button>
      </form>

      <details style="margin-top:20px;cursor:pointer;font-size:13px;color:var(--gris-texto);">
        <summary style="font-weight:600;">📋 Credenciales de prueba</summary>
        <div style="margin-top:10px;background:#f8f9fa;padding:12px;border-radius:8px;font-size:12px;line-height:1.8;">
          <div v-for="cred in credenciales" :key="cred.correo">
            <strong>{{ cred.rol }}:</strong> {{ cred.correo }} / <em>cualquier contraseña</em>
          </div>
        </div>
      </details>

      <p class="login-footer">© 2025 Universidad - Proyecto de Titulación</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useTitulacionStore } from '../stores/titulacionStore'

const store = useTitulacionStore()
const router = useRouter()

const email = ref('')
const password = ref('')
const errorMsg = ref('')

const credenciales = computed(() =>
  store.usuarios
    .filter(u => u.estado === 'Activo')
    .map(u => ({ correo: u.correo, rol: u.rol }))
)

function login() {
  errorMsg.value = ''
  const emailVal = email.value.trim()
  const passVal = password.value.trim()

  if (!emailVal || !passVal) {
    errorMsg.value = 'Complete todos los campos.'
    return
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
    errorMsg.value = 'El formato del correo no es válido.'
    return
  }
  if (passVal.length < 4) {
    errorMsg.value = 'La contraseña debe tener al menos 4 caracteres.'
    return
  }

  const result = store.iniciarSesion(emailVal, passVal)
  if (result.error) {
    errorMsg.value = result.error
    return
  }
  const routes = { admin: '/dashboard', tutor: '/tutor', estudiante: '/estudiante' }
  router.push(routes[result.role])
}
</script>
