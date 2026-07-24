import { createRouter, createWebHistory } from 'vue-router'
import { useTitulacionStore } from '../stores/titulacionStore'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/LoginView.vue'),
  },
  {
    path: '/',
    redirect: '/dashboard',
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('../views/DashboardView.vue'),
    meta: { requiresAuth: true, roles: ['admin'] },
  },
  {
    path: '/admin',
    name: 'Admin',
    component: () => import('../views/AdminView.vue'),
    meta: { requiresAuth: true, roles: ['admin'] },
  },
  {
    path: '/estudiante',
    name: 'Estudiante',
    component: () => import('../views/EstudianteView.vue'),
    meta: { requiresAuth: true, roles: ['estudiante'] },
  },
  {
    path: '/tutor',
    name: 'Tutor',
    component: () => import('../views/TutorView.vue'),
    meta: { requiresAuth: true, roles: ['tutor'] },
  },
  {
    path: '/avances/:id?',
    name: 'Avances',
    component: () => import('../views/AvancesView.vue'),
    meta: { requiresAuth: true, roles: ['tutor'] },
  },
  {
    path: '/registro',
    name: 'Registro',
    component: () => import('../views/RegistroProyectoView.vue'),
    meta: { requiresAuth: true, roles: ['admin'] },
  },
  {
    path: '/reportes',
    name: 'Reportes',
    component: () => import('../views/ReportesView.vue'),
    meta: { requiresAuth: true, roles: ['admin'] },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    redirect: '/login',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, from, next) => {
  const store = useTitulacionStore()
  if (to.meta.requiresAuth && !store.estaAutenticado) {
    return next('/login')
  }
  if (to.meta.roles && !to.meta.roles.includes(store.userRole)) {
    const redirectMap = { admin: '/dashboard', tutor: '/tutor', estudiante: '/estudiante' }
    return next(redirectMap[store.userRole] || '/login')
  }
  if (to.path === '/login' && store.estaAutenticado) {
    const redirectMap = { admin: '/dashboard', tutor: '/tutor', estudiante: '/estudiante' }
    return next(redirectMap[store.userRole] || '/login')
  }
  next()
})

export default router
