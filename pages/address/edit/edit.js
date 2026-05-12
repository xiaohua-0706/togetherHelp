// 编辑/添加地址
Page({
  data: {
    isEdit: false,
    editId: null,
    form: { area: '', community: '', detail: '' }
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ isEdit: true, editId: options.id })
      // TODO: 加载已有地址数据
    }
  },

  onInputChange(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [`form.${field}`]: e.detail.value })
  },

  onChooseLocation() {
    const that = this
    // 先请求定位授权，再打开地图选点，避免模拟器 timeout
    wx.authorize({
      scope: 'scope.userLocation',
      success: () => {
        that.openLocationPicker()
      },
      fail: () => {
        // 授权失败也尝试打开，wx.chooseLocation 会自行处理
        that.openLocationPicker()
      }
    })
  },

  openLocationPicker() {
    wx.chooseLocation({
      success: (res) => {
        const address = res.address || ''
        const districtMatch = address.match(/([^省市]+区)/)
        const area = districtMatch ? districtMatch[1] : address.slice(0, 6) || '未识别区域'
        this.setData({
          form: {
            area,
            community: res.name,
            detail: res.name
          }
        })
        wx.showToast({ title: '已填充', icon: 'success' })
      },
      fail: (err) => {
        const msg = err.errMsg || ''
        if (msg.indexOf('auth deny') > -1) {
          wx.showModal({
            title: '需要位置权限',
            content: '请在设置中开启位置权限后重试',
            confirmText: '去设置',
            success: (res) => {
              if (res.confirm) {
                wx.openSetting()
              }
            }
          })
        } else if (msg.indexOf('cancel') > -1) {
          wx.showToast({ title: '已取消选择', icon: 'none' })
        } else {
          // 模拟器不支持地图选点，给降级提示
          wx.showModal({
            title: '提示',
            content: '当前环境不支持地图选点，请在真机预览中使用，或手动填写地址信息',
            showCancel: false
          })
        }
      }
    })
  },

  onSave() {
    const { area, community, detail } = this.data.form
    if (!area || !community) {
      wx.showToast({ title: '请完善地址信息', icon: 'none' })
      return
    }
    // TODO: POST /api/address/add or PUT /api/address/{id}
    wx.showToast({ title: this.data.isEdit ? '修改成功' : '添加成功', icon: 'success' })
    setTimeout(() => wx.navigateBack(), 1000)
  }
})