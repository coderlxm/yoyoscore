import assert from 'node:assert/strict'
import test from 'node:test'
import { createRouterMatcher } from 'vue-router'
import routes from '../src/router/routes.js'
import { offlineShellUrl } from '../src/router/paths.js'

test('offline fallback follows the actual router for all pages, query strings, case and trailing slashes', () => {
  const matcher = createRouterMatcher(routes, {})
  for (const scope of ['https://example.test/', 'https://example.test/sub/']) {
    for (const { path } of routes) {
      for (const suffix of ['', '/', '//']) {
        const url = new URL(scope + path.slice(1).toUpperCase() + suffix + '?tab=1#top')
        const pagePath = '/' + url.pathname.slice(new URL(scope).pathname.length)
        const match = matcher.resolve({ path: pagePath }, {}).matched.length > 0
        assert.equal(offlineShellUrl(url, scope), match ? scope + 'index.html' : undefined, url.href)
      }
    }
  }
})

test('unmatched navigation, assets and other origins keep their existing failure response', () => {
  const scope = 'https://example.test/sub/'
  for (const url of [
    'https://example.test/sub/other',
    'https://example.test/sub/home/deeper',
    'https://example.test/sub/assets/app.js',
    'https://example.test/home',
    'https://other.test/sub/result',
  ]) {
    assert.equal(offlineShellUrl(url, scope), undefined, url)
  }
})
