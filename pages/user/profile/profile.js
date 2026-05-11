// 个人中心逻辑
const app = getApp()

Page({
  data: {
    isLogin: false,
    userInfo: { nickname: 'Alex', avatar: '/images/default_avatar.png', phone: '138****5678' },
    memberInfo: {
      level: '安心会员 Pro',
      status: '已开通',
      expireAt: '2026.06.30'
    },
    stats: {
      monthOrders: 12,
      favoriteProviders: 8,
      savedHours: 26
    },
    quickFunctions: [
      { id: 'orders', icon: '📋', title: '我的订单', desc: '查看全部服务记录' },
      { id: 'schedule', icon: '🗓️', title: '服务日历', desc: '按日查看上门安排' },
      { id: 'member', icon: '👑', title: '安心会员', desc: '权益续费与升级' },
      { id: 'favorites', icon: '⭐', title: '收藏帮手', desc: '常用帮手快速复用' }
    ],
    accountSettings: [
      { id: 'address', icon: '📍', label: '常用地址' },
      { id: 'settings', icon: '⚙️', label: '偏好设置' },
      { id: 'feedback', icon: '💬', label: '意见反馈' }
    ],
    supportList: [
      { id: 'help', icon: '📘', label: '使用帮助' },
      { id: 'message', icon: '🔔', label: '消息通知' },
      { id: 'provider', icon: '🤝', label: '成为帮手' }
    ]
  },

  onLoad(options) {
    if (options && options.needLogin) {
      wx.showToast({ title: '请先登录', icon: 'none' })
    }
  },

  onShow() {
    this.loadProfile()
  },

  loadProfile() {
    const userInfo = wx.getStorageSync('userInfo')
    const token = wx.getStorageSync('token')
    if (userInfo && token) {
      this.setData({ isLogin: true, userInfo })
      app.globalData.userInfo = userInfo
      app.globalData.token = token
      return
    }
    this.setData({
      isLogin: false,
      userInfo: { nickname: '家庭用户', avatar: '/images/default_avatar.png', phone: '登录后可同步地址与订单' }
    })
  },

  onLogin() {
    wx.getUserProfile({
      desc: '用于完善个人资料与同步订单信息',
      success: (res) => {
        const info = {
          nickname: res.userInfo.nickName,
          avatar: res.userInfo.avatarUrl,
          phone: '138****5678'
        }
        wx.setStorageSync('userInfo', info)
        wx.setStorageSync('token', 'mock_token_2026')
        app.globalData.userInfo = info
        app.globalData.token = 'mock_token_2026'
        this.setData({ isLogin: true, userInfo: info })
        wx.showToast({ title: '登录成功', icon: 'success' })
      },
      fail: () => {
        const info = { nickname: 'Alex', avatar: '/images/avatar1.png', phone: '138****5678' }
        wx.setStorageSync('userInfo', info)
        wx.setStorageSync('token', 'mock_token_2026')
        app.globalData.userInfo = info
        app.globalData.token = 'mock_token_2026'
        this.setData({ isLogin: true, userInfo: info })
        wx.showToast({ title: '登录成功', icon: 'success' })
      }
    })
  },

  goOrders(e) {
    const tab = e && e.currentTarget ? e.currentTarget.dataset.tab || 'active' : 'active'
    app.globalData.orderTab = tab
    wx.switchTab({ url: '/pages/order/list/list' })
  },

  onQuickFunctionTap(e) {
    const action = e.currentTarget.dataset.action
    if (action === 'orders') {
      this.goOrders()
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
    wx.navigateTo({ url: '/pages/favorites/index/index' })
  },

  onAccountTap(e) {
    const action = e.currentTarget.dataset.action
    if (action === 'address') {
      wx.navigateTo({ url: '/pages/address/list/list' })
      return
    }
    if (action === 'settings') {
      wx.navigateTo({ url: '/pages/settings/index/index' })
      return
    }
    wx.navigateTo({ url: '/pages/feedback/index/index' })
  },

  onSupportTap(e) {
    const action = e.currentTarget.dataset.action
    if (action === 'help') {
      wx.navigateTo({ url: '/pages/help/index/index' })
      return
    }
    if (action === 'message') {
      wx.navigateTo({ url: '/pages/message/index/index' })
      return
    }
    wx.navigateTo({ url: '/pages/user/provider/provider' })
  },

  goMember() {
    wx.navigateTo({ url: '/pages/member/index/index' })
  }
})