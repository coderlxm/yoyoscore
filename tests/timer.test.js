import assert from 'node:assert/strict'
import test from 'node:test'
import { effectScope } from 'vue'
import { useStopwatch } from '../src/composables/useStopwatch.js'

test('stopwatch uses elapsed wall time, resets on an early stop and cleans up with the page', t => {
  t.mock.timers.enable({ apis: ['Date', 'setInterval'], now: 1000 })
  const scope = effectScope()
  const timer = scope.run(useStopwatch)
  assert.equal(timer.visible.value, false)
  timer.toggle()
  assert.equal(timer.formatted.value, '00:00')
  t.mock.timers.tick(61_000)
  assert.equal(timer.formatted.value, '01:01')
  timer.toggle()
  assert.equal(timer.visible.value, false)
  timer.toggle()
  assert.equal(timer.formatted.value, '00:00')
  scope.stop()
  t.mock.timers.tick(10_000)
  assert.equal(timer.formatted.value, '00:00')
})

test('the existing final display stays at 58:59 for the lifetime of the page', t => {
  t.mock.timers.enable({ apis: ['Date', 'setInterval'], now: 1000 })
  const scope = effectScope()
  const timer = scope.run(useStopwatch)
  timer.toggle()
  t.mock.timers.tick(59 * 60 * 1000)
  assert.equal(timer.formatted.value, '58:59')
  timer.toggle()
  timer.toggle()
  t.mock.timers.tick(5000)
  assert.equal(timer.formatted.value, '58:59')
  scope.stop()
})
