// 首页逻辑
const app = getApp()

function getGreetingByHour() {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了'
  if (hour < 11) return '早上好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
}

Page({
  data: {
    location: { city: '南京', district: '建邺区' },
    locationPermissionDenied: false,
    unreadCount: 0,
    searchKeyword: '',
    greetingText: '',
    displayName: '欢迎回来',
    userAvatar: '/images/default_avatar.png',
    hero: {
      totalOrders: 12,
      pendingCount: 3,
      completedCount: 9,
      fulfillmentRate: 96,
      serviceHours: 28,
      memberTips: '安心会员可享免排队派单与专属客服'
    },
    overviewList: [
      { id: 'pending', label: '待上门', value: '3', delta: '较上周 +1', icon: '🗓️' },
      { id: 'running', label: '服务中', value: '1', delta: '当前进行中', icon: '🚪' },
      { id: 'satisfaction', label: '满意度', value: '98%', delta: '近30天评价', icon: '💙' }
    ],
    quickActions: [
      { id: 'book', icon: '✚', title: '立即预约', desc: '一键发布上门需求' },
      { id: 'schedule', icon: '🗓️', title: '服务日历', desc: '查看近期安排' },
      { id: 'member', icon: '👑', title: '安心会员', desc: '解锁更多权益' },
      { id: 'help', icon: '☁️', title: '帮助中心', desc: '问题快速处理' }
    ],
    serviceCategories: [
      { id: 3, name: '居家保洁', icon: '🧹', desc: '日常保洁与深度清洁', price: '¥30 起', theme: 'blue' },
      { id: 2, name: '上门做饭', icon: '🍳', desc: '午晚餐定制与忌口照顾', price: '¥15 / 菜', theme: 'mint' },
      { id: 1, name: '宠物照看', icon: '🐕', desc: '遛宠喂养与临时陪护', price: '¥35 起', theme: 'gold' },
      { id: 0, name: '收藏帮手', icon: '⭐', desc: '查看常用上门管家', price: '快捷查看', theme: 'purple' }
    ],
    upcomingServices: [
      {
        orderNo: 'NO202605090001',
        dateLabel: '今天 14:00',
        serviceName: '居家保洁',
        address: '建邺区 万达华府 3栋205',
        providerName: '李阿姨',
        statusText: '已派单',
        statusClass: 'blue'
      },
      {
        orderNo: 'NO202605100002',
        dateLabel: '明天 18:30',
        serviceName: '上门做饭',
        address: '鼓楼区 宁海路 5栋302',
        providerName: '王师傅',
        statusText: '待确认',
        statusClass: 'gold'
      }
    ],
    providers: [
      { id: 1, nickname: '李阿姨', avatar: '/images/avatar1.png', rating: 4.9, distance: '1.2km', serviceTags: ['居家保洁', '收纳整理'] },
      { id: 2, nickname: '王师傅', avatar: '/images/avatar2.png', rating: 4.8, distance: '0.9km', serviceTags: ['上门做饭', '营养搭配'] },
      { id: 3, nickname: '陈管家', avatar: '/images/avatar3.png', rating: 4.9, distance: '2.3km', serviceTags: ['宠物照看', '临时陪护'] }
    ],
    assuranceList: [
      { id: 1, title: '实名认证上岗', desc: '上门帮手通过身份与技能核验' },
      { id: 2, title: '服务进度可追踪', desc: '订单状态、到达时间实时更新' },
      { id: 3, title: '异常工单快速处理', desc: '客服协同退款、补派与售后跟进' }
    ]
  },

  onLoad() {
    this.setData({ greetingText: getGreetingByHour() })
    this.initLocation()
    this.loadDashboard()
  },

  onShow() {
    this.loadUserInfo()
    this.loadUnreadCount()
  },

  onPullDownRefresh() {
    Promise.all([
      this.loadDashboard(),
      this.loadUnreadCount(),
      this.loadUserInfo()
    ]).finally(() => {
      wx.stopPullDownRefresh()
    })
  },

  initLocation() {
    wx.getLocation({
      type: 'gcj02',
      success: (res) => {
        const loc = {
          city: '南京',
          district: '建邺区',
          lat: res.latitude,
          lng: res.longitude
        }
        this.setData({ location: loc, locationPermissionDenied: false })
        wx.setStorageSync('lastLocation', loc)
        app.globalData.lastLocation = loc
      },
      fail: () => {
        const cached = wx.getStorageSync('lastLocation')
        if (cached) {
          this.setData({ location: cached, locationPermissionDenied: false })
        } else {
          this.setData({ locationPermissionDenied: true, location: { city: '南京', district: '' } })
        }
      }
    })
  },

  loadDashboard() {
    return Promise.resolve()
  },

  loadUserInfo() {
    const userInfo = wx.getStorageSync('userInfo') || app.globalData.userInfo || {}
    this.setData({
      displayName: userInfo.nickname || '欢迎回来',
      userAvatar: userInfo.avatar || '/images/default_avatar.png',
      greetingText: getGreetingByHour()
    })
    return Promise.resolve()
  },

  loadUnreadCount() {
    this.setData({ unreadCount: 2 })
    return Promise.resolve()
  },

  onCityTap() {
    wx.showActionSheet({
      itemList: ['重新定位', '切换到默认服务区'],
      success: (res) => {
        if (res.tapIndex === 0) {
          this.initLocation()
        } else {
          this.setData({ location: { city: '南京', district: '鼓楼区' }, locationPermissionDenied: false })
        }
      }
    })
  },

  onMessageTap() {
    wx.navigateTo({ url: '/pages/message/index/index' })
  },

  onAvatarTap() {
    wx.navigateTo({ url: '/pages/user/profile/profile' })
  },

  onSearchInput(e) {
    this.setData({ searchKeyword: e.detail.value })
  },

  onSearchTap() {
    const keyword = this.data.searchKeyword || '居家保洁'
    wx.navigateTo({ url: `/pages/search/index/index?keyword=${encodeURIComponent(keyword)}` })
  },

  onQuickActionTap(e) {
    const action = e.currentTarget.dataset.action
    if (action === 'book') {
      wx.navigateTo({ url: '/pages/order/create/create' })
      return
    }
    if (action === 'schedule') {
      wx.switchTab({ url: '/pages/schedule/index/index' })
      return
    }
    if (action === 'member') {
      wx.navigateTo({ url: '/pages/member/index/index' })
      return
    }
    wx.navigateTo({ url: '/pages/help/index/index' })
  },

  onCategoryTap(e) {
    const type = parseInt(e.currentTarget.dataset.type, 10)
    if (!type) {
      wx.navigateTo({ url: '/pages/favorites/index/index' })
      return
    }
    wx.navigateTo({ url: `/pages/order/create/create?serviceType=${type}` })
  },

  onViewOrders() {
    wx.switchTab({ url: '/pages/order/list/list' })
  },

  onUpcomingTap(e) {
    const orderNo = e.currentTarget.dataset.orderno
    wx.navigateTo({ url: `/pages/order/detail/detail?orderNo=${orderNo}` })
  },

  onProviderTap(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/user/provider/provider?id=${id}` })
  },

  onMoreProviders() {
    wx.navigateTo({ url: '/pages/search/index/index?keyword=%E5%B8%AE%E6%89%8B' })
  },

  onMemberTap() {
    wx.navigateTo({ url: '/pages/member/index/index' })
  }
})