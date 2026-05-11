// 常用地址列表
Page({
  data: {
    addressList: [
      { id: 1, area: '建邺区', community: '万达华府', detail: '3栋205室', lat: 32.05, lng: 118.78, isDefault: true },
      { id: 2, area: '鼓楼区', community: '宁海路', detail: '5栋302室', lat: 32.06, lng: 118.77, isDefault: false }
    ],
    maxCount: 10
  },

  onShow() {
    this.loadAddresses()
  },

  loadAddresses() {
    // TODO: GET /api/address/list
  },

  onAdd() {
    if (this.data.addressList.length >= this.data.maxCount) {
      wx.showToast({ title: `最多添加${this.data.maxCount}个地址`, icon: 'none' })
      return
    }
    wx.navigateTo({ url: '/pages/address/edit/edit' })
  },

  onEdit(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/address/edit/edit?id=${id}` })
  },

  onDelete(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '删除地址',
      content: '确认删除该地址？',
      success: (res) => {
        if (res.confirm) {
          // TODO: DELETE /api/address/{id}
          const list = this.data.addressList.filter(a => a.id !== id)
          this.setData({ addressList: list })
          wx.showToast({ title: '已删除', icon: 'success' })
        }
      }
    })
  },

  onSetDefault(e) {
    const id = e.currentTarget.dataset.id
    // TODO: PUT /api/address/set-default
    const list = this.data.addressList.map(a => ({
      ...a,
      isDefault: a.id === id
    }))
    this.setData({ addressList: list })
    wx.showToast({ title: '已设为默认', icon: 'success' })
  }
})