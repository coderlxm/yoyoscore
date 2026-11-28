import assert from 'node:assert/strict'
import test from 'node:test'
import press from '../src/utils/methodForPress.js'

function dispatch(element, type, button = 0) {
  const event = new Event(type, { cancelable: true, bubbles: true })
  Object.assign(event, { button })
  element.dispatchEvent(event)
  return event
}

test('short presses run once on release, consume the touch and ignore cancellation', () => {
  const element = new EventTarget()
  let calls = 0
  press.mounted(element, { value: { long: false, action: () => calls++ } })
  dispatch(element, 'touchstart')
  assert.equal(calls, 0)
  assert.equal(dispatch(element, 'touchend').defaultPrevented, true)
  dispatch(element, 'touchstart')
  dispatch(element, 'touchcancel')
  dispatch(element, 'mousedown', 2)
  dispatch(element, 'mouseup', 2)
  assert.equal(calls, 1)

  dispatch(element, 'mousedown')
  dispatch(element, 'mouseup')
  assert.equal(calls, 2)
  press.unmounted(element)
})

test('long presses honor hold duration, binding changes and unmount', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const element = new EventTarget()
  const calls = []
  press.mounted(element, { value: { long: true, action: () => calls.push('old') } })
  dispatch(element, 'mousedown')
  t.mock.timers.tick(999)
  dispatch(element, 'mouseup')
  t.mock.timers.tick(1)
  assert.deepEqual(calls, [])

  dispatch(element, 'touchstart')
  press.updated(element, { value: { long: true, action: () => calls.push('latest') } })
  t.mock.timers.tick(1000)
  dispatch(element, 'touchend')
  assert.deepEqual(calls, ['latest'])

  dispatch(element, 'mousedown')
  dispatch(element, 'mouseleave')
  t.mock.timers.tick(1000)
  dispatch(element, 'mousedown')
  press.updated(element, { value: { long: false, action: () => calls.push('short') } })
  dispatch(element, 'mouseup')
  t.mock.timers.tick(1000)
  assert.deepEqual(calls, ['latest'])

  press.updated(element, { value: { long: true, action: () => calls.push('unmounted') } })
  dispatch(element, 'mousedown')
  press.unmounted(element)
  t.mock.timers.tick(1000)
  dispatch(element, 'mousedown')
  t.mock.timers.tick(1000)
  assert.deepEqual(calls, ['latest'])
})
