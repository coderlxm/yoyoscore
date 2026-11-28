import assert from 'node:assert/strict'
import test from 'node:test'
import { resolveObjectURL } from 'node:buffer'
import ExcelJS from 'exceljs'
import { rankGames } from '../src/domain/results.js'
import exportResults from '../src/utils/exportToXlsx.js'

test('downloaded XLSX preserves game sheets, rows, rank, score text, remarks and styling', async (t) => {
  const records = [
    { game: 'Open', name: 'A', pointadd: 5, pointmin: 0, sumScore: 5, tips: 'final' },
    { game: 'Open', name: '', pointadd: 2, pointmin: 1, sumScore: 1 },
    { game: '', name: '', pointadd: 0, pointmin: 0, sumScore: 0 },
  ]
  let downloaded
  const link = { click() { downloaded = resolveObjectURL(this.href) } }
  globalThis.document = { createElement: () => link }
  t.after(() => { delete globalThis.document })

  await exportResults(rankGames(records, '0'), '#f01654')
  assert.equal(link.download, '比赛成绩表.xlsx')
  assert.equal(downloaded.type, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.load(await downloaded.arrayBuffer())
  assert.deepEqual(workbook.worksheets.map(sheet => sheet.name), ['Open', ' '])
  const [open, unnamed] = workbook.worksheets
  assert.equal(open.getCell('D1').master.address, 'A1')
  assert.equal(open.getCell('A1').value, 'Open')
  assert.equal(open.getCell('A1').font.size, 14)
  assert.equal(open.getCell('A1').fill.fgColor.argb, 'f01654')
  assert.deepEqual(open.getRow(2).values.slice(1), ['选手姓名', '得分', '排名', '备注'])
  assert.deepEqual(open.getRow(3).values.slice(1), ['--', '20.00(2-1=1)', 2, '--'])
  assert.deepEqual(open.getRow(4).values.slice(1), ['A', '100.00(5-0=5)', 1, 'final'])
  assert.deepEqual(unnamed.getRow(3).values.slice(1), ['--', '0.00', 1, '--'])
  assert.deepEqual(open.columns.map(column => column.width), [20, 25, 10, 40])
  assert.equal(resolveObjectURL(link.href), undefined)
})
