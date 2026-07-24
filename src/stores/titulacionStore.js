import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { STORAGE_KEYS, TOTAL_ADVANCES, ADVANCE_TITLES } from '../utils/constants'
import {
  createDefaultAdvances, computeProjectStatus, getActiveSlot,
  getLastSubmission, canStudentDeleteSubmission, getDeliveryInfo,
  getApprovedCount, getProgressPercent, todayISO,
} from '../utils/helpers'

function ls(key, fallback = '[]') {
  return JSON.parse(localStorage.getItem(key) || fallback)
}

export const useTitulacionStore = defineStore('titulacion', () => {
  /* ========== State ========== */
  const proyectos = ref([])
  const usuarios = ref([])
  const periodos = ref([])
  const actividades = ref([])

  const userRole = ref(sessionStorage.getItem(STORAGE_KEYS.userRole) || null)
  const sessionEmail = ref(sessionStorage.getItem(STORAGE_KEYS.sessionEmail) || '')
  const currentProjectId = ref(Number(sessionStorage.getItem(STORAGE_KEYS.currentProjectId)) || null)

  /* ========== Getters ========== */
  const estaAutenticado = computed(() => !!userRole.value)

  const esAdmin = computed(() => userRole.value === 'admin')
  const esTutor = computed(() => userRole.value === 'tutor')
  const esEstudiante = computed(() => userRole.value === 'estudiante')

  const proyectoActual = computed(() => {
    if (!currentProjectId.value) return proyectos.value[0] || null
    return proyectos.value.find(p => p.id === currentProjectId.value) || proyectos.value[0] || null
  })

  const tutorName = computed(() => {
    if (!esTutor.value) return ''
    const u = usuarios.value.find(u => u.correo === sessionEmail.value && u.rol === 'Tutor')
    return u ? u.nombre : ''
  })

  const proyectosFiltradosTutor = computed(() => {
    if (!esTutor.value || !tutorName.value) return []
    const name = tutorName.value
    return proyectos.value.filter(p => p.tutor === name)
  })

  const statsDashboard = computed(() => {
    let approved = 0, review = 0, rejected = 0
    proyectos.value.forEach(p => {
      if (p.estado === 'Aprobado') approved++
      else if (p.estado === 'Rechazado') rejected++
      else review++
    })
    return { total: proyectos.value.length, approved, review, rejected }
  })

  const actividadesRecientes = computed(() => actividades.value.slice(0, 15))

  /* ========== Persistencia localStorage ========== */
  function persistir() {
    localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(proyectos.value))
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(usuarios.value))
    localStorage.setItem(STORAGE_KEYS.periods, JSON.stringify(periodos.value))
    localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify(actividades.value))
  }

  function cargarDesdeStorage() {
    proyectos.value = ls(STORAGE_KEYS.projects)
    usuarios.value = ls(STORAGE_KEYS.users)
    periodos.value = ls(STORAGE_KEYS.periods)
    actividades.value = ls(STORAGE_KEYS.activities)
  }

  /* ========== Seed / Init ========== */
  function seedDefaultData() {
    if (usuarios.value.length === 0) {
      usuarios.value = [
        { id: 1, nombre: 'María García', correo: 'maria@uta.edu.ec', rol: 'Estudiante', estado: 'Activo', especialidad: '' },
        { id: 2, nombre: 'Carlos López', correo: 'carlos@uta.edu.ec', rol: 'Tutor', estado: 'Activo', especialidad: 'Ing. Software' },
        { id: 3, nombre: 'Ana Torres', correo: 'ana@uta.edu.ec', rol: 'Estudiante', estado: 'Inactivo', especialidad: '' },
        { id: 4, nombre: 'Laura Ruiz', correo: 'laura@uta.edu.ec', rol: 'Tutor', estado: 'Activo', especialidad: 'Ing. Industrial' },
        { id: 5, nombre: 'Administrador', correo: 'admin@uta.edu.ec', rol: 'Administrador', estado: 'Activo', especialidad: '' },
      ]
    }
    if (periodos.value.length === 0) {
      periodos.value = [
        { id: 1, nombre: '2025-A', inicio: '2025-03-01', fin: '2025-07-31', estado: 'Activo' },
        { id: 2, nombre: '2024-B', inicio: '2024-09-01', fin: '2025-02-28', estado: 'Finalizado' },
      ]
    }
    persistir()
  }

  function seedHistoricalProjects() {
    if (proyectos.value.some(p => p.periodo === '2024-B')) return
    const submitDates = ['2024-10-15', '2024-11-15', '2024-12-15', '2025-01-15']

    function completedAdvances() {
      return ADVANCE_TITLES.map((title, i) => ({
        number: i + 1,
        title,
        deadline: '2024-12-20',
        status: 'Aprobado',
        allowCorrection: false,
        history: [{
          id: Date.now() + i * 1000,
          label: title,
          customName: title,
          fileName: `avance_${i + 1}.pdf`,
          submittedAt: submitDates[i],
          status: 'Aprobado',
          observation: 'Trabajo completo y bien documentado.',
          onTime: true,
          deliveryLabel: 'Entregado a tiempo',
          isCorrection: false,
          correctionNum: 0,
        }],
      }))
    }

    const historical = [
      {
        id: Date.now() + 100,
        cedula: '1122334455', nombre: 'Ana Torres', carrera: 'Ingeniería en Sistemas', tutor: 'Carlos López',
        tema: 'Diseño estructural de edificios residenciales', periodo: '2024-B', fecha: '2024-09-10',
        modalidad: 'Tesis', fechaLimite: '2025-02-15', observaciones: 'Proyecto finalizado satisfactoriamente.',
        estado: 'Aprobado', advances: completedAdvances(),
      },
      {
        id: Date.now() + 200,
        cedula: '2233445566', nombre: 'Luis Ríos', carrera: 'Arquitectura', tutor: 'Laura Ruiz',
        tema: 'Planificación urbana sostenible', periodo: '2024-B', fecha: '2024-09-18',
        modalidad: 'Proyecto integrador', fechaLimite: '2025-02-20', observaciones: '',
        estado: 'Aprobado', advances: completedAdvances(),
      },
      {
        id: Date.now() + 300,
        cedula: '3344556677', nombre: 'Eva Mendoza', carrera: 'Ingeniería Industrial', tutor: 'Carlos López',
        tema: 'Optimización de procesos en manufactura', periodo: '2024-B', fecha: '2024-10-05',
        modalidad: 'Tesis', fechaLimite: '2025-02-28', observaciones: 'Pendiente de revisión final.',
        estado: 'En revisión',
        advances: (() => {
          const adv = createDefaultAdvances()
          adv[0].deadline = '2024-11-15'
          adv[0].status = 'Aprobado'
          adv[0].history = [{
            id: Date.now() + 301, label: adv[0].title, customName: 'Planteamiento',
            fileName: 'planteamiento.pdf', submittedAt: '2024-11-10', status: 'Aprobado',
            observation: 'Buen inicio.', onTime: true, deliveryLabel: 'Entregado a tiempo',
            isCorrection: false, correctionNum: 0,
          }]
          adv[1].deadline = '2024-12-20'
          adv[1].status = 'En revisión'
          adv[1].history = [{
            id: Date.now() + 302, label: adv[1].title, customName: 'Metodología',
            fileName: 'metodologia.pdf', submittedAt: '2024-12-18', status: 'En revisión',
            observation: 'Pendiente de revisión', onTime: true, deliveryLabel: 'Entregado a tiempo',
            isCorrection: false, correctionNum: 0,
          }]
          return adv
        })(),
      },
    ]

    historical.forEach(p => { p.estado = computeProjectStatus(p) })
    proyectos.value.push(...historical)
    persistir()
  }

  function inicializar() {
    cargarDesdeStorage()
    seedDefaultData()
    seedHistoricalProjects()
    proyectos.value.forEach(p => migrateAdvances(p))
    actualizarEstadosPeriodos()
    persistir()
  }

  function migrateAdvances(p) {
    if (!p.advances || p.advances.length !== TOTAL_ADVANCES) {
      p.advances = createDefaultAdvances()
    }
    p.estado = computeProjectStatus(p)
  }

  /* ========== Auth ========== */
  function iniciarSesion(email, password) {
    const user = usuarios.value.find(u => u.correo === email && u.estado === 'Activo')
    if (!user) return { error: 'Correo no registrado o usuario inactivo.' }
    if (!password || password.length < 4) return { error: 'La contraseña debe tener al menos 4 caracteres.' }

    const roleMap = { Estudiante: 'estudiante', Tutor: 'tutor', Administrador: 'admin' }
    const tipo = roleMap[user.rol]
    if (!tipo) return { error: 'Rol de usuario no válido.' }

    userRole.value = tipo
    sessionEmail.value = email
    sessionStorage.setItem(STORAGE_KEYS.userRole, tipo)
    sessionStorage.setItem(STORAGE_KEYS.sessionEmail, email)

    if (tipo === 'estudiante') {
      const match = proyectos.value.find(p => p.nombre === user.nombre)
      if (match) {
        currentProjectId.value = match.id
        sessionStorage.setItem(STORAGE_KEYS.currentProjectId, String(match.id))
      }
    }
    return { success: true, role: tipo }
  }

  function cerrarSesion() {
    userRole.value = null
    sessionEmail.value = ''
    currentProjectId.value = null
    sessionStorage.removeItem(STORAGE_KEYS.userRole)
    sessionStorage.removeItem(STORAGE_KEYS.sessionEmail)
    sessionStorage.removeItem(STORAGE_KEYS.currentProjectId)
  }

  /* ========== Actividades ========== */
  function registrarActividad(student, action) {
    actividades.value.unshift({
      student,
      action,
      date: new Date().toLocaleDateString('es-ES'),
    })
    localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify(actividades.value.slice(0, 15)))
  }

  /* ========== Proyectos CRUD ========== */
  function actualizarProyecto(updated) {
    const idx = proyectos.value.findIndex(p => p.id === updated.id)
    if (idx === -1) return
    proyectos.value[idx] = updated
    persistir()
  }

  function registrarProyecto(data) {
    const advances = createDefaultAdvances()
    if (data.fechaLimite) advances[0].deadline = data.fechaLimite

    const newProject = {
      id: Date.now(),
      ...data,
      estado: 'En revisión',
      advances,
    }

    if (data.editingId) {
      const idx = proyectos.value.findIndex(p => p.id === Number(data.editingId))
      if (idx !== -1) {
        newProject.id = Number(data.editingId)
        proyectos.value[idx] = newProject
      }
    } else {
      proyectos.value.push(newProject)
    }

    if (data.correo && !usuarios.value.some(u => u.correo === data.correo)) {
      usuarios.value.push({
        id: Date.now() + Math.floor(Math.random() * 1000),
        nombre: data.nombre,
        correo: data.correo,
        rol: 'Estudiante',
        estado: 'Activo',
        especialidad: '',
      })
    }
    persistir()
    registrarActividad(data.nombre, data.editingId ? 'Proyecto actualizado' : 'Proyecto registrado')
    return newProject
  }

  function recargarEstados() {
    proyectos.value.forEach(p => { p.estado = computeProjectStatus(p) })
    persistir()
  }

  /* ========== Avances (Estudiante) ========== */
  function obtenerSlotActivo() {
    return getActiveSlot(proyectoActual.value)
  }

  function subirAvance(customName, fileName) {
    const project = proyectoActual.value
    if (!project) return { error: 'No tiene un proyecto registrado.' }

    const active = getActiveSlot(project)
    if (!active) return { error: 'No puede subir avances en este momento.' }

    if (!fileName) return { error: 'Seleccione un archivo PDF.' }

    const slot = project.advances[active.index]
    const submittedAt = todayISO()
    const delivery = getDeliveryInfo(submittedAt, slot.deadline)

    let label = slot.title
    if (active.mode === 'correction') {
      label = `${slot.title} (Corrección ${active.correctionNum})`
    }

    const entry = {
      id: Date.now(),
      label,
      customName: customName || fileName,
      fileName,
      submittedAt,
      status: 'En revisión',
      observation: 'Pendiente de revisión',
      onTime: delivery.onTime,
      deliveryLabel: delivery.label,
      isCorrection: active.mode === 'correction',
      correctionNum: active.correctionNum || 0,
    }

    slot.history.push(entry)
    slot.status = 'En revisión'
    slot.allowCorrection = false
    project.estado = computeProjectStatus(project)
    actualizarProyecto(project)
    registrarActividad(project.nombre, `Subió ${active.mode === 'correction' ? 'corrección' : 'avance'} ${slot.number}`)
    return { success: true }
  }

  function eliminarEntrega(slotIndex, entryId) {
    const project = proyectoActual.value
    if (!project) return { error: 'No hay proyecto.' }
    if (!canStudentDeleteSubmission(project, slotIndex, entryId)) {
      return { error: 'No puede eliminar esta entrega. El plazo venció o el tutor ya la revisó.' }
    }

    const slot = project.advances[slotIndex]
    slot.history = slot.history.filter(h => h.id !== entryId)

    if (slot.history.length === 0) {
      slot.status = 'Pendiente'
      slot.allowCorrection = false
    } else {
      const prev = getLastSubmission(slot)
      slot.status = prev ? prev.status : 'Pendiente'
      if (prev && prev.status !== 'En revisión') {
        slot.allowCorrection = false
      }
    }

    project.estado = computeProjectStatus(project)
    actualizarProyecto(project)
    registrarActividad(project.nombre, `Eliminó entrega del avance ${slot.number}`)
    return { success: true }
  }

  /* ========== Avances (Tutor) ========== */
  function guardarFechaLimite(projectId, slotIndex, value) {
    const project = proyectos.value.find(p => p.id === Number(projectId))
    if (!project) return
    project.advances[slotIndex].deadline = value
    actualizarProyecto(project)
    registrarActividad(project.nombre, `Fecha límite actualizada para avance ${slotIndex + 1}`)
  }

  function guardarObservacion(projectId, slotIndex, texto) {
    const project = proyectos.value.find(p => p.id === Number(projectId))
    if (!project) return
    const slot = project.advances[slotIndex]
    const last = getLastSubmission(slot)
    if (!last) return
    last.observation = texto.trim() || 'Sin observaciones'
    actualizarProyecto(project)
  }

  function establecerEstadoEntrega(projectId, slotIndex, status) {
    const project = proyectos.value.find(p => p.id === Number(projectId))
    if (!project) return
    const slot = project.advances[slotIndex]
    const last = getLastSubmission(slot)
    if (!last) return

    last.status = status
    slot.status = status
    if (status === 'Aprobado') {
      slot.allowCorrection = false
    }
    project.estado = computeProjectStatus(project)
    actualizarProyecto(project)
    registrarActividad(project.nombre, `Tutor ${status.toLowerCase()} ${slot.title}`)
  }

  function solicitarCorreccion(projectId, slotIndex) {
    const project = proyectos.value.find(p => p.id === Number(projectId))
    if (!project) return
    const slot = project.advances[slotIndex]
    slot.allowCorrection = true
    slot.status = 'En revisión'
    actualizarProyecto(project)
    registrarActividad(project.nombre, `Tutor solicitó corrección — ${slot.title}`)
  }

  /* ========== Usuarios (Admin) ========== */
  function guardarUsuario(data) {
    if (data.id) {
      const idx = usuarios.value.findIndex(u => u.id === Number(data.id))
      if (idx === -1) return
      usuarios.value[idx].estado = data.estado
      usuarios.value[idx].rol = data.rol
      usuarios.value[idx].especialidad = data.rol === 'Tutor' ? data.especialidad.trim() : ''
    } else {
      usuarios.value.push({
        id: Date.now(),
        nombre: data.nombre,
        correo: data.correo,
        rol: data.rol,
        estado: 'Activo',
        especialidad: data.rol === 'Tutor' ? data.especialidad.trim() : '',
      })
    }
    persistir()
  }

  /* ========== Periodos (Admin) ========== */
  function esPeriodoVigente(periodo) {
    if (!periodo.fin) return true
    return new Date(periodo.fin + 'T23:59:59') >= new Date()
  }

  function calcularEstadoPeriodo(periodo) {
    if (!periodo.fin) return 'Activo'
    return new Date(periodo.fin + 'T23:59:59') >= new Date() ? 'Activo' : 'Finalizado'
  }

  function guardarPeriodo(data) {
    periodos.value.push({
      id: Date.now(),
      nombre: data.nombre,
      inicio: data.inicio,
      fin: data.fin,
      estado: calcularEstadoPeriodo(data),
    })
    persistir()
  }

  function actualizarEstadosPeriodos() {
    periodos.value.forEach(p => { p.estado = calcularEstadoPeriodo(p) })
    persistir()
  }

  /* ========== Reportes ========== */
  function proyectosFiltrados({ carrera, periodo, estado }) {
    return proyectos.value.filter(p => {
      const okCarrera = !carrera || carrera === 'Todas' || p.carrera === carrera
      const okPeriodo = !periodo || periodo === 'Todos' || p.periodo === periodo
      const okEstado = !estado || estado === 'Todos' || p.estado === estado
      return okCarrera && okPeriodo && okEstado
    })
  }

  function getUniquePeriods() {
    const names = new Set()
    periodos.value.forEach(p => names.add(p.nombre))
    proyectos.value.forEach(p => { if (p.periodo) names.add(p.periodo) })
    return [...names].sort().reverse()
  }

  function getUniqueCareers() {
    const names = new Set(['Todas'])
    proyectos.value.forEach(p => { if (p.carrera) names.add(p.carrera) })
    return [...names].filter(c => c !== 'Todas').sort()
  }

  return {
    // State
    proyectos, usuarios, periodos, actividades,
    userRole, sessionEmail, currentProjectId,
    // Getters
    estaAutenticado, esAdmin, esTutor, esEstudiante,
    proyectoActual, tutorName, proyectosFiltradosTutor,
    statsDashboard, actividadesRecientes,
    // Actions - Init
    inicializar, recargarEstados,
    // Actions - Auth
    iniciarSesion, cerrarSesion,
    // Actions - Proyectos
    registrarProyecto, actualizarProyecto,
    // Actions - Avances (Estudiante)
    obtenerSlotActivo, subirAvance, eliminarEntrega,
    // Actions - Avances (Tutor)
    guardarFechaLimite, guardarObservacion, establecerEstadoEntrega, solicitarCorreccion,
    // Actions - Admin
    guardarUsuario, guardarPeriodo, esPeriodoVigente, actualizarEstadosPeriodos,
    // Actions - Reportes
    proyectosFiltrados, getUniquePeriods, getUniqueCareers,
    // Actions - Actividades
    registrarActividad, cargarDesdeStorage,
  }
})


