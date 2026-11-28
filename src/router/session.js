const startedKey = 'isRegUser'

export function markSessionStarted() {
  sessionStorage.setItem(startedKey, 'true')
}

export function requireStartedSession(to) {
  if (!sessionStorage.getItem(startedKey) && to.name !== 'start') {
    return { name: 'start' }
  }
}
