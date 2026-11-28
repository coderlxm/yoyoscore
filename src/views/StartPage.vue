<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useSettingStore } from '@/stores/setting';
import { Icon } from '@iconify/vue';
import { useBrowserSession } from '@/platform/browserSession.js'
import { markSessionStarted } from '@/router/session.js'
import InstallButton from '@/components/InstallButton.vue'
import QRCode from 'qrcode';
import { showFailToast, showSuccessToast } from 'vant';
const router = useRouter()
const store = useSettingStore()
const browser = useBrowserSession()
const startUse = () => {
  markSessionStarted()
  router.push({ name: 'home' })
}
const qrCodeUrl = ref('');
const showShare = ref(false)
const showQRCode = ref(false)
const options = [
  { name: '复制链接', icon: 'link' },
  { name: '二维码', icon: 'qrcode' }
];
const share = () => {
  showShare.value = true
}
const generateQRCode = async () => {
  try {
    qrCodeUrl.value = await QRCode.toDataURL(window.location.href, {
      width: 150, // 设置二维码宽度
      height: 150, // 设置二维码高度
      margin: 2 // 设置边距（可选）
    });
    showQRCode.value = true;
  } catch {
    showFailToast('二维码生成失败');
  }
};
const onSelect = async (option) => {
  switch (option.name) {
    case '二维码':
      await generateQRCode();
      break;
    case '复制链接':
      await copyLink();
      break;
  }
  showShare.value = false;
};

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(window.location.href)
    showSuccessToast({ message: '链接已复制', overlay: true })
  } catch {
    showFailToast('链接复制失败')
  }
}
const saveToAlbum = () => {
  const aTag = document.createElement('a')
  aTag.href = qrCodeUrl.value
  aTag.download = 'YoYoScore.png'
  document.body.appendChild(aTag)
  aTag.click()
  document.body.removeChild(aTag)
}
</script>
<template>
  <Transition appear name="bounce">
    <div class="full flex flex-col items-center justify-center">
      <div :style="{ 'color': store.primaryColor }" class="flex-1 gap-1 flex flex-col items-center justify-center">
        <Icon class="font-size-30" icon="noto:yo-yo" />
        <h1>YoYoScore</h1>
        <h5 v-if="!browser.isChrome" :style="{ 'color': store.primaryColor }">为获得最佳体验，请使用Chrome浏览器</h5>
        <van-button style="margin-bottom: 1rem;" :plain="!browser.isIOS" :color="store.primaryColor"
          size="large" @click="startUse">开始使用</van-button>
        <InstallButton v-if="browser.isMobile && !browser.isIOS" style="margin-bottom: 1rem;"
          :color="store.primaryColor" size="large">安装YoYoScore</InstallButton>
        <van-button :color="store.primaryColor" size="large" @click="share">分享YoYoScore</van-button>
      </div>
    </div>
  </Transition>
  <van-share-sheet :style="{ color: store.primaryColor }" v-model:show="showShare" title="立即分享给好友" :options="options"
    @select="onSelect" />
  <van-popup round v-model:show="showQRCode" position="bottom" :style="{ height: '18rem' }">
    <div class="p-6 w-full gap-5 flex flex-col justify-center items-center">
      <img class="mt-5" :src="qrCodeUrl" alt="QR Code" />
      <van-button size="small" @click="saveToAlbum" :color="store.primaryColor">保存二维码</van-button>
    </div>
  </van-popup>
</template>
<style>
.full {
  min-height: 91vh;
}

.bounce-enter-active {
  animation: bounce-in 0.6s;
}

.bounce-leave-active {
  animation: bounce-in 0.6s reverse;
}

@keyframes bounce-in {
  0% {
    transform: scale(0);
  }

  50% {
    transform: scale(1.25);
  }

  100% {
    transform: scale(1);
  }
}
</style>
