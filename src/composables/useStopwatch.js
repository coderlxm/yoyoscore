import { computed, onScopeDispose, ref } from 'vue'

const limitSeconds = 59 * 60

export function useStopwatch() {
  const visible = ref(false)
  const seconds = ref(0)
  let timer

  function stop() {
    clearInterval(timer)
    timer = undefined
  }

  function toggle() {
    visible.value = !visible.value
    if (!visible.value) {
      if (timer !== undefined) {
        stop()
        seconds.value = 0
      }
      return
    }

    // A completed stopwatch stays at the last displayed second until the page closes.
    if (seconds.value === limitSeconds - 1) return
    const started = Date.now()
    timer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - started) / 1000)
      seconds.value = Math.min(elapsed, limitSeconds - 1)
      if (elapsed >= limitSeconds) stop()
    }, 1000)
  }

  const formatted = computed(() => {
    const minutes = String(Math.floor(seconds.value / 60)).padStart(2, '0')
    return minutes + ':' + String(seconds.value % 60).padStart(2, '0')
  })
  onScopeDispose(stop)
  return { visible, formatted, toggle }
}
