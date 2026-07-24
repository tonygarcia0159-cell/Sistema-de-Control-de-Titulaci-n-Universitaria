<template>
  <div>
    <div class="tabs">
      <button v-for="tab in tabs" :key="tab.key" class="tab-btn"
        :class="{ active: activeTab === tab.key }" @click="activeTab = tab.key">
        {{ tab.label }}
      </button>
    </div>

    <!-- Usuarios Tab -->
    <div v-show="activeTab === 'usuarios'">
      <div class="card">
        <div class="card-header">
          <h3>Gestión de Usuarios</h3>
          <button class="btn btn-primary btn-sm" @click="openNewUser">+ Nuevo</button>
        </div>
        <div class="table-filters">
          <input type="text" v-model="userSearch" class="filter-input" placeholder="🔍 Buscar por nombre o correo...">
          <select v-model="userStatusFilter" class="filter-select">
            <option value="Todos">Todos</option>
            <option value="Activo">Activo</option>
            <option value="Inactivo">Inactivo</option>
          </select>
        </div>
        <table class="simple-table">
          <thead>
            <tr><th>ID</th><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            <tr v-if="filteredUsers.length === 0">
              <td colspan="6">No hay usuarios registrados.</td>
            </tr>
            <tr v-for="u in filteredUsers" :key="u.id">
              <td>{{ u.id }}</td>
              <td>{{ u.nombre }}</td>
              <td>{{ u.correo }}</td>
              <td>{{ u.rol }}</td>
              <td><span :class="'badge ' + (u.estado === 'Activo' ? 'badge-active' : 'badge-inactive')">{{ u.estado }}</span></td>
              <td><button class="btn btn-sm btn-outline" @click="openEditUser(u)">Editar</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Estudiantes Tab -->
    <div v-show="activeTab === 'estudiantes'">
      <div class="card">
        <div class="card-header">
          <h3>Estudiantes Registrados</h3>
          <button class="btn btn-primary btn-sm" @click="$router.push('/registro')">+ Nuevo</button>
        </div>
        <div class="table-filters">
          <input type="text" v-model="studentSearch" class="filter-input" placeholder="🔍 Buscar por nombre...">
          <select v-model="studentCarrera" class="filter-select">
            <option value="">Todas las carreras</option>
            <option v-for="c in CARRERAS" :key="c" :value="c">{{ c }}</option>
          </select>
          <select v-model="studentModalidad" class="filter-select">
            <option value="">Todas las modalidades</option>
            <option v-for="m in MODALIDADES" :key="m" :value="m">{{ m }}</option>
          </select>
        </div>
        <table class="simple-table">
          <thead>
            <tr><th>Cédula</th><th>Nombre</th><th>Correo</th><th>Carrera</th><th>Tutor</th><th>Proyecto</th><th>Modalidad</th><th>Acción</th></tr>
          </thead>
          <tbody>
            <tr v-if="filteredStudents.length === 0">
              <td colspan="8">No hay estudiantes registrados.</td>
            </tr>
            <tr v-for="p in filteredStudents" :key="p.id">
              <td>{{ p.cedula }}</td>
              <td>{{ p.nombre }}</td>
              <td>{{ p.correo || '—' }}</td>
              <td>{{ p.carrera }}</td>
              <td>{{ p.tutor || '—' }}</td>
              <td>{{ p.tema }}</td>
              <td>{{ p.modalidad || '—' }}</td>
              <td><button class="btn btn-sm btn-outline" @click="editProject(p.id)">✏️ Editar</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Tutores Tab -->
    <div v-show="activeTab === 'tutores'">
      <div class="card">
        <div class="card-header">
          <h3>Tutores Asignados</h3>
        </div>
        <table class="simple-table">
          <thead>
            <tr><th>ID</th><th>Nombre</th><th>Especialidad</th><th>Estudiantes</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            <tr v-for="(t, i) in tutorList" :key="t.id">
              <td>{{ i + 1 }}</td>
              <td>{{ t.nombre }}</td>
              <td>{{ t.especialidad || '—' }}</td>
              <td>{{ tutorCount(t.nombre) }}</td>
              <td>
                <button class="btn btn-sm btn-outline" @click="showTutorDetail(t)">Ver</button>
                <button class="btn btn-sm btn-primary" @click="openAsignarModal(t)">Asignar estudiante</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="selectedTutor" class="card">
        <h3>👨‍🏫 Información del Tutor</h3>
        <div class="tutor-detail-grid">
          <p><strong>Nombre:</strong> <span>{{ selectedTutor.nombre }}</span></p>
          <p><strong>Especialidad:</strong> <span>{{ selectedTutor.especialidad || '—' }}</span></p>
          <p><strong>Correo:</strong> <span>{{ selectedTutor.correo }}</span></p>
          <p><strong>Proyectos activos:</strong> <span>{{ tutorCount(selectedTutor.nombre) }}</span></p>
        </div>
        <h4>👨‍🎓 Estudiantes asignados</h4>
        <ul id="detailTutorStudents">
          <li v-for="p in tutorProjects(selectedTutor.nombre)" :key="p.id">
            <strong>{{ p.nombre }}</strong> — {{ p.tema }}
            <span :class="'badge ' + badgeClass(p.estado)">{{ p.estado }}</span>
          </li>
          <li v-if="tutorProjects(selectedTutor.nombre).length === 0">No tiene estudiantes asignados.</li>
        </ul>
      </div>
    </div>

    <!-- Periodos Tab -->
    <div v-show="activeTab === 'periodos'">
      <div class="card">
        <div class="card-header">
          <h3>Períodos Académicos</h3>
          <button class="btn btn-primary btn-sm" @click="showPeriodModal = true">+ Nuevo Período</button>
        </div>
        <table class="simple-table">
          <thead>
            <tr><th>Período</th><th>Fecha Inicio</th><th>Fecha Fin</th><th>Estado</th></tr>
          </thead>
          <tbody>
            <tr v-for="p in store.periodos" :key="p.id">
              <td>{{ p.nombre }}</td>
              <td>{{ formatDateShort(p.inicio) }}</td>
              <td>{{ formatDateShort(p.fin) }}</td>
              <td><span :class="'badge ' + (p.estado === 'Activo' ? 'badge-active' : 'badge-inactive')">{{ p.estado }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- User Modal -->
    <div class="modal-overlay" :class="{ show: userModal.show }">
      <div class="modal-box">
        <span class="close-modal" @click="userModal.show = false">&times;</span>
        <h3>{{ userModal.isEdit ? 'Editar usuario — ' + userModal.editName : 'Nuevo usuario' }}</h3>
        <div class="form-group" v-if="!userModal.isEdit">
          <label>Nombre</label>
          <input type="text" v-model="userForm.nombre">
        </div>
        <div class="form-group" v-if="!userModal.isEdit">
          <label>Correo</label>
          <input type="email" v-model="userForm.correo">
        </div>
        <div class="form-group">
          <label>Rol</label>
          <select v-model="userForm.rol" @change="onRolChange">
            <option value="Tutor">Tutor</option>
            <option value="Administrador">Administrador</option>
          </select>
        </div>
        <div class="form-group" v-if="userForm.rol === 'Tutor'">
          <label>Especialidad (tutores)</label>
          <input type="text" v-model="userForm.especialidad" placeholder="Ej: Ing. Software">
        </div>
        <div class="form-group" v-if="userModal.isEdit">
          <label>Estado</label>
          <select v-model="userForm.estado">
            <option value="Activo">Activo</option>
            <option value="Inactivo">Inactivo</option>
          </select>
        </div>
        <button class="btn btn-primary" @click="saveUser">Guardar</button>
      </div>
    </div>

    <!-- Period Modal -->
    <div class="modal-overlay" :class="{ show: showPeriodModal }">
      <div class="modal-box">
        <span class="close-modal" @click="showPeriodModal = false">&times;</span>
        <h3>Nuevo período académico</h3>
        <p v-if="periodError" style="color:#ef4444;font-size:13px;margin-bottom:10px;">{{ periodError }}</p>
        <div class="form-group">
          <label>Período</label>
          <input type="text" v-model="periodForm.nombre" placeholder="Ej: 2026-A">
        </div>
        <div class="form-group">
          <label>Fecha inicio</label>
          <input type="date" v-model="periodForm.inicio">
        </div>
        <div class="form-group">
          <label>Fecha fin</label>
          <input type="date" v-model="periodForm.fin">
        </div>
        <button class="btn btn-primary" @click="savePeriod">Guardar período</button>
      </div>
    </div>

    <!-- Asignar Tutor Modal -->
    <div class="modal-overlay" :class="{ show: asignarModal.show }">
      <div class="modal-box" style="max-width:500px;">
        <span class="close-modal" @click="asignarModal.show = false">&times;</span>
        <h3>Asignar estudiantes a {{ asignarModal.tutorName }}</h3>
        <p style="font-size:13px;color:#666;margin-bottom:12px;">Seleccione uno o más estudiantes para asignarlos a este tutor.</p>
        <div class="form-group">
          <input type="text" v-model="asignarSearch" class="filter-input" placeholder="🔍 Buscar estudiante..." style="width:100%;">
        </div>
        <div style="max-height:300px;overflow-y:auto;border:1px solid #dcdfe6;border-radius:8px;padding:8px;">
          <label v-for="p in asignarCandidates" :key="p.id"
            style="display:flex;align-items:center;gap:10px;padding:8px;border-bottom:1px solid #f0f0f0;cursor:pointer;">
            <input type="checkbox" :value="p.id" v-model="asignarSelected">
            <span><strong>{{ p.nombre }}</strong> — {{ p.tema || 'Sin proyecto' }}</span>
          </label>
          <p v-if="asignarCandidates.length === 0" style="text-align:center;color:#999;padding:20px;">Sin estudiantes disponibles.</p>
        </div>
        <div class="btn-group" style="margin-top:12px;">
          <button class="btn btn-primary" @click="confirmAsignar">✅ Asignar</button>
          <button class="btn btn-outline" @click="asignarModal.show = false">Cancelar</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useTitulacionStore } from '../stores/titulacionStore'
import { badgeClass, formatDateShort } from '../utils/helpers'
import { CARRERAS, MODALIDADES } from '../utils/constants'

const store = useTitulacionStore()
const router = useRouter()

const activeTab = ref('usuarios')
const tabs = [
  { key: 'usuarios', label: 'Usuarios' },
  { key: 'estudiantes', label: 'Estudiantes' },
  { key: 'tutores', label: 'Tutores' },
  { key: 'periodos', label: 'Períodos' },
]

// ====== Users ======
const userSearch = ref('')
const userStatusFilter = ref('Todos')

const filteredUsers = computed(() => {
  let users = store.usuarios.filter(u => u.rol === 'Tutor' || u.rol === 'Administrador')
  const s = userSearch.value.toLowerCase()
  if (s) users = users.filter(u => u.nombre.toLowerCase().includes(s) || u.correo.toLowerCase().includes(s))
  if (userStatusFilter.value !== 'Todos') users = users.filter(u => u.estado === userStatusFilter.value)
  return users
})

const userModal = reactive({ show: false, isEdit: false, editId: null, editName: '' })
const userForm = reactive({ nombre: '', correo: '', rol: 'Tutor', especialidad: '', estado: 'Activo' })

function resetUserForm() {
  userForm.nombre = ''; userForm.correo = ''; userForm.rol = 'Tutor'; userForm.especialidad = ''; userForm.estado = 'Activo'
}

function openNewUser() {
  resetUserForm(); userModal.isEdit = false; userModal.editId = null; userModal.show = true
}

function openEditUser(user) {
  resetUserForm(); userModal.isEdit = true; userModal.editId = user.id; userModal.editName = user.nombre
  userForm.rol = user.rol === 'Administrador' ? 'Administrador' : 'Tutor'
  userForm.especialidad = user.especialidad || ''; userForm.estado = user.estado; userModal.show = true
}

function onRolChange() { if (userForm.rol !== 'Tutor') userForm.especialidad = '' }

function saveUser() {
  if (!userModal.isEdit && (!userForm.nombre || !userForm.correo)) { alert('Complete nombre y correo.'); return }
  store.guardarUsuario({
    id: userModal.isEdit ? userModal.editId : null, nombre: userForm.nombre, correo: userForm.correo,
    rol: userForm.rol, especialidad: userForm.especialidad, estado: userForm.estado,
  })
  userModal.show = false; alert(userModal.isEdit ? 'Usuario actualizado.' : 'Usuario creado.')
}

// ====== Students ======
const studentSearch = ref('')
const studentCarrera = ref('')
const studentModalidad = ref('')

const filteredStudents = computed(() => {
  let list = store.proyectos
  const s = studentSearch.value.toLowerCase()
  if (s) list = list.filter(p => p.nombre.toLowerCase().includes(s))
  if (studentCarrera.value) list = list.filter(p => p.carrera === studentCarrera.value)
  if (studentModalidad.value) list = list.filter(p => p.modalidad === studentModalidad.value)
  return list
})

function editProject(id) {
  router.push('/registro?edit=' + id)
}

// ====== Tutors ======
const tutorList = computed(() => store.usuarios.filter(u => u.rol === 'Tutor'))
const selectedTutor = ref(null)

function tutorCount(name) { return store.proyectos.filter(p => p.tutor === name).length }
function tutorProjects(name) { return store.proyectos.filter(p => p.tutor === name) }
function showTutorDetail(tutor) { selectedTutor.value = tutor }

// Asignar modal
const asignarModal = reactive({ show: false, tutorName: '', tutorId: null })
const asignarSearch = ref('')
const asignarSelected = ref([])

const asignarCandidates = computed(() => {
  let list = store.proyectos.filter(p => !p.tutor || p.tutor !== asignarModal.tutorName)
  const s = asignarSearch.value.toLowerCase()
  if (s) list = list.filter(p => p.nombre.toLowerCase().includes(s))
  return list
})

function openAsignarModal(tutor) {
  asignarModal.tutorName = tutor.nombre
  asignarModal.tutorId = tutor.id
  asignarSearch.value = ''
  asignarSelected.value = []
  asignarModal.show = true
}

function confirmAsignar() {
  if (!asignarSelected.value.length) { alert('Seleccione al menos un estudiante.'); return }
  asignarSelected.value.forEach(id => {
    const project = store.proyectos.find(p => p.id === id)
    if (project) {
      project.tutor = asignarModal.tutorName
      store.actualizarProyecto(project)
      store.registrarActividad(project.nombre, `Asignado al tutor ${asignarModal.tutorName}`)
    }
  })
  asignarModal.show = false
  alert(`Estudiantes asignados a ${asignarModal.tutorName}.`)
}

// ====== Periods ======
const showPeriodModal = ref(false)
const periodError = ref('')
const periodForm = reactive({ nombre: '', inicio: '', fin: '' })

function savePeriod() {
  periodError.value = ''
  if (!periodForm.nombre || !periodForm.inicio || !periodForm.fin) { periodError.value = 'Complete todos los campos.'; return }
  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0)
  if (new Date(periodForm.fin) < hoy) { periodError.value = 'La fecha fin no puede ser anterior a hoy.'; return }
  if (new Date(periodForm.inicio) > new Date(periodForm.fin)) { periodError.value = 'La fecha inicio debe ser anterior a la fecha fin.'; return }
  store.guardarPeriodo({ ...periodForm })
  showPeriodModal.value = false
  periodForm.nombre = ''; periodForm.inicio = ''; periodForm.fin = ''
  alert('Período registrado.')
}
</script>
