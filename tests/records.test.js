import assert from 'node:assert/strict'
import test from 'node:test'
import { createPinia } from 'pinia'
import { useRecordStore } from '../src/stores/record.js'
import { useResultStore } from '../src/stores/result.js'
import { rankGames } from '../src/domain/results.js'

test('saving a draft preserves the stored field names, trim and zero-only rules', () => {
  const store = useRecordStore(createPinia())
  const zero = { pointadd: 0, pointmin: 0, computedScore: 0 }
  store.$patch({ name: ' 00 ', game: ' ', tips: '' })
  assert.equal(store.saveScore(zero), undefined)
  assert.deepEqual([store.game, store.name, store.tips, store.recordedGames.length], ['', '', '', 0])
  store.$patch({ name: ' Zoe ', game: ' Open ', tips: ' final ' })
  const saved = store.saveScore(zero)
  assert.deepEqual(saved, { pointadd: 0, pointmin: 0, sumScore: 0, name: 'Zoe', game: 'Open', tips: 'final' })
  assert.deepEqual(store.recordedGames, [saved])
  store.saveScore({ pointadd: 1, pointmin: 1, computedScore: 0 })
  assert.equal(store.recordedGames.length, 2)
  assert.deepEqual(store.gamesList, ['Open'])
})

test('a legacy snapshot without remarks supports deleting a specific equal row, a group, and all results', () => {
  const old = { pointadd: 2, pointmin: 1, sumScore: 1, name: 'Jo', game: 'Open' }
  const pinia = createPinia()
  pinia.state.value = {
    record: { activeNames: ['2'], recordedGames: [old, { ...old }, { ...old, game: '' }], game: '', name: '', tips: '' },
    result: { activeNames: ['Open'] },
  }
  const store = useRecordStore(pinia)
  assert.deepEqual(useResultStore(pinia).activeNames, ['Open'])
  const [open] = rankGames(store.recordedGames, '1')
  const first = open.rows[0].record
  const second = open.rows[1].record
  store.removeRecord(second)
  assert.equal(store.recordedGames[0], first)
  store.removeRecord(second)
  assert.equal(store.recordedGames.length, 2)
  store.removeGame('Open')
  assert.deepEqual(store.recordedGames.map(record => record.game), [''])
  store.clearRecords()
  assert.deepEqual(store.recordedGames, [])
  assert.deepEqual(store.activeNames, ['2'])
})

test('expanded panels follow remaining games after hydration or deletion', () => {
  const result = useResultStore(createPinia())
  result.activeNames = ['deleted', '', 'Open', 'Open']
  result.retainGames(['Open', '', 'Final'])
  assert.deepEqual(result.activeNames, ['', 'Open'])
  const unchanged = result.activeNames
  result.retainGames(['Final', 'Open', ''])
  assert.equal(result.activeNames, unchanged)
  result.retainGames([])
  assert.deepEqual(result.activeNames, [])
})
