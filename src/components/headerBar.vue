<script setup>
import { onUnmounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { Icon } from '@iconify/vue'
import { useSettingStore } from '@/stores/setting'
import { useBrowserSession } from '@/platform/browserSession.js'
import InstallButton from './InstallButton.vue'

const route = useRoute()
const store = useSettingStore()
const browser = useBrowserSession()
const narrow = window.matchMedia('(max-aspect-ratio: 9/14)')
const buttonSize = ref(narrow.matches ? 'mini' : 'small')
const resize = () => { buttonSize.value = narrow.matches ? 'mini' : 'small' }
narrow.addEventListener('change', resize)
onUnmounted(() => narrow.removeEventListener('change', resize))

const toggleFullScreen = () => browser.toggleFullScreen().catch(error => {
  alert(`无法启用全屏模式: ${error.message}`)
})
</script>
<template>
  <div class="flex justify-between items-center h-5vh pt-9 pr-1.5rem pl-1.5rem">
    <div class="flex flex-1 items-center gap-2">
      <Icon class="font-size-8" icon="noto:yo-yo" />
      <span :style="{ color: store.darkTheme === 'dark' ? '#ffffff' : store.primaryColor }" class="font-700 font-size-1.2rem">YoYoScore</span>
    </div>
    <div class="flex gap-1">
      <InstallButton :color="store.primaryColor" :size="buttonSize">安装</InstallButton>
      <van-button :color="store.primaryColor" :disabled="route.name !== 'home'" :size="buttonSize"
        @click="store.changeBtnOrder()">切换布局</van-button>
      <van-button :color="store.primaryColor" :size="buttonSize" @click="toggleFullScreen">切换全屏</van-button>
      <van-button :color="store.primaryColor" :size="buttonSize"
        @click="store.darkTheme = store.darkTheme === 'light' ? 'dark' : 'light'">
        {{ store.darkTheme === 'dark' ? '黑夜' : '白天' }}
      </van-button>
    </div>
  </div>
</template>
