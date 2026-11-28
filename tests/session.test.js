import assert from 'node:assert/strict'
import test from 'node:test'
import { createMemoryHistory, createRouter } from 'vue-router'
import routes from '../src/router/routes.js'
import { markSessionStarted, requireStartedSession } from '../src/router/session.js'

test('start screen gate preserves tab-scoped marker and public route contracts', async t => {
  const values = new Map()
  const original = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage')
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: {
      getItem: key => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, String(value))
    }
  })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'sessionStorage', original)
    else delete globalThis.sessionStorage
  })

  const router = createRouter({
    history: createMemoryHistory(),
    routes: routes.map(route => ({ ...route, component: {} }))
  })
  router.beforeEach(requireStartedSession)
  const paths = { start: '/', home: '/home', record: '/record', setting: '/setting', result: '/result' }
  for (const [name, path] of Object.entries(paths)) {
    assert.equal(router.resolve({ name }).path, path)
    await router.push(path)
    assert.equal(router.currentRoute.value.name, 'start')
  }
  values.set('isRegUser', '')
  await router.push('/home')
  assert.equal(router.currentRoute.value.name, 'start')

  for (const marker of ['false', '0', 'true']) {
    values.set('isRegUser', marker)
    for (const [name, path] of Object.entries(paths)) {
      await router.push(path)
      assert.equal(router.currentRoute.value.name, name)
    }
  }
  values.clear()
  markSessionStarted()
  assert.equal(values.get('isRegUser'), 'true')
  await router.push('/home')
  assert.equal(router.currentRoute.value.name, 'home')
})
