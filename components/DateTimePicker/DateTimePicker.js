// 日期时间选择器组件

function generateDateOptions(minDate) {
  const options = []
  const start = minDate ? new Date(minDate) : new Date()
  for (let i = 0; i < 14; i++) {
    const d = new Date(start.getTime() + i * 24 * 3600 * 1000)
    const month = d.getMonth() + 1
    const day = d.getDate()
    const label = i === 0 ? `今天 (${month}月${day}日)` : i === 1 ? `明天 (${month}月${day}日)` : `${month}月${day}日`
    const value = `${d.getFullYear()}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`
    options.push({ label, value })
  }
  return options
}

function generateTimeOptions() {
  const times = []
  for (let h = 8; h <= 21; h++) {
    times.push(`${String(h).padStart(2,'0')}:00`)
    times.push(`${String(h).padStart(2,'0')}:30`)
  }
  return times
}

Component({
  properties: {
    date: {
      type: String,
      value: ''
    },
    time: {
      type: String,
      value: ''
    },
    minDate: {
      type: String,
      value: ''
    }
  },

  data: {
    dateVisible: false,
    timeVisible: false,
    dateLabel: '',
    dateOptions: [],
    timeOptions: generateTimeOptions()
  },

  observers: {
    'date': function(date) {
      const options = this.data.dateOptions
      const match = options.find(o => o.value === date)
      if (match) {
        this.setData({ dateLabel: match.label })
      }
    },
    'minDate': function(minDate) {
      this.setData({ dateOptions: generateDateOptions(minDate) })
    }
  },

  lifetimes: {
    attached() {
      this.setData({ dateOptions: generateDateOptions(this.data.minDate) })
    }
  },

  methods: {
    onShowDate() {
      this.setData({ dateVisible: true })
    },

    onCloseDate() {
      this.setData({ dateVisible: false })
    },

    onDateSelect(e) {
      const { value, label } = e.currentTarget.dataset
      this.setData({ dateVisible: false, dateLabel: label })
      this.triggerEvent('change', { date: value, time: this.data.time })
    },

    onShowTime() {
      this.setData({ timeVisible: true })
    },

    onCloseTime() {
      this.setData({ timeVisible: false })
    },

    onTimeSelect(e) {
      const value = e.currentTarget.dataset.value
      this.setData({ timeVisible: false })
      this.triggerEvent('change', { date: this.data.date, time: value })
    }
  }
})