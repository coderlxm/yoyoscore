import assert from 'node:assert/strict'
import test from 'node:test'
import { rankGames } from '../src/domain/results.js'

test('one ranking supplies stable ties, duplicate names and all three score displays', () => {
  const first = { game: 'Open', name: ' Alex ', pointadd: 5, pointmin: 0, sumScore: 5 }
  const second = { game: 'Open', name: 'Alex', pointadd: 6, pointmin: 1, sumScore: 5 }
  const zero = { game: 'Open', name: '', pointadd: 1, pointmin: 1, sumScore: 0 }
  const penalty = { game: 'Open', name: '', pointadd: 0, pointmin: 2, sumScore: -2 }
  const records = Object.freeze([first, second, zero, penalty])
  const [desc] = rankGames(records, '1')
  const [asc] = rankGames(records, '0')
  assert.deepEqual(desc.rows.map(row => row.record), [first, second, zero, penalty])
  assert.deepEqual(asc.rows.map(row => row.record), [penalty, zero, first, second])
  assert.deepEqual(desc.rows.map(row => row.rank), [1, 2, 3, 4])
  assert.deepEqual(asc.rows.map(row => row.rank), [4, 3, 2, 1])
  assert.deepEqual(desc.rows.map(row => row.repeatName), [true, true, false, false])
  assert.equal(asc.rows[2].record, first)
  assert.deepEqual(desc.rows[2].scores, { percentage: '0.00', count: '0.00', full: '0.00' })
  assert.deepEqual(asc.rows[0].scores, { percentage: '-40.00', count: '0-2=-2', full: '-40.00(0-2=-2)' })
  assert.deepEqual(asc.rows[0].scores, desc.rows[3].scores)
})

test('empty, numeric and built-in property names are separate groups in existing key order', () => {
  const records = ['12', '', '2', 'constructor'].map(game => ({ game, name: 'A', sumScore: 0 }))
  const groups = rankGames(records, '1')
  assert.deepEqual(groups.map(group => group.game), ['2', '12', '', 'constructor'])
  assert.ok(groups.every(group => !group.rows[0].repeatName && group.rows[0].rank === 1))
  assert.deepEqual(rankGames([], '1'), [])
})

test('a non-positive highest score retains the legacy percentage', () => {
  for (const [best, percentage] of [[0, '-Infinity'], [-1, '300.00']]) {
    const records = [best, -3].map(sumScore => ({ game: 'A', name: '', pointadd: 0, pointmin: -sumScore, sumScore }))
    for (const order of ['0', '1']) {
      const [group] = rankGames(records, order)
      assert.equal(group.rows.find(row => row.record === records[1]).scores.percentage, percentage)
    }
  }
})
