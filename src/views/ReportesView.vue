<template>
  <div>
    <section class="card filter-bar">
      <h3>🔍 Filtros</h3>
      <div class="filter-row">
        <div class="form-group">
          <label>Carrera</label>
          <select v-model="filters.carrera">
            <option value="Todas">Todas</option>
            <option v-for="c in store.getUniqueCareers()" :key="c" :value="c">{{ c }}</option>
          </select>
        </div>
        <div class="form-group">
          <label>Período</label>
          <select v-model="filters.periodo">
            <option value="Todos">Todos</option>
            <option v-for="p in store.getUniquePeriods()" :key="p" :value="p">{{ p }}</option>
          </select>
        </div>
        <div class="form-group">
          <label>Estado</label>
          <select v-model="filters.estado">
            <option value="Todos">Todos</option>
            <option>Aprobado</option>
            <option>En revisión</option>
            <option>Rechazado</option>
          </select>
        </div>
        <button class="btn btn-primary" @click="applyFilters">Filtrar</button>
      </div>
      <div class="btn-group" style="margin-top: 12px">
        <button class="btn btn-outline" @click="downloadCSV">📄 Descargar CSV</button>
        <button class="btn btn-outline" @click="downloadPDF">📊 Descargar PDF</button>
      </div>
    </section>

    <section class="dashboard-grid">
      <div class="card">
        <h3>📊 Proyectos por Estado</h3>
        <div class="chart-bar-container">
          <div class="chart-label">Aprobados</div>
          <div class="chart-bar">
            <div class="chart-fill approved-fill" :style="{ width: barApprovedPct + '%' }">{{ barApproved }}</div>
          </div>
        </div>
        <div class="chart-bar-container">
          <div class="chart-label">En revisión</div>
          <div class="chart-bar">
            <div class="chart-fill review-fill" :style="{ width: barReviewPct + '%' }">{{ barReview }}</div>
          </div>
        </div>
        <div class="chart-bar-container">
          <div class="chart-label">Rechazados</div>
          <div class="chart-bar">
            <div class="chart-fill rejected-fill" :style="{ width: barRejectedPct + '%' }">{{ barRejected }}</div>
          </div>
        </div>
      </div>
      <div class="card">
        <h3>📈 Proyectos por Carrera</h3>
        <table class="simple-table">
          <thead>
            <tr><th>Carrera</th><th>Total</th><th>Aprobados</th><th>Pendientes</th></tr>
          </thead>
          <tbody>
            <tr v-if="Object.keys(byCareer).length === 0">
              <td colspan="4">Sin datos para los filtros seleccionados.</td>
            </tr>
            <tr v-for="(d, c) in byCareer" :key="c">
              <td>{{ c }}</td><td>{{ d.total }}</td><td>{{ d.approved }}</td><td>{{ d.pending }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="card">
      <h3>📋 Listado General de Proyectos</h3>
      <table class="simple-table">
        <thead>
          <tr><th>Estudiante</th><th>Carrera</th><th>Tema</th><th>Período</th><th>Estado</th></tr>
        </thead>
        <tbody>
          <tr v-if="filtered.length === 0">
            <td colspan="5">Sin proyectos para mostrar.</td>
          </tr>
          <tr v-for="p in filtered" :key="p.id">
            <td>{{ p.nombre }}</td>
            <td>{{ p.carrera }}</td>
            <td>{{ p.tema }}</td>
            <td>{{ p.periodo }}</td>
            <td><span :class="'badge ' + badgeClass(p.estado)">{{ p.estado }}</span></td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useTitulacionStore } from '../stores/titulacionStore'
import { badgeClass, computeProjectStatus } from '../utils/helpers'

const store = useTitulacionStore()

const filters = reactive({ carrera: 'Todas', periodo: 'Todos', estado: 'Todos' })

const filtered = ref([])

function applyFilters() {
  store.recargarEstados()
  filtered.value = store.proyectosFiltrados({ ...filters })
  filtered.value.forEach(p => { p.estado = computeProjectStatus(p) })
}

applyFilters()

const barApproved = computed(() => filtered.value.filter(p => p.estado === 'Aprobado').length)
const barReview = computed(() => filtered.value.filter(p => p.estado === 'En revisión').length)
const barRejected = computed(() => filtered.value.filter(p => p.estado === 'Rechazado').length)
const totalFiltered = computed(() => filtered.value.length || 1)

const barApprovedPct = computed(() => Math.round((barApproved.value / totalFiltered.value) * 100))
const barReviewPct = computed(() => Math.round((barReview.value / totalFiltered.value) * 100))
const barRejectedPct = computed(() => Math.round((barRejected.value / totalFiltered.value) * 100))

const byCareer = computed(() => {
  const map = {}
  filtered.value.forEach(p => {
    if (!map[p.carrera]) map[p.carrera] = { total: 0, approved: 0, pending: 0 }
    map[p.carrera].total++
    if (p.estado === 'Aprobado') map[p.carrera].approved++
    else map[p.carrera].pending++
  })
  return map
})

function downloadCSV() {
  if (!filtered.value.length) { alert('Aplique los filtros primero para generar el reporte.'); return }
  let csv = '\uFEFF'
  csv += 'REPORTE DE PROYECTOS DE TITULACIÓN\n'
  csv += 'Generado;' + new Date().toLocaleString('es-ES') + '\n'
  csv += 'Filtros;Carrera: ' + filters.carrera + ' | Período: ' + filters.periodo + ' | Estado: ' + filters.estado + '\n\n'
  csv += 'RESUMEN POR ESTADO\nEstado;Cantidad\n'
  csv += 'Aprobados;' + barApproved.value + '\n'
  csv += 'En revisión;' + barReview.value + '\n'
  csv += 'Rechazados;' + barRejected.value + '\n'
  csv += 'Total;' + filtered.value.length + '\n\n'
  csv += 'POR CARRERA\nCarrera;Total;Aprobados;Pendientes\n'
  Object.keys(byCareer.value).forEach(c => {
    const d = byCareer.value[c]
    csv += c + ';' + d.total + ';' + d.approved + ';' + d.pending + '\n'
  })
  csv += '\nDETALLE DE PROYECTOS\nEstudiante;Carrera;Tema;Período;Tutor;Estado\n'
  filtered.value.forEach(p => {
    csv += p.nombre + ';' + p.carrera + ';' + p.tema + ';' + p.periodo + ';' + (p.tutor || '') + ';' + p.estado + '\n'
  })
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'reporte_titulacion.csv'
  a.click()
  alert('Archivo CSV descargado correctamente.')
}

function downloadPDF() {
  if (!filtered.value.length) { alert('Aplique los filtros primero para generar el reporte.'); return }

  const approved = barApproved.value, review = barReview.value, rejected = barRejected.value
  const total = filtered.value.length || 1
  const pctA = Math.round((approved / total) * 100)
  const pctR = Math.round((review / total) * 100)
  const pctX = Math.round((rejected / total) * 100)

  let careerRows = ''
  Object.keys(byCareer.value).forEach(c => {
    const d = byCareer.value[c]
    careerRows += `<tr><td>${c}</td><td>${d.total}</td><td>${d.approved}</td><td>${d.pending}</td></tr>`
  })
  if (!careerRows) careerRows = '<tr><td colspan="4" style="text-align:center;color:#888">Sin datos</td></tr>'

  let projectRows = ''
  filtered.value.forEach(p => {
    const color = p.estado === 'Aprobado' ? '#2e7d32' : p.estado === 'Rechazado' ? '#c62828' : '#f57c00'
    projectRows += `<tr><td>${p.nombre}</td><td>${p.carrera}</td><td>${p.tema}</td><td>${p.periodo}</td><td><span style="color:${color};font-weight:600">${p.estado}</span></td></tr>`
  })
  if (!projectRows) projectRows = '<tr><td colspan="5" style="text-align:center;color:#888">Sin proyectos</td></tr>'

  const html = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8">
<title>Reporte de Titulación</title>
<style>
body{font-family:'Segoe UI',Arial,sans-serif;margin:0;padding:40px;background:#f5f7fb;color:#1a1a2e}
.page{max-width:900px;margin:0 auto;background:#fff;padding:48px;border-radius:12px;box-shadow:0 4px 24px rgba(0,0,0,.08)}
.header{border-bottom:3px solid #4f46e5;padding-bottom:24px;margin-bottom:32px}
.header h1{margin:0;font-size:26px;color:#4f46e5}
.header p{margin:8px 0 0;color:#666;font-size:14px}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:32px}
.stat{background:linear-gradient(135deg,#f8f9ff,#eef0ff);border-radius:12px;padding:20px;text-align:center;border:1px solid #e8eaf6}
.stat h3{margin:0;font-size:32px;color:#4f46e5}
.stat p{margin:6px 0 0;font-size:13px;color:#555}
.stat.approved h3{color:#2e7d32}.stat.review h3{color:#f57c00}.stat.rejected h3{color:#c62828}
h2{font-size:18px;color:#333;margin:28px 0 12px;border-left:4px solid #4f46e5;padding-left:12px}
.bars{margin-bottom:24px}
.bar-row{display:flex;align-items:center;margin-bottom:10px;gap:12px}
.bar-label{width:100px;font-size:13px;font-weight:600}
.bar-track{flex:1;height:24px;background:#eee;border-radius:6px;overflow:hidden}
.bar-fill{height:100%;border-radius:6px;display:flex;align-items:center;justify-content:flex-end;padding-right:8px;color:#fff;font-size:12px;font-weight:600}
.fill-a{background:#4caf50}.fill-r{background:#ff9800}.fill-x{background:#ef5350}
table{width:100%;border-collapse:collapse;font-size:13px;margin-bottom:24px}
th{background:#4f46e5;color:#fff;padding:12px;text-align:left}
td{padding:10px 12px;border-bottom:1px solid #eee}
tr:nth-child(even){background:#fafbff}
.footer{margin-top:40px;padding-top:16px;border-top:1px solid #eee;font-size:12px;color:#999;text-align:center}
@media print{body{background:#fff;padding:0}.page{box-shadow:none;padding:24px}}
</style></head><body><div class="page">
<div class="header"><h1>📊 Reporte de Proyectos de Titulación</h1>
<p>Universidad — Sistema de Control de Titulación</p>
<p>Generado: ${new Date().toLocaleString('es-ES')}</p>
<p>Filtros: Carrera <strong>${filters.carrera}</strong> · Período <strong>${filters.periodo}</strong> · Estado <strong>${filters.estado}</strong></p></div>
<div class="stats">
<div class="stat"><h3>${filtered.value.length}</h3><p>Total registrados</p></div>
<div class="stat approved"><h3>${approved}</h3><p>Aprobados</p></div>
<div class="stat review"><h3>${review}</h3><p>En revisión</p></div>
<div class="stat rejected"><h3>${rejected}</h3><p>Rechazados</p></div></div>
<h2>Proyectos por estado</h2><div class="bars">
<div class="bar-row"><span class="bar-label">Aprobados</span><div class="bar-track"><div class="bar-fill fill-a" style="width:${pctA}%">${approved}</div></div></div>
<div class="bar-row"><span class="bar-label">En revisión</span><div class="bar-track"><div class="bar-fill fill-r" style="width:${pctR}%">${review}</div></div></div>
<div class="bar-row"><span class="bar-label">Rechazados</span><div class="bar-track"><div class="bar-fill fill-x" style="width:${pctX}%">${rejected}</div></div></div></div>
<h2>Proyectos por carrera</h2><table><thead><tr><th>Carrera</th><th>Total</th><th>Aprobados</th><th>Pendientes</th></tr></thead><tbody>${careerRows}</tbody></table>
<h2>Listado general de proyectos</h2><table><thead><tr><th>Estudiante</th><th>Carrera</th><th>Tema</th><th>Período</th><th>Estado</th></tr></thead><tbody>${projectRows}</tbody></table>
<div class="footer">Documento simulado generado por el Sistema de Titulación · Uso académico</div></div>
<script>window.onload=function(){setTimeout(function(){window.print()},400)}<\/script></body></html>`

  const win = window.open('', '_blank')
  if (!win) { alert('Permita ventanas emergentes para exportar el PDF.'); return }
  win.document.write(html)
  win.document.close()
}
</script>
