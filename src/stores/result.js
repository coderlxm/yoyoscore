import { defineStore } from 'pinia'

export const useResultStore = defineStore('result', {
  state: () => ({
    activeNames: [],
  }),
  actions: {
    retainGames(gameNames) {
      const available = new Set(gameNames)
      const open = [...new Set(this.activeNames)].filter(name => available.has(name))
      if (open.length !== this.activeNames.length) this.activeNames = open
    },
  },
  persist: true,
})
