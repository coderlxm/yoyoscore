// Shared with the service worker without importing route components into its bundle.
export const pagePaths = {
  start: '/',
  home: '/home',
  result: '/result',
  setting: '/setting',
  record: '/record',
}

export function offlineShellUrl(requestUrl, scopeUrl) {
  const url = new URL(requestUrl)
  const scope = new URL(scopeUrl)
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return
  // Vue Router's static paths are case-insensitive and accept one trailing slash.
  const path = '/' + url.pathname.slice(scope.pathname.length)
  const page = path.toLowerCase().replace(/\/$/, '') || '/'
  if (Object.values(pagePaths).includes(page)) return new URL('index.html', scope).href
}
