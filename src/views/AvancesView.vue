<template>
  <div>
    <div v-if="!project">
      <section class="card">
        <p>Seleccione un estudiante desde el Panel Tutor.</p>
      </section>
    </div>
    <template v-else>
      <section class="card advance-summary">
        <div class="card-header">
          <div>
            <h3>{{ project.tema }}</h3>
            <p class="summary-subtitle">{{ project.nombre }} — {{ project.carrera || '' }} {{ project.periodo || '' }}</p>
          </div>
          <span :class="'badge ' + badgeClass(project.estado)">{{ project.estado }}</span>
        </div>
        <div class="advance-progress-row">
          <span class="progress-label">Progreso</span>
          <span class="progress-count">{{ approved }} de {{ TOTAL_ADVANCES }} avances aprobados</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill review-fill" :style="{ width: percent + '%' }"></div>
        </div>
      </section>

      <section v-for="(slot, index) in project.advances" :key="index"
        :class="'card advance-card ' + cardClass(slot)">
        <div class="advance-card-header">
          <div class="advance-index">{{ slot.number }}</div>
          <h3>{{ slot.title }}</h3>
          <span :class="'badge ' + badgeClass(lastSubmission(slot) ? lastSubmission(slot).status : slot.status)">
            {{ lastSubmission(slot) ? lastSubmission(slot).status : slot.status }}
          </span>
        </div>

        <div class="advance-meta-grid">
          <div>
            <span>Fecha límite (estudiante)</span>
            <input type="date" class="deadline-input" :value="slot.deadline"
              @change="saveDeadline(index, $event.target.value)">
          </div>
          <div>
            <span>Última entrega</span>
            <strong>{{ lastSubmission(slot) ? formatDateES(lastSubmission(slot).submittedAt) : 'Sin entrega' }}</strong>
          </div>
          <div>
            <span>Archivo</span>
            <strong v-if="lastSubmission(slot)">
              <a href="#" class="pdf-link" @click.prevent="viewPdf(slot)">📄 {{ lastSubmission(slot).fileName }}</a>
            </strong>
            <strong v-else>—</strong>
          </div>
        </div>

        <p v-if="lastSubmission(slot) && lastSubmission(slot).deliveryLabel"
          :class="'delivery-status ' + deliveryClass(lastSubmission(slot))">
          {{ lastSubmission(slot).deliveryLabel }}
        </p>

        <p v-if="lastSubmission(slot) && lastSubmission(slot).observation" class="advance-observation">
          <strong>Observación:</strong> "{{ lastSubmission(slot).observation }}"
        </p>

        <div v-if="lastSubmission(slot)" class="observation-editor">
          <label class="observation-editor-label">Observaciones del tutor</label>
          <textarea class="tutor-observation-textarea" v-model="observations[index]"
            rows="6" placeholder="Escriba aquí sus observaciones, correcciones y recomendaciones para el estudiante..."></textarea>
        </div>

        <div v-if="lastSubmission(slot)" class="btn-group advance-actions">
          <button class="btn btn-sm btn-outline" @click="requestCorrection(index)">🔄 Revisar nuevamente</button>
          <button class="btn btn-sm btn-rejected" @click="setStatus(index, 'Rechazado')">❌ Rechazar</button>
          <button class="btn btn-sm btn-approved" @click="setStatus(index, 'Aprobado')">✅ Aprobar</button>
          <button class="btn btn-sm btn-primary" @click="saveObservation(index)">💾 Guardar observación</button>
        </div>

        <p v-else class="advance-empty">
          Aún no ha sido entregado.
          {{ slot.deadline ? 'Fecha límite: ' + formatDateES(slot.deadline) + '.' : 'El tutor debe definir la fecha límite.' }}
        </p>

        <button type="button" class="btn btn-sm btn-outline toggle-comments" @click="toggleComments(index)">
          💬 Comentarios anteriores ▾
        </button>
        <div class="comments-panel" :style="{ display: showComments[index] ? 'block' : 'none' }">
          <div v-if="!slot.history.length" class="comment-empty">Sin comentarios previos.</div>
          <div v-for="h in slot.history" :key="h.id" class="comment">
            <p><strong>{{ h.label }}</strong> - {{ formatDateShort(h.submittedAt) }}</p>
            <p>"{{ h.observation || 'Sin observación' }}"</p>
            <span :class="'badge ' + badgeClass(h.status)">{{ h.status }}</span>
          </div>
        </div>
      </section>

      <!-- PDF Modal -->
      <div class="pdf-modal" :class="{ show: pdfModal.show }">
        <div class="pdf-modal-content">
          <span class="close-modal" @click="pdfModal.show = false">&times;</span>
          <h2>{{ pdfModal.title }}</h2>
          <div class="fake-pdf">
            <div class="pdf-page">
              <h3>Vista previa del avance</h3>
              <p>Este documento representa el avance entregado por el estudiante.</p>
              <p class="delivery-status" :class="pdfModal.deliveryClass">{{ pdfModal.deliveryLabel }}</p>
              <div class="teacher-comment">
                ✏ Observación del tutor:
                <p>{{ pdfModal.observation }}</p>
              </div>
              <div class="pdf-status">Estado: <span>{{ pdfModal.status }}</span></div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useTitulacionStore } from '../stores/titulacionStore'
import { getLastSubmission, badgeClass, formatDateES, formatDateShort, getApprovedCount, getProgressPercent } from '../utils/helpers'
import { TOTAL_ADVANCES } from '../utils/constants'

const route = useRoute()
const store = useTitulacionStore()

const projectId = computed(() => Number(route.params.id) || store.currentProjectId)
const showComments = reactive({})
const observations = reactive({})

const project = computed(() => store.proyectos.find(p => p.id === projectId.value) || null)

const approved = computed(() => project.value ? getApprovedCount(project.value) : 0)
const percent = computed(() => project.value ? getProgressPercent(project.value) : 0)

const pdfModal = reactive({ show: false, title: '', observation: '', status: '', deliveryLabel: '', deliveryClass: '' })

function lastSubmission(slot) {
  return getLastSubmission(slot)
}

function cardClass(slot) {
  if (slot.status === 'Aprobado') return 'approved'
  const last = getLastSubmission(slot)
  return last ? 'review' : 'pending'
}

function deliveryClass(submission) {
  if (submission.onTime === true) return 'on-time'
  if (submission.onTime === false) return 'late'
  return ''
}

function toggleComments(index) {
  showComments[index] = !showComments[index]
}

function viewPdf(slot) {
  const last = getLastSubmission(slot)
  if (!last) return
  pdfModal.title = last.fileName
  pdfModal.observation = last.observation || 'Sin observaciones del tutor.'
  pdfModal.status = last.status
  pdfModal.deliveryLabel = last.deliveryLabel || ''
  pdfModal.deliveryClass = deliveryClass(last)
  pdfModal.show = true
}

function saveDeadline(index, value) {
  store.guardarFechaLimite(project.value.id, index, value)
}

function saveObservation(index) {
  store.guardarObservacion(project.value.id, index, observations[index] || '')
  alert('Observación guardada.')
}

function setStatus(index, status) {
  store.establecerEstadoEntrega(project.value.id, index, status)
  alert('Estado actualizado: ' + status)
}

function requestCorrection(index) {
  store.solicitarCorreccion(project.value.id, index)
  alert('Se habilitó la corrección para el estudiante.')
}
</script>
