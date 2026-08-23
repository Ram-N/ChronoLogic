import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
  },
  {
    path: '/play',
    name: 'play',
    component: () => import('@/views/GameView.vue'),
  },
  {
    path: '/coexist',
    name: 'coexist',
    component: () => import('@/views/CoExistView.vue'),
  },
  {
    path: '/historia',
    name: 'historia',
    component: () => import('@/views/HistoriaView.vue'),
  },
  {
    path: '/results',
    name: 'results',
    component: () => import('@/views/ResultsView.vue'),
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('@/views/SettingsView.vue'),
  },
  {
    path: '/daily',
    name: 'daily',
    component: () => import('@/views/DailyView.vue'),
  },
  {
    path: '/daily/results',
    name: 'daily-results',
    component: () => import('@/views/DailyResultsView.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
