<script setup>
import { onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import Header from '@/components/headerBar.vue'
import { useSettingStore } from './stores/setting'
import { useBrowserSession } from './platform/browserSession.js'
import 'vant/es/toast/style'
import 'vant/es/dialog/style'
import 'vant/es/notify/style'
import 'vant/es/image-preview/style'

const store = useSettingStore()
const route = useRoute()
const browser = useBrowserSession()
store.settingForm.keyboard = !browser.isMobile
onUnmounted(browser.observe())
</script>

<template>
  <van-config-provider class="h-full" :theme="store.darkTheme">
    <Header v-if="!route.meta.start && route.name !== undefined" />
    <div class="container1">
      <RouterView v-slot="{ Component }">
        <component :is="Component" :key="route.path" />
      </RouterView>
    </div>
  </van-config-provider>
</template>

<style>
.van-theme-dark body {
  color: #f5f5f5;
  background-color: black;
}

.container1 {
  align-items: center;
  padding-left: 1.5rem;
  padding-right: 1.5rem;
}
</style>
