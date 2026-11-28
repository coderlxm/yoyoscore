<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { Icon } from '@iconify/vue'
import { useScoreStore } from '@/stores/score'
import { useSettingStore } from '@/stores/setting'
import { useScoreInput } from '@/composables/useScoreInput.js'
import { useStopwatch } from '@/composables/useStopwatch.js'
import vLongpress from '@/utils/methodForPress.js'
import typingSound from '@/assets/sounds/typing.mp3'

const router = useRouter()
const score = useScoreStore()
const { settingForm, btnOrder, primaryColor } = storeToRefs(useSettingStore())
const countPoint = useScoreInput(score, settingForm, typingSound)
const { visible: clockVisible, formatted: clockText, toggle: toggleClock } = useStopwatch()
const longPress = computed(() => settingForm.value.trigger === 1)
const press = action => ({ action, long: longPress.value })
const toRecord = () => router.push({ name: 'record' })
const toSetting = () => router.push({ name: 'setting' })
const toResult = () => router.push({ name: 'result' })
</script>

<template>
  <div class="flex flex-col gap-5 h-91vh pt-7">
    <van-button :style="{ order: btnOrder.orderTop }" @click="countPoint('add')" class="flex-1" plain
      :color="primaryColor">
      <span class="font-700 font-size-20">+ 1</span>
      <div class="font-size-6 mt-5">分数：{{ score.pointadd }}</div>
    </van-button>
    <div :style="{ order: btnOrder.orderMedium }" class="flex flex-col gap-4">
      <div class="grid gap-3 grid-cols-3">
        <van-button :color="primaryColor"
          v-longpress="press(score.pressToZero)">
          <div class="flex items-center gap-1">
            <Icon icon="icon-park-outline:clear" class="font-size-5" style="color: #fff;" />
            <span class="font-size-3">{{
              longPress ? '长按清零' : '清零' }}</span>
          </div>
        </van-button>
        <van-button :color="primaryColor" plain
          v-longpress="press(toggleClock)">
          <div class="flex items-center gap-1" v-if="!clockVisible">
            <Icon icon="mdi:clock" class="font-size-5" />
            <span class="font-size-3">{{
              longPress ? '长按计时' : '计时' }}</span>
          </div>
          <span class="font-700 font-size-5" v-else>{{ clockText }}</span>
        </van-button>
        <van-button
          v-longpress="press(toRecord)"
          :color="primaryColor">
          <div class="flex items-center gap-1">
            <Icon icon="jam:write" class="font-size-5" />
            <span class="font-size-3">{{ longPress ? '长按记录' : '记录' }}</span>
          </div>
        </van-button>
      </div>
      <div class="grid gap-3 grid-cols-2">
        <van-button
          v-longpress="press(toSetting)"
          plain :color="primaryColor">
          <div class="flex items-center gap-1">
            <Icon class="font-size-5" icon="uil:setting" />
            <span>{{ longPress ? '长按设置' : '设置' }}</span>
          </div>
        </van-button>
        <van-button
          v-longpress="press(toResult)"
          :color="primaryColor">
          <div class="flex items-center gap-1">
            <Icon class="font-size-5" icon="carbon:result" />
            <span>{{ longPress ? '长按查看结果' : '查看结果' }}</span>
          </div>
        </van-button>
      </div>
    </div>
    <van-button :style="{ order: btnOrder.orderBottom }" @click="countPoint('deduct')" class="flex-1" :color="primaryColor">
      <span class="font-700 font-size-20">- 1</span>
      <div class="font-size-6 mt-5">扣分：{{ score.pointmin }}</div>
    </van-button>
  </div>
</template>
