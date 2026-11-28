import assert from 'node:assert/strict'
import test from 'node:test'
import { createApp, effectScope, nextTick, ref } from 'vue'
import { createPinia } from 'pinia'
import { createPersistedState } from 'pinia-plugin-persistedstate'
import { useScoreStore } from '../src/stores/score.js'
import { useScoreInput } from '../src/composables/useScoreInput.js'

test('legacy counters hydrate, count, reset and persist under the same key', async () => {
  const data = new Map([['score', JSON.stringify({
    pointadd: 3, pointmin: 2, keyDownAudio: {}, cont: { name: '' }, contInfo: []
  })]])
  const storage = {
    getItem: key => data.get(key),
    setItem: (key, value) => data.set(key, value)
  }
  const pinia = createPinia().use(createPersistedState({ storage }))
  createApp({}).use(pinia)
  const score = useScoreStore(pinia)
  assert.deepEqual({ ...score.$state }, { pointadd: 3, pointmin: 2 })
  assert.equal(score.computedScore, 1)
  score.countPoint('deduct')
  score.countPoint('deduct')
  score.countPoint('add')
  assert.equal(score.computedScore, 0)
  await nextTick()
  assert.deepEqual(JSON.parse(data.get('score')), { pointadd: 4, pointmin: 4 })
  score.pressToZero()
  await nextTick()
  assert.deepEqual(JSON.parse(data.get('score')), { pointadd: 0, pointmin: 0 })
})

test('keyboard and button input count synchronously and release page resources', async t => {
  const audioCalls = []
  const vibrations = []
  const target = new EventTarget()
  const browser = { vibrate: value => vibrations.push(value) }
  const globals = {
    window: target,
    navigator: browser,
    Audio: class {
      load() { audioCalls.push('load') }
      play() { audioCalls.push('play'); return Promise.resolve() }
      pause() { audioCalls.push('pause') }
    }
  }
  for (const [name, value] of Object.entries(globals)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name)
    Object.defineProperty(globalThis, name, { value, configurable: true })
    t.after(() => {
      if (original) Object.defineProperty(globalThis, name, original)
      else delete globalThis[name]
    })
  }
  const scope = effectScope()
  t.after(() => scope.stop())
  const settings = ref({ keyboard: true, audio: '1', vibrate: '1', vibMethod: '2' })
  const score = useScoreStore(createPinia())
  const click = scope.run(() => useScoreInput(score, settings, '/typing.mp3'))
  function key(type, code, repeat = false) {
    target.dispatchEvent(Object.assign(new Event(type), { code, repeat }))
  }

  click('add')
  key('keydown', 'Equal')
  key('keydown', 'Equal')
  key('keydown', 'Equal', true)
  key('keydown', 'Minus')
  key('keyup', 'Equal')
  key('keydown', 'Equal')
  assert.deepEqual([score.pointadd, score.pointmin], [3, 1])
  assert.deepEqual(vibrations, [25, 25, 25, 25])
  assert.deepEqual(audioCalls, ['load', 'play', 'play', 'play', 'play'])

  settings.value.audio = '2'
  settings.value.vibMethod = '1'
  target.dispatchEvent(new Event('blur'))
  key('keydown', 'Equal')
  assert.equal(vibrations.at(-1), 200)
  delete browser.vibrate
  key('keydown', 'NumpadAdd')
  key('keydown', 'NumpadSubtract')
  key('keydown', 'Space')
  assert.deepEqual([score.pointadd, score.pointmin], [5, 2])

  settings.value.keyboard = false
  await nextTick()
  key('keydown', 'Minus')
  assert.equal(score.pointmin, 2)
  settings.value.keyboard = true
  await nextTick()
  key('keydown', 'Minus')
  assert.equal(score.pointmin, 3)
  scope.stop()
  target.dispatchEvent(new Event('blur'))
  key('keydown', 'Equal')
  assert.equal(score.pointadd, 5)
  assert.equal(audioCalls.at(-1), 'pause')
})
