import { defineStore } from 'pinia'

export const useRecordStore = defineStore('record', {
  state: () => ({
    activeNames: ['score', 'name', 'game'],
    recordedGames: [],
    game: '',
    name: '',
    tips: '',
  }),
  getters: {
    gamesList: (state) => [...new Set(state.recordedGames.map(record => record.game))].filter(game => game !== ''),
  },
  actions: {
    saveScore({ pointadd, pointmin, computedScore }) {
      const record = {
        pointadd,
        pointmin,
        sumScore: computedScore,
        name: this.name.trim(),
        game: this.game.trim(),
        tips: this.tips.trim(),
      }
      this.name = ''
      this.game = ''
      this.tips = ''
      // Historically a zero-only draft, including numeric zero text, is discarded.
      if (Object.values(record).every(value => Number(value) === 0)) return
      this.recordedGames.push(record)
      return record
    },
    removeRecord(record) {
      const index = this.recordedGames.indexOf(record)
      if (index !== -1) this.recordedGames.splice(index, 1)
    },
    removeGame(game) {
      this.recordedGames = this.recordedGames.filter(record => record.game !== game)
    },
    clearRecords() {
      this.recordedGames = []
    },
  },
  persist: true,
})
