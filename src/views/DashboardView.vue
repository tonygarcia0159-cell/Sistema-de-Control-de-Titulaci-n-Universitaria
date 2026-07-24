<template>
  <div>
    <section class="stats-cards">
      <div class="stat-card">
        <div class="stat-icon">📄</div>
        <div class="stat-info">
          <h4>Total Registrados</h4>
          <p class="stat-number">{{ stats.total }}</p>
        </div>
      </div>
      <div class="stat-card stat-approved">
        <div class="stat-icon">✅</div>
        <div class="stat-info">
          <h4>Aprobados</h4>
          <p class="stat-number">{{ stats.approved }}</p>
        </div>
      </div>
      <div class="stat-card stat-pending">
        <div class="stat-icon">⏳</div>
        <div class="stat-info">
          <h4>Pendientes</h4>
          <p class="stat-number">{{ stats.review }}</p>
        </div>
      </div>
      <div class="stat-card stat-rejected">
        <div class="stat-icon">❌</div>
        <div class="stat-info">
          <h4>Rechazados</h4>
          <p class="stat-number">{{ stats.rejected }}</p>
        </div>
      </div>
    </section>

    <section class="card">
      <h3>📅 Actividad Reciente</h3>
      <table class="simple-table">
        <thead>
          <tr><th>Estudiante</th><th>Acción</th><th>Fecha</th></tr>
        </thead>
        <tbody>
          <tr v-if="store.actividadesRecientes.length === 0">
            <td colspan="3">No existen actividades recientes.</td>
          </tr>
          <tr v-for="a in store.actividadesRecientes" :key="a.date + a.student + a.action">
            <td>{{ a.student }}</td>
            <td>{{ a.action }}</td>
            <td>{{ a.date }}</td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>

<script setup>
import { useTitulacionStore } from '../stores/titulacionStore'
import { computed } from 'vue'

const store = useTitulacionStore()

const stats = computed(() => store.statsDashboard)
</script>
