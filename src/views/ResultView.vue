<script setup>
import { computed, ref, watch, watchEffect } from 'vue'
import { useRouter } from 'vue-router'
import { showConfirmDialog, showFailToast } from 'vant'
import { Icon } from '@iconify/vue'
import ResultTable from '@/components/resultTable.vue'
import { rankGames } from '@/domain/results.js'
import { useBrowserSession } from '@/platform/browserSession.js'
import { useRecordStore } from '@/stores/record'
import { useResultStore } from '@/stores/result'
import { useSettingStore } from '@/stores/setting'

const router = useRouter()
const browser = useBrowserSession()
const recordStore = useRecordStore()
const settingStore = useSettingStore()
const resultStore = useResultStore()
const groups = computed(() => rankGames(recordStore.recordedGames, settingStore.settingForm.sort))
const gameNames = computed(() => groups.value.map(({ game }) => game))
const isEditMode = ref(false)
const scoreMode = ref('percentage')
const selectedRecord = ref(null)
const showBottom = ref(false)

function viewTips(record) {
  selectedRecord.value = record
  showBottom.value = true
}

async function confirmDeletion(options) {
  try {
    await showConfirmDialog({
      theme: 'round-button',
      className: 'result-delete-dialog',
      confirmButtonColor: settingStore.primaryColor,
      cancelButtonColor: settingStore.darkTheme === 'dark' ? '#111' : '#fff',
      ...options,
    })
    return true
  } catch {
    return false
  }
}

async function delGame(game) {
  if (await confirmDeletion({ title: `确认要删除比赛${game}吗？` })) {
    recordStore.removeGame(game)
  }
}

async function delAllGames() {
  if (await confirmDeletion({ title: '确认要删除全部比赛吗？', message: '（注：不可恢复，请谨慎操作！）' })) {
    recordStore.clearRecords()
  }
}

async function exportResults() {
  try {
    const { default: download } = await import('@/utils/exportToXlsx.js')
    await download(groups.value, settingStore.primaryColor)
  } catch (error) {
    showFailToast(`导出失败：${error.message}`)
  }
}

watch(gameNames, names => {
  resultStore.retainGames(names)
  if (!names.length) isEditMode.value = false
}, { immediate: true })

// When only some games are open, preserve the direction of the last expand/collapse action.
const collapseAllNext = ref(false)
watchEffect(() => {
  if (!resultStore.activeNames.length) collapseAllNext.value = false
  else if (resultStore.activeNames.length === groups.value.length) collapseAllNext.value = true
})
function toggleAllGames() {
  collapseAllNext.value = !collapseAllNext.value
  resultStore.activeNames = collapseAllNext.value ? [...gameNames.value] : []
}
</script>
<template>
  <div v-show="!browser.isFullScreen" class="grid grid-template gap-3 mb-3.5 w-full mt-7">
    <van-button :disabled="!groups.length" class="flex-1" @click="scoreMode = scoreMode === 'count' ? 'percentage' : 'count'"
      size="small" :color="settingStore.primaryColor">
      <div class="flex items-center gap-1">
        <Icon class="font-size-4.5" icon="teenyicons:toggle-solid" />切换分数显示模式
      </div>
    </van-button>
    <van-button plain :disabled="!groups.length" class="flex-1" @click="isEditMode = !isEditMode" size="small"
      :color="settingStore.primaryColor">
      <div class="flex items-center gap-1">
        <Icon icon="uil:edit" class="font-size-5" />
        {{
          isEditMode ? '退出编辑' : '编辑'
        }}
      </div>
    </van-button>
    <van-button plain :disabled="!groups.length" class="flex-1" @click="toggleAllGames" size="small"
      :color="settingStore.primaryColor">
      <div class="flex items-center gap-1">
        <Icon class="font-size-5" v-if="collapseAllNext" icon="hugeicons:unfold-less" />
        <Icon class="font-size-5" v-else icon="hugeicons:unfold-more" />{{ collapseAllNext ? '折叠' : '展开' }}全部比赛
      </div>
    </van-button>
    <van-button :disabled="!groups.length" class="flex-1" @click="delAllGames" size="small"
      :color="settingStore.primaryColor">
      <div class="flex items-center gap-1">
        <Icon class="font-size-5" icon="material-symbols:delete" />删除全部比赛
      </div>
    </van-button>
  </div>
  <div
    :class="{ 'flex': true, 'flex-col': true, 'justify-center': !groups.length, 'mt-6': browser.isFullScreen }"
    :style="{ 'height': browser.isFullScreen ? '89vh' : '66vh', 'overflow-y': 'auto' }">
    <van-collapse v-show="groups.length" v-model="resultStore.activeNames">
      <van-collapse-item v-for="group in groups" :key="group.game" :name="group.game">
        <template #title>
          <div class="flex justify-between items-center">
            <div :style="{ color: settingStore.primaryColor }"
              :class="['pr-2', 'flex', 'flex-1', 'justify-between', 'font-700', 'font-size-4']">
              <div>比赛名称</div>
              <div>{{ group.game }}</div>
            </div>
            <div class="mt--1" v-if="isEditMode"><van-button @click.stop="delGame(group.game)" size="mini"
                :color="settingStore.primaryColor">删除</van-button></div>
          </div>
        </template>
        <ResultTable :rows="group.rows" :score-mode="scoreMode" :is-edit-mode="isEditMode"
          :primary-color="settingStore.primaryColor" @view-tips="viewTips" @del="recordStore.removeRecord" />
      </van-collapse-item>
    </van-collapse>
    <van-empty v-show="!groups.length" description="暂无成绩，你可以开始记录">
    </van-empty>
  </div>
  <div v-show="!browser.isFullScreen" class="grid gap-4 mt-4">
    <van-button :disabled="!groups.length" @click="exportResults" round block :color="settingStore.primaryColor">
      <div class="flex items-center gap-1">
        <Icon class="font-size-5" icon="entypo:export" />
        导出比赛成绩为Excel表格
      </div>
    </van-button>
    <van-button :color="settingStore.primaryColor" @click="router.push({ name: 'home' })" round block plain>
      <div class="flex items-center gap-1">
        <Icon class="font-size-5" icon="mingcute:back-fill" />
        返回
      </div>
    </van-button>
  </div>
  <van-popup round v-model:show="showBottom" position="bottom" :style="{ height: '18%' }">
    <div class="p-6">
      <div :style="{ color: settingStore.primaryColor }" :class="['font-bold']">
        <div class="font-size-5 flex items-center gap-2">
          <Icon icon="material-symbols:info" />选手{{ selectedRecord?.name }}的备注信息
        </div>
        <p class="lh-3vh font-400">{{ selectedRecord?.tips }}</p>
      </div>
    </div>
  </van-popup>
</template>
<style>
.grid-template {
  grid-template: repeat(2, 1fr) / repeat(2, 1fr);
}

.result-delete-dialog .van-dialog__cancel {
  color: black !important;
}

.van-theme-dark .result-delete-dialog .van-dialog__cancel {
  color: #fff !important;
}

.result-delete-dialog.van-popup--center {
  width: 100%;
}
</style>
