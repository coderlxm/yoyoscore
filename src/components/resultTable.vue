<script setup>
defineProps({
  rows: { type: Array, required: true },
  scoreMode: { type: String, required: true },
  isEditMode: Boolean,
  primaryColor: { type: String, required: true },
})
const emit = defineEmits(['del', 'viewTips'])
</script>
<template>
  <table class="w-full" :style="{ color: primaryColor }">
    <thead>
      <tr class="w-full flex justify-between">
        <th class="w-24vw">选手姓名</th>
        <th class="w-24vw">得分</th>
        <th class="w-8vw">排名</th>
        <th class="w-8vw" v-if="!isEditMode">备注</th>
        <th class="w-8vw" v-if="isEditMode"></th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="row in rows" :key="row.rank" class="w-full flex items-center justify-between">
        <td class="w-24vw text-center">
          <div class="flex items-center justify-center gap-1">
            <van-tag v-if="row.repeatName" plain :color="primaryColor">重名</van-tag>
            <span>{{ row.record.name || '--' }}</span>
          </div>
        </td>
        <td class="w-24vw text-center">
          <span>{{ row.scores[scoreMode] }}</span>
        </td>
        <td class="w-8vw text-center">{{ row.rank }}</td>
        <td class="w-8vw text-center" v-if="!isEditMode">
          <van-button size="mini" @click="emit('viewTips', row.record)" v-if="row.record.tips"
            :color="primaryColor">查看</van-button>
          <span v-else>--</span>
        </td>
        <td class="w-8vw text-center" v-if="isEditMode">
          <van-button @click="emit('del', row.record)" :color="primaryColor" size="mini">删除</van-button>
        </td>
      </tr>
    </tbody>
  </table>
</template>
