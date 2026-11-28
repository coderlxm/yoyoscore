import assert from 'node:assert/strict'
import test from 'node:test'
import { createApp, nextTick } from 'vue'
import { createPinia } from 'pinia'
import { createPersistedState } from 'pinia-plugin-persistedstate'
import { useSettingStore } from '../src/stores/setting.js'
import { useBrowserSession } from '../src/platform/browserSession.js'

test('legacy preferences and layout survive reload without restoring browser objects', async () => {
  let snapshot = JSON.stringify({
    settingForm: { audio: '2', sort: '0' }, darkTheme: 'dark', primaryColor: '#345678',
    btnOrder: { orderMedium: 1, orderTop: 2, orderBottom: 3 },
    isFullScreen: true, deferredPrompt: {}, deviceType: 'mobile'
  })
  const storage = {
    getItem(key) { return key === 'setting' ? snapshot : null },
    setItem(key, text) { assert.equal(key, 'setting'); snapshot = text }
  }
  const pinia = createPinia().use(createPersistedState({ storage }))
  createApp({}).use(pinia)
  const store = useSettingStore(pinia)
  assert.deepEqual(store.settingForm, {
    trigger: 1, audio: '2', sort: '0', vibrate: '1', vibMethod: '2', keyboard: true
  })
  assert.equal(store.darkTheme, 'dark')
  assert.equal(store.primaryColor, '#345678')
  assert.equal(store.btnOrder.orderTop, 2)
  assert.deepEqual(Object.keys(store.$state).sort(), ['btnOrder', 'darkTheme', 'primaryColor', 'settingForm'])
  for (const expected of [[1, 3, 2], [1, 2, 3], [2, 1, 3]]) {
    store.changeBtnOrder()
    assert.deepEqual(Object.values(store.btnOrder), expected)
  }
  await nextTick()
  assert.deepEqual(JSON.parse(snapshot), store.$state)
})

test('the application owns fullscreen changes and consumes each install event once', async t => {
  const win = new EventTarget()
  const doc = Object.assign(new EventTarget(), { fullscreenElement: {} })
  globalThis.window = win
  globalThis.document = doc
  t.after(() => { delete globalThis.window; delete globalThis.document })
  const browser = useBrowserSession(createPinia())
  const stop = browser.observe()
  assert.equal(browser.isFullScreen, true)
  doc.fullscreenElement = null
  doc.dispatchEvent(new Event('fullscreenchange'))
  assert.equal(browser.isFullScreen, false)
  let prompts = 0
  function offer() {
    const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt() { prompts++ }, userChoice: Promise.resolve({ outcome: 'accepted' })
    })
    win.dispatchEvent(event)
    return event
  }
  assert.equal(offer().defaultPrevented, true)
  await Promise.all([browser.promptInstall(), browser.promptInstall()])
  assert.equal(prompts, 1)
  assert.equal(browser.canInstall, false)
  offer()
  win.dispatchEvent(new Event('appinstalled'))
  assert.equal(browser.canInstall, false)
  stop()
  assert.equal(offer().defaultPrevented, false)
  assert.equal(browser.canInstall, false)
})
