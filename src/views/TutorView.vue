<template>
  <div>
    <section class="card">
      <div class="card-header-with-filter">
        <h3>👥 Mis Estudiantes Asignados</h3>
        <input type="search" v-model="search" class="filter-input" placeholder="🔍 Buscar estudiante o proyecto...">
      </div>
      <table class="simple-table">
        <thead>
          <tr><th>Estudiante</th><th>Proyecto</th><th>Estado</th><th>Último Avance</th><th>Acción</th></tr>
        </thead>
        <tbody>
          <tr v-if="filteredProjects.length === 0">
            <td colspan="5">No existen proyectos registrados.</td>
          </tr>
          <tr v-for="p in filteredProjects" :key="p.id">
            <td>{{ p.nombre }}</td>
            <td>{{ p.tema }}</td>
            <td><span :class="'badge ' + badgeClass(p.estado)">{{ p.estado }}</span></td>
            <td>{{ lastAdvanceDate(p) }}</td>
            <td>
              <button class="btn btn-sm btn-primary" @click="goToAvances(p.id)">Revisar</button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useTitulacionStore } from '../stores/titulacionStore'
import { badgeClass, formatDateShort, getProjectLastAdvanceDate } from '../utils/helpers'

const store = useTitulacionStore()
const router = useRouter()

const search = ref('')

const filteredProjects = computed(() => {
  let list = store.proyectosFiltradosTutor
  const s = search.value.toLowerCase().trim()
  if (s) {
    list = list.filter(p => p.nombre.toLowerCase().includes(s) || p.tema.toLowerCase().includes(s))
  }
  return list
})

function lastAdvanceDate(project) {
  const last = getProjectLastAdvanceDate(project)
  return last ? formatDateShort(last) : 'Sin entregas'
}

function goToAvances(projectId) {
  router.push(`/avances/${projectId}`)
}
</script>
