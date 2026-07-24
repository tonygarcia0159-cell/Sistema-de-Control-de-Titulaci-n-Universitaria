import { TOTAL_ADVANCES, ADVANCE_TITLES } from './constants'

export function formatDateES(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr + 'T12:00:00')
  if (isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function formatDateShort(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr + 'T12:00:00')
  if (isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('es-ES')
}

export function todayISO() {
  return new Date().toISOString().split('T')[0]
}

export function isDeadlineExpired(deadline) {
  if (!deadline) return false
  return new Date() > new Date(deadline + 'T23:59:59')
}

export function getDeliveryInfo(submittedAt, deadline) {
  if (!submittedAt || !deadline) {
    return { onTime: null, label: 'Sin fecha límite definida' }
  }
  const sub = new Date(submittedAt + 'T12:00:00')
  const lim = new Date(deadline + 'T23:59:59')
  const diffMs = sub - lim
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24))
  if (diffDays <= 0) {
    return { onTime: true, label: 'Entregado a tiempo' }
  }
  return { onTime: false, label: `Entregado con ${diffDays} día(s) de retraso` }
}

export function getApprovedCount(project) {
  if (!project.advances) return 0
  return project.advances.filter(a => a.status === 'Aprobado').length
}

export function computeProjectStatus(project) {
  if (!project.advances) return 'En revisión'
  const approved = getApprovedCount(project)
  if (approved >= TOTAL_ADVANCES) return 'Aprobado'
  return 'En revisión'
}

export function getProgressPercent(project) {
  return Math.round((getApprovedCount(project) / TOTAL_ADVANCES) * 100)
}

export function createDefaultAdvances() {
  return ADVANCE_TITLES.map((title, i) => ({
    number: i + 1,
    title,
    deadline: '',
    status: 'Pendiente',
    allowCorrection: false,
    history: [],
  }))
}

export function getLastSubmission(slot) {
  if (!slot.history.length) return null
  return slot.history[slot.history.length - 1]
}

export function badgeClass(status) {
  if (status === 'Aprobado' || status === 'Activo') return 'badge-approved badge-active'
  if (status === 'Rechazado') return 'badge-rejected'
  if (status === 'Pendiente' || status === 'Pendiente entrega' || status === 'Inactivo' || status === 'Finalizado')
    return 'badge-inactive'
  return 'badge-pending'
}

export function getActiveSlot(project) {
  if (!project || !project.advances) return null
  for (let i = 0; i < project.advances.length; i++) {
    const slot = project.advances[i]
    if (slot.status === 'Aprobado') continue
    if (i > 0 && project.advances[i - 1].status !== 'Aprobado') return null

    const last = getLastSubmission(slot)

    if (slot.allowCorrection) {
      const correctionNum = slot.history.filter(h => h.isCorrection).length + 1
      return { slot, index: i, mode: 'correction', correctionNum }
    }

    if (!last) return { slot, index: i, mode: 'original' }
    if (last.status === 'En revisión') return null
    // FIX: Rechazado should allow re-upload like correction
    if (last.status === 'Rechazado') {
      return { slot, index: i, mode: 'correction', correctionNum: slot.history.filter(h => h.isCorrection || h.status === 'Rechazado').length + 1 }
    }
  }
  return null
}

export function getProjectLastAdvanceDate(project) {
  let lastDate = null
  if (!project || !project.advances) return null
  project.advances.forEach(slot => {
    const last = getLastSubmission(slot)
    if (last && last.submittedAt) {
      if (!lastDate || last.submittedAt > lastDate) {
        lastDate = last.submittedAt
      }
    }
  })
  return lastDate
}

export function canStudentDeleteSubmission(project, slotIndex, entryId) {
  const slot = project.advances[slotIndex]
  if (!slot || !slot.deadline) return false
  if (isDeadlineExpired(slot.deadline)) return false
  const last = getLastSubmission(slot)
  if (!last || last.id !== entryId) return false
  if (last.status !== 'En revisión') return false
  return true
}
