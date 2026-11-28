import { pagePaths } from './paths.js'

const routes = [
  {
    path: pagePaths.start,
    name: 'start',
    meta: {
      start: true
    },
    component: () => import('../views/StartPage.vue')
  },
  {
    path: pagePaths.home,
    name: 'home',
    component: () => import('../views/HomeView.vue')
  },
  {
    path: pagePaths.result,
    name: 'result',
    component: () => import('../views/ResultView.vue')
  },
  {
    path: pagePaths.setting,
    name: 'setting',
    component: () => import('../views/SettingView.vue')
  },
  {
    path: pagePaths.record,
    name: 'record',
    component: () => import('../views/RecordView.vue')
  }
]
export default routes
