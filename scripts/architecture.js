import { resolve } from 'node:path'
import { normalizePath } from 'vite'

// Rollup has already resolved aliases, Vue SFCs and lazy route imports at this point.
export function architecture() {
  let sourceRoot
  return {
    name: 'application-architecture',
    apply: 'build',
    configResolved(config) {
      sourceRoot = normalizePath(resolve(config.root, 'src')) + '/'
    },
    buildEnd(error) {
      if (error) return
      const visited = new Set()
      const stack = []
      const visit = (id) => {
        const name = id.slice(sourceRoot.length)
        const loop = stack.indexOf(name)
        if (loop >= 0) this.error('Circular dependency: ' + [...stack.slice(loop), name].join(' -> '))
        if (visited.has(id)) return
        visited.add(id)
        stack.push(name)
        const { importedIds, dynamicallyImportedIds } = this.getModuleInfo(id)
        for (const dependency of [...importedIds, ...dynamicallyImportedIds]) {
          const local = dependency.startsWith(sourceRoot)
          const target = local ? dependency.slice(sourceRoot.length) : dependency
          // Vite injects this helper when transforming a lazy import for the browser.
          const preloadHelper = dependency === '\0vite/preload-helper.js'
          if (name.startsWith('domain/') && !dependency.startsWith(sourceRoot + 'domain/') && !preloadHelper) {
            this.error(`Domain code may only depend on domain modules: ${name} -> ${target}`)
          }
          if (!local) continue
          if (name.startsWith('stores/') && !target.startsWith('stores/') && !target.startsWith('domain/') && target !== 'theme.js') {
            this.error(`Store depends on an application adapter: ${name} -> ${target}`)
          }
          if (name.startsWith('utils/') && target.startsWith('stores/')) {
            this.error(`Adapter depends on a store: ${name} -> ${target}`)
          }
          visit(dependency)
        }
        stack.pop()
      }
      for (const id of this.getModuleIds()) {
        if (id.startsWith(sourceRoot)) visit(id)
      }
    },
  }
}
