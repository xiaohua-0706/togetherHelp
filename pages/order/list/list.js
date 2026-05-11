// 订单列表页逻辑
const app = getApp()
const util = require('../../../utils/util')

const SERVICE_TYPE = (util && util.SERVICE_TYPE) || {
  1: { icon: '🐕', text: '宠物照看' },
  2: { icon: '🍳', text: '上门做饭' },
  3: { icon: '🧹', text: '居家保洁' }
}

const STATUS_MAP = {
  1: {
    text: '待支付',
    theme: 'gold',
    progress: 18,
    hint: '请在保留时效内完成支付，系统将锁定服务档期',
    buttons: [{ label: '去支付', action: 'pay', type: 'primary' }, { label: '取消订单', action: 'cancel', type: 'ghost' }]
  },
  2: {
    text: '待确认上门',
    theme: 'gold',
    progress: 34,
    hint: '平台正在为你匹配合适的上门帮手',
    buttons: [{ label: '取消订单', action: 'cancel', type: 'ghost' }]
  },
  3: {
    text: '待服务',
    theme: 'blue',
    progress: 58,
    hint: '帮手将按预约时间上门，请保持电话畅通',
    buttons: [{ label: '联系帮手', action: 'contact', type: 'primary' }, { label: '取消订单', action: 'cancel', type: 'ghost' }]
  },
  4: {
    text: '服务中',
    theme: 'blue',
    progress: 82,
    hint: '服务正在进行中，如需补充说明可直接联系帮手',
    buttons: [{ label: '联系帮手', action: 'contact', type: 'primary' }]
  },
  5: {
    text: '待确认完成',
    theme: 'green',
    progress: 92,
    hint: '服务已结束，请确认结果并完成订单',
    buttons: [{ label: '确认完成', action: 'confirm', type: 'primary' }]
  },
  6: {
    text: '待评价',
    theme: 'green',
    progress: 100,
    hint: '欢迎留下本次服务体验，帮助我们继续优化派单',
    buttons: [{ label: '再次预约', action: 'repeat', type: 'ghost' }, { label: '去评价', action: 'review', type: 'primary' }]
  },
  7: {
    text: '已完成',
    theme: 'green',
    progress: 100,
    hint: '本次服务已顺利完成，支持再次预约相同服务',
    buttons: [{ label: '再次预约', action: 'repeat', type: 'ghost' }]
  },
  8: {
    text: '已取消',
    theme: 'gray',
    progress: 0,
    hint: '订单已取消，若有疑问可联系客服协助处理',
    buttons: [{ label: '再次预约', action: 'repeat', type: 'ghost' }]
  },
  9: {
    text: '已退款',
    theme: 'gray',
    progress: 0,
    hint: '退款处理中，预计 1-3 个工作日原路返回',
    buttons: [{ label: '再次预约', action: 'repeat', type: 'ghost' }]
  }
}

const PAGE_SIZE = 10

const MOCK_ORDERS = {
  active: [
    { orderNo: 'NO202605090001', serviceType: 3, scheduledDate: '2026-05-09', scheduledHour: '14:00', address: '建邺区 万达华府 3栋205', providerName: '李阿姨', providerPhone: '138****1234', totalFee: 65, status: 3 },
    { orderNo: 'NO202605090003', serviceType: 2, scheduledDate: '2026-05-09', scheduledHour: '18:00', address: '鼓楼区 宁海路 5栋302', providerName: '王师傅', providerPhone: '139****5678', totalFee: 45, status: 4 },
    { orderNo: 'NO202605100004', serviceType: 1, scheduledDate: '2026-05-10', scheduledHour: '09:30', address: '建邺区 兴隆大街 8栋702', providerName: '陈管家', providerPhone: '137****9012', totalFee: 35, status: 5 },
    { orderNo: 'NO202605090005', serviceType: 1, scheduledDate: '2026-05-09', scheduledHour: '10:00', address: '鼓楼区 宁海路 6栋1201', providerName: '', providerPhone: '', totalFee: 35, status: 1, expireAt: Date.now() + 15 * 60 * 1000 }
  ],
  completed: [
    { orderNo: 'NO202605080002', serviceType: 2, scheduledDate: '2026-05-08', scheduledHour: '18:00', address: '鼓楼区 宁海路 5栋302', providerName: '王师傅', providerPhone: '139****5678', totalFee: 45, status: 7 },
    { orderNo: 'NO202605060001', serviceType: 3, scheduledDate: '2026-05-06', scheduledHour: '10:00', address: '建邺区 万达华府 3栋205', providerName: '刘阿姨', providerPhone: '138****6666', totalFee: 60, status: 6 }
  ],
  cancelled: [
    { orderNo: 'NO202605070001', serviceType: 1, scheduledDate: '2026-05-07', scheduledHour: '15:00', address: '建邺区 万达华府 1栋101', providerName: '', providerPhone: '', totalFee: 0, status: 8, cancelReason: '用户主动取消' }
  ]
}

function formatScheduleLabel(dateStr) {
  const today = new Date()
  const target = new Date(dateStr)
  const todayZero = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
  const targetZero = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime()
  const diffDays = Math.round((targetZero - todayZero) / (24 * 3600 * 1000))
  if (diffDays === 0) return '今天'
  if (diffDays === 1) return '明天'
  if (diffDays === -1) return '昨天'
  return `${target.getMonth() + 1}月${target.getDate()}日`
}

Page({
  data: {
    currentTab: 'active',
    tabList: [
      { id: 'active', label: '进行中' },
      { id: 'completed', label: '已完成' },
      { id: 'cancelled', label: '已取消' }
    ],
    summaryCards: [],
    orders: [],
    refreshing: false,
    loadingMore: false,
    noMore: false,
    page: 1,
    countdownTexts: {}
  },
  _countdownTimer: null,

  onLoad() {
    this.buildSummary()
    this.loadOrders(true)
  },

  onShow() {
    const nextTab = app.globalData.orderTab
    if (nextTab && nextTab !== this.data.currentTab) {
      this.setData({ currentTab: nextTab, page: 1, orders: [], noMore: false })
      app.globalData.orderTab = ''
    }
    this.buildSummary()
    this.loadOrders(true)
    this.startCountdowns()
  },

  onHide() {
    this.stopCountdowns()
  },

  onUnload() {
    this.stopCountdowns()
  },

  buildSummary() {
    this.setData({
      summaryCards: [
        { id: 'active', label: '进行中', value: String(MOCK_ORDERS.active.length), desc: '待上门与服务中' },
        { id: 'completed', label: '已完成', value: String(MOCK_ORDERS.completed.length), desc: '最近30天已完结' },
        { id: 'cancelled', label: '已取消', value: String(MOCK_ORDERS.cancelled.length), desc: '支持再次预约' }
      ]
    })
  },

  onTabChange(e) {
    const tab = e.currentTarget.dataset.tab
    if (tab === this.data.currentTab) return
    this.setData({ currentTab: tab, orders: [], page: 1, noMore: false })
    this.loadOrders(true)
  },

  onRefresh() {
    this.setData({ refreshing: true, page: 1 })
    this.loadOrders(true)
  },

  onReachBottom() {
    if (this.data.noMore || this.data.loadingMore) return
    this.setData({ loadingMore: true })
    this.loadOrders(false)
  },

  decorateOrder(order) {
    const svc = SERVICE_TYPE[order.serviceType] || { icon: '📋', text: '服务' }
    const status = STATUS_MAP[order.status] || STATUS_MAP[2]
    return {
      ...order,
      serviceTypeIcon: svc.icon,
      serviceTypeText: svc.text,
      shortOrderNo: order.orderNo.slice(-8),
      scheduledLabel: `${formatScheduleLabel(order.scheduledDate)} ${order.scheduledHour}`,
      statusText: status.text,
      statusTheme: status.theme,
      statusHint: status.hint,
      progressPercent: status.progress,
      buttons: status.buttons,
      showPayCountdown: order.status === 1 && order.expireAt
    }
  },

  loadOrders(isRefresh) {
    const tab = this.data.currentTab
    const page = isRefresh ? 1 : this.data.page
    const rawOrders = MOCK_ORDERS[tab] || []
    const start = (page - 1) * PAGE_SIZE
    const pageOrders = rawOrders.slice(start, start + PAGE_SIZE).map(item => this.decorateOrder(item))
    const nextOrders = isRefresh ? pageOrders : this.data.orders.concat(pageOrders)

    this.setData({
      orders: nextOrders,
      refreshing: false,
      loadingMore: false,
      page: page + 1,
      noMore: start + PAGE_SIZE >= rawOrders.length
    })
    this.updateCountdownTexts(nextOrders)
  },

  startCountdowns() {
    this.stopCountdowns()
    this._countdownTimer = setInterval(() => {
      this.updateCountdownTexts(this.data.orders)
    }, 1000)
  },

  stopCountdowns() {
    if (this._countdownTimer) {
      clearInterval(this._countdownTimer)
      this._countdownTimer = null
    }
  },

  updateCountdownTexts(orders) {
    const now = Date.now()
    const countdownTexts = {}
    orders.forEach((order) => {
      if (order.showPayCountdown && order.expireAt) {
        const remain = Math.max(0, Math.floor((order.expireAt - now) / 1000))
        const minutes = Math.floor(remain / 60)
        const seconds = remain % 60
        countdownTexts[order.orderNo] = `${minutes}:${String(seconds).padStart(2, '0')}`
      }
    })
    this.setData({ countdownTexts })
  },

  onOrderTap(e) {
    const orderNo = e.currentTarget.dataset.orderno
    wx.navigateTo({ url: `/pages/order/detail/detail?orderNo=${orderNo}` })
  },

  onOrderAction(e) {
    const action = e.currentTarget.dataset.action
    const orderNo = e.currentTarget.dataset.orderno
    if (action === 'pay') {
      this.payOrder(orderNo)
      return
    }
    if (action === 'contact') {
      this.contactProvider(orderNo)
      return
    }
    if (action === 'cancel') {
      this.cancelOrder(orderNo)
      return
    }
    if (action === 'confirm') {
      this.confirmOrder(orderNo)
      return
    }
    if (action === 'repeat') {
      this.repeatOrder(orderNo)
      return
    }
    wx.showToast({ title: '评价功能开发中', icon: 'none' })
  },

  payOrder(orderNo) {
    wx.showModal({
      title: '确认支付',
      content: `即将为订单 ${orderNo.slice(-8)} 调起微信支付`,
      success: (res) => {
        if (res.confirm) {
          wx.showToast({ title: '支付成功', icon: 'success' })
          this.loadOrders(true)
        }
      }
    })
  },

  contactProvider(orderNo) {
    const order = this.data.orders.find(item => item.orderNo === orderNo)
    if (!order || !order.providerPhone) {
      wx.showToast({ title: '当前订单尚未分配帮手', icon: 'none' })
      return
    }
    wx.showModal({
      title: '联系帮手',
      content: `将拨打虚拟号联系 ${order.providerName}\n${order.providerPhone}`,
      confirmText: '拨打',
      success: (res) => {
        if (res.confirm) {
          wx.makePhoneCall({ phoneNumber: order.providerPhone.replace(/\*/g, '0') })
        }
      }
    })
  },

  cancelOrder(orderNo) {
    wx.showModal({
      title: '取消订单',
      content: '提前 1 小时以上取消全额退款，1 小时内取消将收取 20% 服务占位费。',
      confirmText: '确认取消',
      confirmColor: '#ff6b76',
      success: (res) => {
        if (res.confirm) {
          wx.showToast({ title: '订单已取消', icon: 'success' })
          this.loadOrders(true)
        }
      }
    })
  },

  confirmOrder() {
    wx.showModal({
      title: '确认完成',
      content: '确认本次上门服务已完成？',
      success: (res) => {
        if (res.confirm) {
          wx.showToast({ title: '订单已完成', icon: 'success' })
          this.setData({ currentTab: 'completed', page: 1, orders: [] })
          this.loadOrders(true)
        }
      }
    })
  },

  repeatOrder(orderNo) {
    wx.navigateTo({ url: `/pages/order/create/create?repeatOrder=${orderNo}` })
  },

  goCreateOrder() {
    wx.navigateTo({ url: '/pages/order/create/create' })
  }
})