// 收藏帮手列表
Page({
  data: {
    favorites: [
      { id: 1, nickname: '李阿姨', avatar: '/images/avatar1.png', rating: 4.8, serviceTags: ['居家保洁', '收纳整理'], distance: '1.2km', intro: '做事细致，适合家庭日常保洁。' },
      { id: 2, nickname: '王师傅', avatar: '/images/avatar2.png', rating: 4.9, serviceTags: ['上门做饭', '营养搭配'], distance: '0.8km', intro: '擅长家常菜和少油少辣定制。' }
    ]
  },

  onShow() {
    this.loadFavorites()
  },

  loadFavorites() {
    // TODO: GET /api/favorites
  },

  onProviderTap(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/user/provider/provider?id=${id}` })
  },

  onRemove(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '取消收藏',
      content: '确认从常用帮手中移除？',
      success: (res) => {
        if (res.confirm) {
          // TODO: POST /api/favorites/toggle
          const favorites = this.data.favorites.filter(f => f.id !== id)
          this.setData({ favorites })
          wx.showToast({ title: '已取消', icon: 'success' })
        }
      }
    })
  }
})