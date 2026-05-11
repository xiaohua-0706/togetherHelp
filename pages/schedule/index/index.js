function formatDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatMonthLabel(date) {
  return `${date.getFullYear()}年${date.getMonth() + 1}月`
}

function buildPlanMap() {
  const today = new Date()
  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const formatByOffset = (offset) => {
    const target = new Date(base.getTime() + offset * 24 * 3600 * 1000)
    return formatDateKey(target)
  }

  return {
    [formatByOffset(0)]: [
      {
        id: 'plan-1',
        time: '14:00',
        endTime: '16:00',
        title: '居家保洁',
        address: '建邺区 万达华府 3栋205',
        provider: '李阿姨',
        statusText: '已派单',
        statusClass: 'blue'
      }
    ],
    [formatByOffset(1)]: [
      {
        id: 'plan-2',
        time: '18:30',
        endTime: '20:00',
        title: '上门做饭',
        address: '鼓楼区 宁海路 5栋302',
        provider: '王师傅',
        statusText: '待确认',
        statusClass: 'gold'
      }
    ],
    [formatByOffset(3)]: [
      {
        id: 'plan-3',
        time: '10:00',
        endTime: '11:00',
        title: '宠物照看',
        address: '建邺区 万科西地 8栋1201',
        provider: '陈管家',
        statusText: '已确认',
        statusClass: 'green'
      },
      {
        id: 'plan-4',
        time: '19:00',
        endTime: '20:00',
        title: '上门做饭',
        address: '秦淮区 瑞金路 6栋901',
        provider: '王师傅',
        statusText: '待上门',
        statusClass: 'blue'
      }
    ],
    [formatByOffset(6)]: [
      {
        id: 'plan-5',
        time: '09:30',
        endTime: '12:00',
        title: '居家保洁',
        address: '鼓楼区 世纪花园 2栋502',
        provider: '李阿姨',
        statusText: '待确认',
        statusClass: 'gold'
      }
    ]
  }
}

Page({
  data: {
    currentMonth: '',
    selectedDate: '',
    weekList: ['一', '二', '三', '四', '五', '六', '日'],
    calendarDays: [],
    planMap: buildPlanMap(),
    selectedPlans: [],
    summary: {
      monthTotal: 8,
      pendingCount: 3,
      confirmedCount: 4
    }
  },

  onLoad() {
    const today = new Date()
    const selectedDate = formatDateKey(today)
    this.setData({
      currentMonth: formatMonthLabel(today),
      selectedDate
    })
    this.renderCalendar(today)
    this.updateSelectedPlans(selectedDate)
  },

  renderCalendar(date) {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const firstWeekday = (firstDay.getDay() + 6) % 7
    const days = []

    for (let i = 0; i < firstWeekday; i++) {
      days.push({ id: `blank-${i}`, empty: true })
    }

    for (let day = 1; day <= lastDay.getDate(); day++) {
      const current = new Date(year, month, day)
      const key = formatDateKey(current)
      const plans = this.data.planMap[key] || []
      days.push({
        id: key,
        empty: false,
        day,
        dateKey: key,
        isSelected: key === this.data.selectedDate,
        hasPlan: plans.length > 0,
        planCount: plans.length
      })
    }

    this.setData({
      currentMonth: formatMonthLabel(date),
      currentDateCursor: formatDateKey(new Date(year, month, 1)),
      calendarDays: days
    })
  },

  updateSelectedPlans(dateKey) {
    this.setData({
      selectedDate: dateKey,
      selectedPlans: this.data.planMap[dateKey] || []
    })
    const cursor = new Date(dateKey)
    this.renderCalendar(cursor)
  },

  onPrevMonth() {
    const [year, month] = this.data.currentDateCursor.split('-').map(Number)
    const target = new Date(year, month - 2, 1)
    this.renderCalendar(target)
  },

  onNextMonth() {
    const [year, month] = this.data.currentDateCursor.split('-').map(Number)
    const target = new Date(year, month, 1)
    this.renderCalendar(target)
  },

  onSelectDate(e) {
    const dateKey = e.currentTarget.dataset.date
    if (!dateKey) return
    this.updateSelectedPlans(dateKey)
  },

  onCreateOrder() {
    wx.navigateTo({ url: '/pages/order/create/create' })
  },

  onPlanTap(e) {
    const planId = e.currentTarget.dataset.id
    const plan = this.data.selectedPlans.find(item => item.id === planId)
    if (!plan) return
    wx.showToast({ title: `${plan.title} 已选中`, icon: 'none' })
  }
})