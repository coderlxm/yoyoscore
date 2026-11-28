import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import UAParser from 'ua-parser-js'

export const useBrowserSession = defineStore('browserSession', () => {
  const { os, browser, device } = new UAParser().getResult()
  const isMobile = device.type === 'mobile' || device.type === 'tablet'
  const isIOS = os.name?.toLowerCase() === 'ios'
  const isChrome = browser.name === 'Chrome' && Boolean(browser.version)
  const isFullScreen = ref(false)
  const installPrompt = shallowRef(null)
  const canInstall = computed(() => Boolean(installPrompt.value))

  function observe() {
    const syncFullScreen = () => { isFullScreen.value = Boolean(document.fullscreenElement) }
    const captureInstall = event => {
      event.preventDefault()
      installPrompt.value = event
    }
    const clearInstall = () => { installPrompt.value = null }
    syncFullScreen()
    document.addEventListener('fullscreenchange', syncFullScreen)
    window.addEventListener('beforeinstallprompt', captureInstall)
    window.addEventListener('appinstalled', clearInstall)
    return () => {
      document.removeEventListener('fullscreenchange', syncFullScreen)
      window.removeEventListener('beforeinstallprompt', captureInstall)
      window.removeEventListener('appinstalled', clearInstall)
      clearInstall()
    }
  }

  async function promptInstall() {
    const prompt = installPrompt.value
    if (!prompt) return
    installPrompt.value = null
    await prompt.prompt()
    await prompt.userChoice
  }

  async function toggleFullScreen() {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }

  return { isMobile, isIOS, isChrome, isFullScreen, canInstall, observe, promptInstall, toggleFullScreen }
})
