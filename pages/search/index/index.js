// 搜索结果页
Page({
  data: {
    keyword: '',
    results: [],
    loading: false,
    hotKeywords: ['居家保洁', '上门做饭', '宠物照看', '收纳整理']
  },

  onLoad(options) {
    if (options.keyword) {
      const keyword = decodeURIComponent(options.keyword)
      this.setData({ keyword })
      this.doSearch(keyword)
    }
  },

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value })
  },

  onSearch() {
    if (this.data.keyword.trim()) {
      this.doSearch(this.data.keyword.trim())
    }
  },

  onQuickKeywordTap(e) {
    const keyword = e.currentTarget.dataset.keyword
    this.setData({ keyword })
    this.doSearch(keyword)
  },

  doSearch(keyword) {
    this.setData({ loading: true })
    // TODO: GET /api/search?keyword={keyword}
    // 模拟搜索结果
    setTimeout(() => {
      this.setData({
        loading: false,
        results: [
          { type: 'provider', id: 1, nickname: '李阿姨', avatar: '/images/avatar1.png', rating: 4.8, serviceTags: ['居家保洁', '收纳整理'], distance: '1.2km', intro: '做事细致，适合日常保洁与重点区域深度清洁。' },
          { type: 'provider', id: 2, nickname: '王师傅', avatar: '/images/avatar2.png', rating: 4.9, serviceTags: ['上门做饭', '营养搭配'], distance: '0.9km', intro: '擅长家庭简餐和忌口定制，支持儿童餐安排。' },
          { type: 'provider', id: 3, nickname: '陈管家', avatar: '/images/avatar3.png', rating: 4.9, serviceTags: ['宠物照看', '临时陪护'], distance: '2.3km', intro: '对宠物友好，熟悉小体型犬照看与外出牵引规范。' }
        ]
      })
    }, 500)
  },

  onProviderTap(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/user/provider/provider?id=${id}` })
  }
})