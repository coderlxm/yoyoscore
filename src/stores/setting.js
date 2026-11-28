import { defineStore } from 'pinia'
import { PRIMARY_COLOR } from '../theme.js'
import { persistFields } from './persistFields.js'

const layouts = [
  { orderTop: 1, orderMedium: 3, orderBottom: 2 },
  { orderTop: 1, orderMedium: 2, orderBottom: 3 },
  { orderTop: 2, orderMedium: 1, orderBottom: 3 }
]

export const useSettingStore = defineStore('setting', {
  state: () => ({
    settingForm: {
      audio: '1',
      trigger: 1,
      vibrate: '1',
      vibMethod: '2',
      sort: '1',
      keyboard: true
    },
    primaryColor: PRIMARY_COLOR,
    darkTheme: 'light',
    btnOrder: { ...layouts[0] }
  }),
  actions: {
    changeBtnOrder() {
      const index = layouts.findIndex(layout =>
        Object.keys(layout).every(key => layout[key] === Number(this.btnOrder[key])))
      this.btnOrder = { ...layouts[(index + 1) % layouts.length] }
    }
  },
  persist: persistFields('settingForm', 'primaryColor', 'darkTheme', 'btnOrder')
})
