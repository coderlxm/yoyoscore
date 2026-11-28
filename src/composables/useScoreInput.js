import { onScopeDispose, watch } from 'vue'

const keyDirections = new Map([
  ['Equal', 'add'], ['NumpadAdd', 'add'],
  ['Minus', 'deduct'], ['NumpadSubtract', 'deduct']
])

export function useScoreInput(score, settings, soundUrl) {
  const audio = new Audio(soundUrl)
  audio.preload = 'auto'
  audio.load()
  onScopeDispose(() => audio.pause())

  async function playSound() {
    try {
      audio.currentTime = 0
      await audio.play()
    } catch (error) {
      console.error(error)
    }
  }

  function countPoint(direction) {
    score.countPoint(direction)
    const { audio: sound, vibrate, vibMethod } = settings.value
    if (sound === '1') playSound()
    if (vibrate === '1' && navigator.vibrate) {
      if (vibMethod === '1') navigator.vibrate(200)
      if (vibMethod === '2') navigator.vibrate(25)
    }
  }

  watch(() => settings.value.keyboard, (enabled, previous, onCleanup) => {
    if (!enabled) return
    const pressed = new Set()
    function keydown({ code, repeat }) {
      const direction = keyDirections.get(code)
      if (!direction || repeat || pressed.has(code)) return
      pressed.add(code)
      countPoint(direction)
    }
    const keyup = ({ code }) => pressed.delete(code)
    const blur = () => pressed.clear()
    window.addEventListener('keydown', keydown)
    window.addEventListener('keyup', keyup)
    window.addEventListener('blur', blur)
    onCleanup(() => {
      window.removeEventListener('keydown', keydown)
      window.removeEventListener('keyup', keyup)
      window.removeEventListener('blur', blur)
    })
  }, { immediate: true })

  return countPoint
}
