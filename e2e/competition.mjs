import assert from 'node:assert/strict'
import test from 'node:test'
import ExcelJS from 'exceljs'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

test('a returning judge scores, saves, exports and opens a new route offline', { timeout: 60000 }, async t => {
  const server = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 0 } })
  t.after(() => { if (server.httpServer.listening) return server.close() })
  const origin = 'http://127.0.0.1:' + server.httpServer.address().port
  const browser = await chromium.launch()
  t.after(() => browser.close())

  const saved = {
    score: { pointadd: 4, pointmin: 1, keyDownAudio: {} },
    setting: { settingForm: { trigger: 0, audio: '2', vibrate: '2', sort: '1' }, deferredPrompt: {} },
    record: { recordedGames: [
      { game: '公开组', name: '林舟', pointadd: 5, pointmin: 0, sumScore: 5 },
      { game: '新秀组', name: '陈星', pointadd: 1, pointmin: 0, sumScore: 1 },
    ] },
  }
  const context = await browser.newContext({
    storageState: { cookies: [], origins: [{
      origin,
      localStorage: Object.entries(saved).map(([name, data]) => ({ name, value: JSON.stringify(data) })),
    }] },
  })
  await context.route(url => ['http:', 'https:'].includes(url.protocol) && url.origin !== origin, route => route.abort())
  const page = await context.newPage()
  page.setDefaultTimeout(10000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  const button = name => page.getByRole('button', { name, exact: true })

  await page.goto(origin)
  await button('开始使用').click()
  await page.getByRole('button', { name: /分数：4/ }).click()
  await page.getByRole('button', { name: /扣分：1/ }).click()
  await button('记录').click()
  await page.getByPlaceholder('选手姓名').fill('吴桐')
  await page.getByPlaceholder('比赛名称').fill('公开组')
  await button('保存').click()
  await page.getByRole('button', { name: /分数：0/ }).waitFor()
  await button('查看结果').click()
  await button('展开全部比赛').click()
  await page.getByRole('row', { name: /陈星/ }).waitFor()
  const row = page.getByRole('row', { name: /吴桐/ })
  const [name, percentage, rank] = await row.getByRole('cell').allTextContents()
  assert.deepEqual([name, percentage, rank], ['吴桐', '60.00', '2'])
  await button('切换分数显示模式').click()
  const counts = await row.getByRole('cell').nth(1).innerText()
  assert.equal(counts, '5-2=3')

  const [download] = await Promise.all([
    page.waitForEvent('download'), button('导出比赛成绩为Excel表格').click(),
  ])
  assert.equal(download.suggestedFilename(), '比赛成绩表.xlsx')
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(await download.path())
  assert.deepEqual(workbook.worksheets.map(sheet => sheet.name), ['公开组', '新秀组'])
  assert.deepEqual(workbook.getWorksheet('公开组').getRow(4).values.slice(1),
    [name, `${percentage}(${counts})`, Number(rank), '--'])

  // This route has never been visited. Stop the origin as well as browser networking.
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
  await server.close()
  await context.setOffline(true)
  const response = await page.goto(origin + '/setting')
  assert.equal(response.fromServiceWorker(), true)
  await button('保存设置').waitFor()
  assert.deepEqual(errors, [])
})
