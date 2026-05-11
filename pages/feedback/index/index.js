// 意见反馈
Page({
  data: {
    content: '',
    images: [],
    maxImages: 4,
    issueTypes: ['服务问题', '派单问题', '支付退款', '功能建议'],
    selectedType: '服务问题'
  },

  onTypeSelect(e) {
    this.setData({ selectedType: e.currentTarget.dataset.type })
  },

  onInputChange(e) {
    this.setData({ content: e.detail.value })
  },

  onChooseImage() {
    if (this.data.images.length >= this.data.maxImages) {
      wx.showToast({ title: `最多${this.data.maxImages}张`, icon: 'none' })
      return
    }
    wx.chooseImage({
      count: this.data.maxImages - this.data.images.length,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({ images: this.data.images.concat(res.tempFilePaths) })
      }
    })
  },

  onRemoveImage(e) {
    const idx = e.currentTarget.dataset.index
    const images = this.data.images.slice()
    images.splice(idx, 1)
    this.setData({ images })
  },

  onSubmit() {
    if (!this.data.content.trim()) {
      wx.showToast({ title: '请输入反馈内容', icon: 'none' })
      return
    }
    // TODO: POST /api/feedback
    wx.showLoading({ title: '提交中...' })
    setTimeout(() => {
      wx.hideLoading()
      wx.showToast({ title: '感谢您的反馈！', icon: 'success' })
      setTimeout(() => wx.navigateBack(), 1500)
    }, 1000)
  }
})