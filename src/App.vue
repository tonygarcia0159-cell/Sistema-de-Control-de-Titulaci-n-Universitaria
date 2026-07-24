<template>
  <div v-if="!store.estaAutenticado">
    <router-view />
  </div>
  <div v-else id="app-layout">
    <aside class="sidebar" :class="{ open: sidebarOpen }">
      <div class="sidebar-header">
        <span class="sidebar-icon">🎓</span>
        <h3>Sistema de Titulación</h3>
      </div>
      <nav class="sidebar-nav">
        <router-link v-if="store.esAdmin" to="/dashboard" class="nav-item">
          <span class="nav-icon">📊</span> Dashboard
        </router-link>
        <router-link v-if="store.esAdmin" to="/admin" class="nav-item">
          <span class="nav-icon">👥</span> Administración
        </router-link>
        <router-link v-if="store.esAdmin" to="/registro" class="nav-item">
          <span class="nav-icon">📝</span> Registrar Proyecto
        </router-link>
        <router-link v-if="store.esAdmin" to="/reportes" class="nav-item">
          <span class="nav-icon">📈</span> Reportes
        </router-link>

        <router-link v-if="store.esTutor" to="/tutor" class="nav-item">
          <span class="nav-icon">👨‍🏫</span> Panel Tutor
        </router-link>
        <router-link v-if="store.esTutor" to="/avances" class="nav-item">
          <span class="nav-icon">📋</span> Avances
        </router-link>

        <router-link v-if="store.esEstudiante" to="/estudiante" class="nav-item">
          <span class="nav-icon">🎒</span> Panel Estudiante
        </router-link>
      </nav>
      <div class="sidebar-footer">
        <a class="nav-item logout" @click.prevent="logout" href="#">
          <span class="nav-icon">🚪</span> Cerrar sesión
        </a>
      </div>
    </aside>

    <main class="main-content">
      <header class="top-header">
        <button class="menu-toggle" @click="sidebarOpen = !sidebarOpen">☰</button>
        <h2>{{ pageTitle }}</h2>
        <div class="header-user">
          <span>{{ roleIcon }} {{ roleLabel }}</span>
        </div>
      </header>
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useTitulacionStore } from './stores/titulacionStore'

const store = useTitulacionStore()
const router = useRouter()
const route = useRoute()

const sidebarOpen = ref(false)

const roleIcon = computed(() => {
  if (store.esAdmin) return '👤'
  if (store.esTutor) return '👨‍🏫'
  return '🎒'
})

const roleLabel = computed(() => {
  if (store.esAdmin) return 'Admin'
  if (store.esTutor) return 'Tutor'
  return 'Estudiante'
})

const pageTitle = computed(() => {
  const map = {
    Dashboard: 'Dashboard Principal',
    Admin: 'Panel de Administración',
    Estudiante: 'Panel del Estudiante',
    Tutor: 'Panel del Tutor',
    Avances: 'Seguimiento de Avances',
    Registro: 'Registro de Proyecto',
    Reportes: 'Reportes',
  }
  return map[route.name] || 'Sistema de Titulación'
})

function logout() {
  store.cerrarSesion()
  router.push('/login')
}
</script>
