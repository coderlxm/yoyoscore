<script setup>
import { showFailToast } from 'vant'
import { useBrowserSession } from '@/platform/browserSession.js'

const browser = useBrowserSession()
const install = () => browser.promptInstall().catch(() => showFailToast('安装提示未能打开'))
</script>

<template>
  <van-button v-if="browser.canInstall" @click="install"><slot /></van-button>
</template>
