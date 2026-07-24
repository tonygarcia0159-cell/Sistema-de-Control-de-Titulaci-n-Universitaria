<template>
  <div>
    <section v-if="store.proyectoActual" class="card">
      <h3>📄 Mi Proyecto de Titulación</h3>
      <div class="project-info">
        <p><strong>Tema:</strong> <span>{{ store.proyectoActual.tema }}</span></p>
        <p><strong>Tutor:</strong> <span>{{ store.proyectoActual.tutor }}</span></p>
        <p><strong>Periodo:</strong> <span>{{ store.proyectoActual.periodo }}</span></p>
        <p><strong>Modalidad:</strong> <span>{{ store.proyectoActual.modalidad || '—' }}</span></p>
        <p>
          <strong>Estado:</strong>
          <span :class="'badge ' + badgeClass(store.proyectoActual.estado)">{{ store.proyectoActual.estado }}</span>
        </p>
        <p><strong>Observaciones:</strong> <span>{{ store.proyectoActual.observaciones || 'Sin observaciones' }}</span></p>
      </div>
      <div class="progress-container">
        <p>Progreso general: <small>{{ activeSlotText }}</small></p>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: percent + '%' }">{{ percent }}%</div>
        </div>
      </div>
    </section>

    <section class="card">
      <h3>📤 Subir Avance</h3>
      <p class="form-hint">{{ uploadHint }}</p>
      <form class="simple-form" @submit.prevent="uploadAdvance">
        <div class="upload-form">
          <div class="form-group">
            <label>Avance asignado por el sistema</label>
            <input type="text" :value="slotLabel" readonly class="input-readonly">
          </div>
          <div class="form-group">
            <label>Nombre descriptivo del archivo (opcional)</label>
            <input type="text" v-model="customName" placeholder="Ej: Capítulo 3 - Desarrollo">
          </div>
          <div class="form-group">
            <label>Fecha límite de entrega (definida por el tutor)</label>
            <input type="text" :value="deadlineText" readonly class="input-readonly">
          </div>
          <div class="form-group">
            <label>Archivo PDF</label>
            <input type="file" ref="fileInput" accept=".pdf" @change="onFileChange">
          </div>
          <button type="submit" class="btn btn-primary" :disabled="!canUpload">📤 Subir avance</button>
        </div>
      </form>
    </section>

    <section class="card">
      <h3>📋 Historial de Entregas</h3>
      <table class="simple-table">
        <thead>
          <tr><th>Avance</th><th>Fecha</th><th>Archivo</th><th>Estado</th><th>Observación</th><th>Acciones</th></tr>
        </thead>
        <tbody>
          <tr v-if="historyRows.length === 0">
            <td colspan="6">Aún no ha enviado avances.</td>
          </tr>
          <tr v-for="row in historyRows" :key="row.entry.id">
            <td>{{ row.entry.label }}<br v-if="row.entry.customName && row.entry.customName !== row.entry.fileName"><small v-if="row.entry.customName && row.entry.customName !== row.entry.fileName">{{ row.entry.customName }}</small></td>
            <td>{{ formatDateShort(row.entry.submittedAt) }}</td>
            <td><a href="#" class="pdf-link" @click.prevent="openPdf(row.entry)">📄 {{ row.entry.fileName }}</a></td>
            <td><span :class="'badge ' + badgeClass(row.entry.status)">{{ row.entry.status }}</span></td>
            <td><span class="view-observation" @click="openObs(row.entry)">Ver observación</span></td>
            <td>
              <span v-if="canDelete(row)" class="text-muted">Plazo vencido</span>
              <button v-else-if="canDeleteRow(row)" type="button" class="btn btn-sm btn-danger" @click="deleteSubmission(row)">🗑️ Eliminar entrega</button>
              <span v-else>—</span>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <!-- PDF Modal -->
    <div class="pdf-modal" :class="{ show: pdfModal.show }">
      <div class="pdf-modal-content">
        <span class="close-modal" @click="pdfModal.show = false">&times;</span>
        <h2>{{ pdfModal.title }}</h2>
        <div class="fake-pdf">
          <div class="pdf-page">
            <h3>Vista previa del documento</h3>
            <p>Este es un ejemplo visual del documento entregado por el estudiante.</p>
            <p class="delivery-status">{{ pdfModal.deliveryLabel }}</p>
            <div class="teacher-comment">
              ✏ Corrección del tutor:
              <p>{{ pdfModal.observation }}</p>
            </div>
            <div class="pdf-status">Estado: <span>{{ pdfModal.status }}</span></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Observation Modal -->
    <div class="observation-modal" :class="{ show: obsModal.show }">
      <div class="observation-content">
        <span class="close-modal" @click="obsModal.show = false">&times;</span>
        <h3>Observación del Tutor</h3>
        <div class="observation-text">
          <p>{{ obsModal.message }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { useTitulacionStore } from '../stores/titulacionStore'
import {
  getActiveSlot, getProgressPercent, badgeClass,
  formatDateShort, canStudentDeleteSubmission,
  isDeadlineExpired,
} from '../utils/helpers'
import { TOTAL_ADVANCES } from '../utils/constants'

const store = useTitulacionStore()
const fileInput = ref(null)
const customName = ref('')
const selectedFile = ref(null)

const pdfModal = reactive({ show: false, title: '', observation: '', status: '', deliveryLabel: '' })
const obsModal = reactive({ show: false, message: '' })

const activeSlot = ref(null)

function updateActiveSlot() {
  if (store.proyectoActual) {
    activeSlot.value = getActiveSlot(store.proyectoActual)
  }
}
updateActiveSlot()

const percent = computed(() => store.proyectoActual ? getProgressPercent(store.proyectoActual) : 0)

const activeSlotText = computed(() => {
  if (!activeSlot.value) return '—'
  return `Avance ${activeSlot.value.slot.number} de ${TOTAL_ADVANCES}`
})

const slotLabel = computed(() => {
  if (!activeSlot.value) return 'Todos los avances completados'
  const s = activeSlot.value
  return s.mode === 'correction' ? `${s.slot.title} (Corrección ${s.correctionNum})` : s.slot.title
})

const deadlineText = computed(() => {
  if (!activeSlot.value) return '—'
  return activeSlot.value.slot.deadline || 'Sin definir'
})

const canUpload = computed(() => !!activeSlot.value)

const uploadHint = computed(() => {
  if (!activeSlot.value) return 'No hay avances pendientes de entrega o corrección.'
  return activeSlot.value.mode === 'correction'
    ? 'El tutor solicitó una corrección para este avance.'
    : 'Puede agregar un nombre descriptivo al archivo. El número de avance lo asigna el sistema.'
})

const historyRows = computed(() => {
  if (!store.proyectoActual) return []
  const rows = []
  store.proyectoActual.advances.forEach((slot, slotIndex) => {
    slot.history.forEach(h => {
      rows.push({ slot, slotIndex, entry: h })
    })
  })
  return rows
})

function onFileChange(e) {
  selectedFile.value = e.target.files[0]
}

function uploadAdvance() {
  const result = store.subirAvance(customName.value, selectedFile.value ? selectedFile.value.name : '')
  if (result.error) { alert(result.error); return }
  customName.value = ''
  selectedFile.value = null
  if (fileInput.value) fileInput.value.value = ''
  updateActiveSlot()
  alert('Archivo enviado correctamente.')
}

function deleteSubmission(row) {
  if (!confirm('¿Eliminar esta entrega? Podrá volver a subir el archivo correcto antes de que venza el plazo.')) return
  const result = store.eliminarEntrega(row.slotIndex, row.entry.id)
  if (result.error) { alert(result.error); return }
  updateActiveSlot()
  alert('Entrega eliminada. Puede subir el archivo nuevamente.')
}

function canDeleteRow(row) {
  if (!store.proyectoActual) return false
  return canStudentDeleteSubmission(store.proyectoActual, row.slotIndex, row.entry.id)
}

function canDelete(row) {
  const slot = row.slot
  return slot.deadline && isDeadlineExpired && isDeadlineExpired(slot.deadline) && row.entry.status === 'En revisión'
}

function openPdf(entry) {
  pdfModal.title = entry.fileName
  pdfModal.observation = entry.observation || 'Sin observaciones del tutor.'
  pdfModal.status = entry.status
  pdfModal.deliveryLabel = entry.deliveryLabel || ''
  pdfModal.show = true
}

function openObs(entry) {
  obsModal.message = entry.observation || 'Sin observaciones.'
  obsModal.show = true
}
</script>
