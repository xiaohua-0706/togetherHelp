const util = require('./utils/util')

App({
  globalData: {
    token: '',
    userInfo: null,
    lastLocation: null,
    systemInfo: null,
    networkConnected: true
  },

  onLaunch() {
    const token = wx.getStorageSync('token')
    const userInfo = wx.getStorageSync('userInfo')
    const lastLocation = wx.getStorageSync('lastLocation')
    const systemInfo = wx.getSystemInfoSync()

    if (token) this.globalData.token = token
    if (userInfo) this.globalData.userInfo = userInfo
    if (lastLocation) this.globalData.lastLocation = lastLocation
    if (systemInfo) this.globalData.systemInfo = systemInfo

    // 网络状态监听
    wx.getNetworkType({
      success: (res) => {
        this.globalData.networkConnected = res.networkType !== 'none'
      }
    })
    wx.onNetworkStatusChange((res) => {
      this.globalData.networkConnected = res.isConnected
      if (!res.isConnected) {
        wx.showToast({ title: '网络连接已断开', icon: 'none', duration: 3000 })
      }
    })

    // 检查更新
    const updateManager = wx.getUpdateManager()
    updateManager.onCheckForUpdate(() => {})
    updateManager.onUpdateReady(() => {
      wx.showModal({
        title: '更新提示',
        content: '新版本已就绪，是否重启应用？',
        success: (res) => {
          if (res.confirm) updateManager.applyUpdate()
        }
      })
    })
  },

  // 检查网络
  checkNetwork() {
    if (!this.globalData.networkConnected) {
      wx.showToast({ title: '网络连接失败，请检查网络', icon: 'none', duration: 2000 })
      return false
    }
    return true
  },

  // 检查登录
  checkLogin() {
    if (!this.globalData.token) {
      wx.navigateTo({ url: '/pages/user/profile/profile?needLogin=1' })
      return false
    }
    return true
  }
})