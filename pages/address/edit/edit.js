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