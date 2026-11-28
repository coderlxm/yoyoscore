import { defineStore } from 'pinia'
import { persistFields } from './persistFields.js'

export const useScoreStore = defineStore('score', {
  state: () => ({
    pointadd: 0,
    pointmin: 0
  }),
  getters: {
    computedScore: (state) => state.pointadd - state.pointmin
  },
  actions: {
    countPoint(direction) {
      if (direction === 'add') this.pointadd += 1
      if (direction === 'deduct') this.pointmin += 1
    },
    pressToZero() {
      this.pointadd = 0
      this.pointmin = 0
    }
  },
  persist: persistFields('pointadd', 'pointmin')
})
