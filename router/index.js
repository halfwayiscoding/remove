import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../pages/index/index.vue')
  },
  {
    path: '/result',
    name: 'Result',
    component: () => import('../pages/result/result.vue')
  },
  {
    path: '/history',
    name: 'History',
    component: () => import('../pages/history/history.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router