// 设置
Page({
  data: {
    cacheSize: '12.3MB',
    settingsList: [
      { id: 'security', title: '账号安全', desc: '管理登录与设备授权' },
      { id: 'privacy', title: '隐私政策', desc: '查看数据使用与隐私说明' },
      { id: 'cache', title: '清除缓存', desc: '释放本地缓存空间' }
    ]
  },

  onLoad() {
    // 计算缓存大小
    // this.calcCacheSize()
  },

  goSecurity() {
    wx.showToast({ title: '账号安全开发中', icon: 'none' })
  },

  onSettingTap(e) {
    const action = e.currentTarget.dataset.action
    if (action === 'security') {
      this.goSecurity()
      return
    }
    if (action === 'privacy') {
      this.goPrivacy()
      return
    }
    this.onClearCache()
  },

  goPrivacy() {
    wx.showModal({
      title: '隐私政策',
      content: '我们承诺保护您的个人信息安全，不向第三方泄露您的数据。',
      showCancel: false
    })
  },

  onClearCache() {
    wx.showModal({
      title: '清除缓存',
      content: '确认清除页面缓存与临时数据？不会退出当前登录账号。',
      success: (res) => {
        if (res.confirm) {
          const token = wx.getStorageSync('token')
          const userInfo = wx.getStorageSync('userInfo')
          const lastLocation = wx.getStorageSync('lastLocation')
          wx.clearStorage()
          if (token) wx.setStorageSync('token', token)
          if (userInfo) wx.setStorageSync('userInfo', userInfo)
          if (lastLocation) wx.setStorageSync('lastLocation', lastLocation)
          this.setData({ cacheSize: '0MB' })
          wx.showToast({ title: '缓存已清除', icon: 'success' })
        }
      }
    })
  },

  onLogout() {
    wx.showModal({
      title: '退出登录',
      content: '确认退出当前账号？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('token')
          wx.removeStorageSync('userInfo')
          wx.showToast({ title: '已退出', icon: 'success' })
          setTimeout(() => {
            wx.reLaunch({ url: '/pages/user/profile/profile' })
          }, 1000)
        }
      }
    })
  }
})