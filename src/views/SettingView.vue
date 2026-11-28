<script setup>
import { reactive } from 'vue'
import { useBrowserSession } from '@/platform/browserSession.js'
import { useRouter } from "vue-router";
import { useSettingStore } from "@/stores/setting";
import { Icon } from '@iconify/vue';
const router = useRouter()
const store = useSettingStore()
const browser = useBrowserSession()
const back = () => {
  router.push({ name: 'home' })
}
const draft = reactive({ ...store.settingForm })
const onSubmit = (values) => {
  store.$patch({ settingForm: values })
  router.push({ name: 'home' })
}
</script>
<template>
  <van-form class="mt-13 max-h-73dvh overflow-y-auto position-relative" colon label-width="35vw"
    @submit="onSubmit">
    <div class="item-border mb-8 scroll-bar">
      <div class="ml-4 mb-2">除+、-按钮外的按钮触发方式</div>
      <van-field name="trigger" label="按钮触发方式">
        <template #input>
          <van-radio-group v-model="draft.trigger" direction="horizontal">
            <van-radio :checked-color="store.primaryColor" :name="1">长按</van-radio>
            <van-radio :checked-color="store.primaryColor" :name="0">短按</van-radio>
          </van-radio-group>
        </template>
      </van-field>
    </div>
    <div class="item-border mb-8">
      <div class="ml-4 mb-2">+、-按钮的音效开关</div>
      <van-field name="audio" label="音效开关">
        <template #input>
          <van-radio-group v-model="draft.audio" direction="horizontal">
            <van-radio :checked-color="store.primaryColor" name="1">开启</van-radio>
            <van-radio :checked-color="store.primaryColor" name="2">关闭</van-radio>
          </van-radio-group>
        </template>
      </van-field>
    </div>
    <div class="item-border mb-8">
      <div class="ml-4 mb-2">是否开启震动</div>
      <van-field name="vibrate" label="震动开关">
        <template #input>
          <van-radio-group v-model="draft.vibrate" direction="horizontal">
            <van-radio :checked-color="store.primaryColor" name="1">开启</van-radio>
            <van-radio :checked-color="store.primaryColor" name="2">关闭</van-radio>
          </van-radio-group>
        </template>
      </van-field>
      <van-field v-if="draft.vibrate === '1'" name="vibMethod" label="震动方式">
        <template #input>
          <van-radio-group v-model="draft.vibMethod" direction="horizontal">
            <van-radio :checked-color="store.primaryColor" name="1">长震动</van-radio>
            <van-radio :checked-color="store.primaryColor" name="2">短震动</van-radio>
          </van-radio-group>
        </template>
      </van-field>
    </div>
    <div class="item-border mb-8">
      <div class="ml-4 mb-2">成绩排序方式</div>
      <van-field name="sort" label="按照成绩">
        <template #input>
          <van-radio-group direction="horizontal" v-model="draft.sort">
            <van-radio :checked-color="store.primaryColor" name="0">升序</van-radio>
            <van-radio :checked-color="store.primaryColor" name="1">降序</van-radio>
          </van-radio-group>
        </template>
      </van-field>
    </div>
    <div class="item-border mb-8">
      <div class="ml-4 mb-2">是否开启键盘触发(仅支持非移动端设备)</div>
      <van-field name="keyboard" label="使用键盘的 +、- 控制">
        <template #input>
          <van-switch :disabled="browser.isMobile" v-model="draft.keyboard" :active-color="store.primaryColor"
            inactive-color="#dcdee0" />
        </template>
      </van-field>
    </div>
    <div class="mt-5 grid gap-5 grid-template-box position-fixed">
      <van-button :color="store.primaryColor" round block type="primary" native-type="submit">
        <div class="flex items-center gap-1">
          <Icon class="font-size-5" icon="material-symbols:save" />
          保存设置
        </div>
      </van-button>
      <van-button :color="store.primaryColor" @click="back" round block plain type="primary">
        <div class="flex items-center gap-1">
          <Icon class="font-size-5" icon="mingcute:back-fill" />
          返回
        </div>
      </van-button>
    </div>
  </van-form>
</template>

<style scoped>
.item-border {
  border-bottom: 1px solid #ebedf0;
}

.grid-template-box {
  width: 80%;
  grid-template-columns: 1fr 1fr;
  left: 10%;
  bottom: 4vh;
}
</style>
