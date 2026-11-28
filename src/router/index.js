import { createRouter, createWebHistory } from 'vue-router'
import routes from './routes.js'
import { requireStartedSession } from './session.js'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})
router.beforeEach(requireStartedSession)

export default router
