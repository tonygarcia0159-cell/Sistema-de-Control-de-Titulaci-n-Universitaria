<template>
  <div>
    <section class="card">
      <h3>{{ editMode ? '✏️ Editar proyecto' : '📝 Nuevo proyecto' }}</h3>
      <h3>Datos del estudiante</h3>
      <div class="simple-form two-columns">
        <div class="form-group">
          <label>Estudiante <small>(seleccionar existente o escribir manualmente)</small></label>
          <select v-model="selectedStudent" @change="onStudentSelect" style="margin-bottom:8px;">
            <option value="">-- Precargar estudiante existente --</option>
            <option v-for="s in estudiantesDisponibles" :key="s.id" :value="s.id">
              {{ s.nombre }} ({{ s.correo }})
            </option>
          </select>
        </div>
        <div class="form-group"></div>
        <div class="form-group">
          <label>Cédula del estudiante *</label>
          <input type="text" v-model="form.cedula" placeholder="1712345678" @input="errors.cedula=''">
          <small v-if="errors.cedula" style="color:#ef4444;">{{ errors.cedula }}</small>
        </div>
        <div class="form-group">
          <label>Nombre completo *</label>
          <input type="text" v-model="form.nombre" placeholder="Apellido Nombre" @input="errors.nombre=''">
          <small v-if="errors.nombre" style="color:#ef4444;">{{ errors.nombre }}</small>
        </div>
        <div class="form-group">
          <label>Carrera *</label>
          <select v-model="form.carrera" @change="errors.carrera=''">
            <option value="">Seleccione...</option>
            <option v-for="c in CARRERAS" :key="c" :value="c">{{ c }}</option>
          </select>
          <small v-if="errors.carrera" style="color:#ef4444;">{{ errors.carrera }}</small>
        </div>
        <div class="form-group">
          <label>Correo institucional *</label>
          <input type="email" v-model="form.correo" placeholder="correo@universidad.edu" @input="errors.correo=''">
          <small v-if="errors.correo" style="color:#ef4444;">{{ errors.correo }}</small>
        </div>
      </div>
    </section>

    <section class="card">
      <h3>Datos del proyecto</h3>
      <div class="simple-form two-columns">
        <div class="form-group">
          <label>Tema del proyecto *</label>
          <input type="text" v-model="form.tema" placeholder="Título del trabajo" @input="errors.tema=''">
          <small v-if="errors.tema" style="color:#ef4444;">{{ errors.tema }}</small>
        </div>
        <div class="form-group">
          <label>Periodo académico *</label>
          <select v-model="form.periodo" @change="errors.periodo=''">
            <option value="">Seleccione...</option>
            <option v-for="p in periodosDisponibles" :key="p.id" :value="p.nombre">{{ p.nombre }}</option>
          </select>
          <small v-if="errors.periodo" style="color:#ef4444;">{{ errors.periodo }}</small>
        </div>
        <div class="form-group full-width">
          <label>Descripción breve</label>
          <textarea rows="4" v-model="form.descripcion" placeholder="Resumen general del proyecto..."></textarea>
        </div>
      </div>
    </section>

    <section class="card">
      <h3>Asignación y fechas</h3>
      <div class="simple-form two-columns">
        <div class="form-group">
          <label>Tutor asignado</label>
          <select v-model="form.tutor">
            <option value="">Sin asignar (se asignará después)</option>
            <option v-for="t in activeTutors" :key="t.id" :value="t.nombre">{{ t.nombre }}</option>
          </select>
        </div>
        <div class="form-group">
          <label>Fecha de registro *</label>
          <input type="date" v-model="form.fecha" @change="errors.fecha=''">
          <small v-if="errors.fecha" style="color:#ef4444;">{{ errors.fecha }}</small>
        </div>
        <div class="form-group">
          <label>Fecha límite de entrega</label>
          <input type="date" v-model="form.fechaLimite">
        </div>
        <div class="form-group">
          <label>Modalidad de titulación</label>
          <select v-model="form.modalidad">
            <option v-for="m in MODALIDADES" :key="m" :value="m">{{ m }}</option>
          </select>
        </div>
      </div>
    </section>

    <section class="card">
      <h3>Estado inicial del proyecto</h3>
      <div class="status-options">
        <label class="status-item" v-for="s in estados" :key="s.value">
          <input type="radio" v-model="form.estado" :value="s.value">
          <span :class="'badge ' + s.class">{{ s.label }}</span>
        </label>
      </div>
      <div class="simple-form">
        <div class="form-group full-width">
          <label>Observaciones iniciales</label>
          <textarea rows="4" v-model="form.observaciones" placeholder="Observaciones generales del registro..."></textarea>
        </div>
      </div>
    </section>

    <div v-if="submitError" style="color:#ef4444;text-align:center;margin-bottom:12px;font-size:13px;background:#fef2f2;padding:8px 12px;border-radius:8px;">{{ submitError }}</div>

    <div class="btn-group-form">
      <button type="button" class="btn btn-outline" @click="resetForm">✖ Cancelar</button>
      <button type="button" class="btn btn-primary" @click="registrar">{{ editMode ? '💾 Actualizar proyecto' : '💾 Registrar proyecto' }}</button>
    </div>

    <section class="card">
      <h3>📚 Proyectos registrados</h3>
      <div class="table-filters">
        <input type="text" v-model="projSearch" class="filter-input" placeholder="🔍 Buscar por nombre o tema...">
      </div>
      <table class="simple-table">
        <thead>
          <tr><th>Estudiante</th><th>Cédula</th><th>Tema</th><th>Tutor</th><th>Periodo</th><th>Modalidad</th><th>Estado</th></tr>
        </thead>
        <tbody>
          <tr v-if="proyectosFiltrados.length === 0">
            <td colspan="7">No existen proyectos registrados.</td>
          </tr>
          <tr v-for="p in proyectosFiltrados" :key="p.id">
            <td>{{ p.nombre }}</td>
            <td>{{ p.cedula }}</td>
            <td>{{ p.tema }}</td>
            <td>{{ p.tutor || '—' }}</td>
            <td>{{ p.periodo }}</td>
            <td>{{ p.modalidad || '—' }}</td>
            <td><span :class="'badge ' + badgeClass(p.estado)">{{ p.estado }}</span></td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTitulacionStore } from '../stores/titulacionStore'
import { badgeClass } from '../utils/helpers'
import { CARRERAS, MODALIDADES } from '../utils/constants'

const store = useTitulacionStore()
const route = useRoute()
const router = useRouter()

const form = reactive({
  cedula: '', nombre: '', carrera: '', correo: '',
  tema: '', periodo: '', descripcion: '',
  tutor: '', fecha: '', fechaLimite: '', modalidad: MODALIDADES[0],
  estado: 'Pendiente', observaciones: '', editingId: null,
})

const errors = reactive({
  cedula: '', nombre: '', carrera: '', correo: '',
  tema: '', periodo: '', fecha: '',
})
const submitError = ref('')
const editMode = computed(() => !!form.editingId)
const selectedStudent = ref('')
const projSearch = ref('')

const estudiantesDisponibles = computed(() =>
  store.usuarios.filter(u => u.rol === 'Estudiante' && u.estado === 'Activo')
)

const periodosDisponibles = computed(() =>
  store.periodos.filter(p => !p.fin || new Date(p.fin + 'T23:59:59') >= new Date())
)

const proyectosFiltrados = computed(() => {
  const s = projSearch.value.toLowerCase()
  if (!s) return store.proyectos
  return store.proyectos.filter(p =>
    p.nombre.toLowerCase().includes(s) || p.tema.toLowerCase().includes(s)
  )
})

const estados = [
  { value: 'Pendiente', label: 'Pendiente', class: 'badge-pending' },
  { value: 'En revisión', label: 'En revisión', class: 'badge-review' },
  { value: 'Aprobado', label: 'Aprobado', class: 'badge-approved' },
]

const activeTutors = computed(() =>
  store.usuarios.filter(u => u.rol === 'Tutor' && u.estado === 'Activo')
)

onMounted(() => {
  if (route.query.edit) {
    const project = store.proyectos.find(p => p.id === Number(route.query.edit))
    if (project) {
      form.editingId = project.id
      form.cedula = project.cedula || ''
      form.nombre = project.nombre || ''
      form.carrera = project.carrera || ''
      form.correo = project.correo || ''
      form.tema = project.tema || ''
      form.periodo = project.periodo || ''
      form.descripcion = project.descripcion || ''
      form.tutor = project.tutor || ''
      form.fecha = project.fecha || ''
      form.fechaLimite = project.fechaLimite || ''
      form.modalidad = project.modalidad || MODALIDADES[0]
      form.estado = project.estado || 'Pendiente'
      form.observaciones = project.observaciones || ''
    }
  }
})

function onStudentSelect() {
  if (!selectedStudent.value) return
  const student = store.usuarios.find(u => u.id === Number(selectedStudent.value))
  if (!student) return
  form.nombre = student.nombre
  form.correo = student.correo
  const project = store.proyectos.find(p => p.nombre === student.nombre || p.correo === student.correo)
  if (project) {
    form.cedula = project.cedula || ''
    form.carrera = project.carrera || ''
    form.tema = project.tema || ''
  }
}

function resetForm() {
  form.cedula = ''; form.nombre = ''; form.carrera = ''; form.correo = ''
  form.tema = ''; form.periodo = ''; form.descripcion = ''
  form.tutor = ''; form.fecha = ''; form.fechaLimite = ''; form.modalidad = MODALIDADES[0]
  form.estado = 'Pendiente'; form.observaciones = ''; form.editingId = null
  selectedStudent.value = ''; submitError.value = ''
  Object.keys(errors).forEach(k => errors[k] = '')
}

function validar() {
  let ok = true
  Object.keys(errors).forEach(k => errors[k] = '')
  submitError.value = ''

  if (!form.cedula) { errors.cedula = 'La cédula es obligatoria.'; ok = false }
  else if (!/^\d{10}$/.test(form.cedula)) { errors.cedula = 'La cédula debe tener exactamente 10 dígitos.'; ok = false }

  if (!form.nombre) { errors.nombre = 'El nombre es obligatorio.'; ok = false }

  if (!form.carrera) { errors.carrera = 'Seleccione una carrera.'; ok = false }

  if (!form.correo) { errors.correo = 'El correo es obligatorio.'; ok = false }
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.correo)) { errors.correo = 'El formato del correo no es válido.'; ok = false }

  if (!form.tema) { errors.tema = 'El tema del proyecto es obligatorio.'; ok = false }

  if (!form.periodo) { errors.periodo = 'Seleccione un periodo académico.'; ok = false }

  if (!form.fecha) { errors.fecha = 'La fecha de registro es obligatoria.'; ok = false }

  return ok
}

function registrar() {
  if (!validar()) return
  const wasEdit = !!form.editingId
  store.registrarProyecto({ ...form })
  resetForm()
  alert(wasEdit ? 'Proyecto actualizado correctamente.' : 'Proyecto registrado correctamente.')
}
</script>
