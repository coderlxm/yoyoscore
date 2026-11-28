import assert from 'node:assert/strict'
import { mkdir, mkdtemp, realpath, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { build } from 'vite'
import { architecture } from '../scripts/architecture.js'

// Exercise the resolved build graph, including aliases and route-style lazy imports.
async function buildModules(t, files, plugins = []) {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'yoyoscore-graph-')))
  t.after(() => rm(root, { recursive: true, force: true }))
  const src = join(root, 'src')
  for (const [name, code] of Object.entries(files)) {
    const path = join(src, name)
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, code)
  }
  return build({
    root,
    configFile: false,
    logLevel: 'silent',
    plugins: [architecture(), ...plugins],
    resolve: { alias: { '@': src } },
    build: { write: false, rollupOptions: { input: join(src, 'main.js') } },
  })
}

test('the build accepts a store using its domain', async t => {
  await buildModules(t, {
    'main.js': "import('./stores/scores')",
    'stores/scores.js': "export { score } from '@/domain/score'",
    'domain/score.js': "export const score = () => import('./points')",
    'domain/points.js': 'export const value = 1',
  })
})

test('the build rejects a cycle through a lazy import and a re-export', async t => {
  await assert.rejects(buildModules(t, {
    'main.js': "export const page = () => import('@/page')",
    'page.js': "export { page } from './main'",
  }), /Circular dependency: main\.js -> page\.js -> main\.js/)
})

test('domain, store and export adapter imports respect their owners', async t => {
  for (const [from, to, error] of [
    ['domain/score', 'stores/score', /Domain code/],
    ['stores/score', 'platform/device', /Store depends/],
    ['utils/exportToXlsx', 'stores/score', /Adapter depends/],
  ]) {
    await assert.rejects(buildModules(t, {
      'main.js': `import('@/${from}')`,
      [`${from}.js`]: `export { value } from '@/${to}'`,
      [`${to}.js`]: 'export const value = 1',
    }), error)
  }
})

test('domain imports must stay inside the domain even when Vite resolves them outside src', async t => {
  const platform = {
    name: 'fixture-platform',
    resolveId(id) { if (id === 'virtual:platform') return '\0' + id },
    load(id) { if (id === '\0virtual:platform') return 'export const value = 1' },
  }
  for (const specifier of ['../../outside', 'node:path', 'virtual:platform']) {
    await assert.rejects(buildModules(t, {
      'main.js': "import('@/domain/score')",
      'domain/score.js': `import '${specifier}'`,
      '../outside.js': 'export const value = 1',
    }, [platform]), /Domain code may only depend on domain modules/)
  }
})
