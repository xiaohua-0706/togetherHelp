// 帮手资料页逻辑
const util = require('../../../utils/util')

Page({
  data: {
    provider: {
      id: 1,
      nickname: '李阿姨',
      avatar: '/images/avatar1.png',
      rating: 4.8,
      distance: '1.2km',
      orderCount: 128,
      responseRate: '96%',
      serviceTags: ['居家保洁', '收纳整理'],
      intro: '从业 3 年，擅长家庭日常保洁、重点区域深度清洁和收纳整理。服务节奏稳定，沟通细致，适合长期复购。',
      qualified: true,
      prices: [
        { label: '居家保洁', price: 60, unit: '次' },
        { label: '收纳整理', price: 80, unit: '次' }
      ]
    },
    isFavorited: false,
    reviews: [
      { id: 1, userName: '张**', userAvatar: '/images/avatar1.png', score: 5, time: '2026-05-06', content: '厨房和卫生间处理得非常细，清洁后整体状态明显提升。' },
      { id: 2, userName: '王**', userAvatar: '/images/avatar2.png', score: 4, time: '2026-05-03', content: '沟通顺畅，到达准时，适合定期做家庭保洁。' },
      { id: 3, userName: '赵**', userAvatar: '/images/avatar3.png', score: 5, time: '2026-04-28', content: '已经第三次预约，服务稳定，做完后会主动确认细节。' }
    ],
    reviewPage: 1,
    reviewTotal: 36,
    noMoreReviews: false,
    reviewSort: 'latest'
  },

  onLoad(options) {
    if (options.id) {
      const id = parseInt(options.id)
      this.loadProvider(id)
      this.loadReviews(id)
      this.checkFavorited(id)
    }
    // 右上角更多菜单
    wx.showShareMenu({ withShareTicket: true, menus: ['shareAppMessage', 'shareTimeline'] })
  },

  loadProvider(id) {
    // TODO: GET /api/provider/detail/{id}
    if (id === 2) {
      this.setData({
        provider: {
          id,
          nickname: '王师傅',
          avatar: '/images/avatar2.png',
          rating: 4.9,
          distance: '0.9km',
          orderCount: 96,
          responseRate: '98%',
          serviceTags: ['上门做饭', '营养搭配'],
          intro: '专注家庭简餐与营养搭配，支持少油少盐、儿童餐和老人餐场景。',
          qualified: true,
          prices: [
            { label: '上门做饭', price: 45, unit: '3菜' },
            { label: '营养搭配', price: 59, unit: '套餐' }
          ]
        },
        reviews: [
          { id: 1, userName: '刘**', userAvatar: '/images/avatar1.png', score: 5, time: '2026-05-08', content: '味道清爽，和家里人的口味沟通得很到位。' },
          { id: 2, userName: '陈**', userAvatar: '/images/avatar2.png', score: 5, time: '2026-05-04', content: '准备和收尾都很利落，适合工作日晚上预约。' }
        ]
      })
      return
    }
    if (id === 3) {
      this.setData({
        provider: {
          id,
          nickname: '陈管家',
          avatar: '/images/avatar3.png',
          rating: 4.9,
          distance: '2.3km',
          orderCount: 74,
          responseRate: '95%',
          serviceTags: ['宠物照看', '临时陪护'],
          intro: '对宠物友好，熟悉小体型犬照看、外出牵引与喂养提醒流程。',
          qualified: true,
          prices: [
            { label: '宠物照看', price: 35, unit: '30分钟' },
            { label: '临时陪护', price: 68, unit: '次' }
          ]
        },
        reviews: [
          { id: 1, userName: '何**', userAvatar: '/images/avatar1.png', score: 5, time: '2026-05-07', content: '对宠物很耐心，外出前会再次确认注意事项。' },
          { id: 2, userName: '孙**', userAvatar: '/images/avatar2.png', score: 4, time: '2026-05-01', content: '沟通及时，适合临时照看需求。' }
        ]
      })
    }
  },

  loadReviews(id, isAppend) {
    // TODO: GET /api/provider/reviews/{id}?page={page}&sort={sort}&size=10
    if (isAppend && this.data.noMoreReviews) return
  },

  checkFavorited(id) {
    // TODO: GET /api/favorites?type=provider&id={id}
  },

  // 收藏切换
  onToggleFavorite() {
    // TODO: POST /api/favorites/toggle
    const newVal = !this.data.isFavorited
    this.setData({ isFavorited: newVal })
    wx.showToast({
      title: newVal ? '已收藏' : '已取消收藏',
      icon: 'success'
    })
  },

  // 评价排序切换
  onSortChange() {
    const sort = this.data.reviewSort === 'latest' ? 'highest' : 'latest'
    this.setData({
      reviewSort: sort,
      reviewPage: 1,
      reviews: [],
      noMoreReviews: false
    })
    this.loadReviews(this.data.provider.id)
  },

  // 加载更多评价
  loadMoreReviews() {
    if (this.data.noMoreReviews) return
    this.setData({ reviewPage: this.data.reviewPage + 1 })
    this.loadReviews(this.data.provider.id, true)
  },

  // 查看全部评价
  onViewAllReviews() {
    wx.showToast({ title: '全部评价开发中', icon: 'none' })
  },

  // 预约
  onBookProvider() {
    wx.navigateTo({
      url: `/pages/order/create/create?providerId=${this.data.provider.id}&providerName=${this.data.provider.nickname}`
    })
  },

  // 举报
  onReport() {
    wx.showActionSheet({
      itemList: ['恶意行为', '违规内容', '虚假信息', '其他'],
      success: (res) => {
        const reasons = ['恶意行为', '违规内容', '虚假信息', '其他']
        const reason = reasons[res.tapIndex]
        wx.showModal({
          title: '举报确认',
          content: `举报原因：${reason}\n提交后客服会尽快处理`,
          confirmText: '确认举报',
          confirmColor: '#E74C3C',
          success: (modalRes) => {
            if (modalRes.confirm) {
              // TODO: POST /api/report
              wx.showToast({ title: '举报已提交', icon: 'success' })
            }
          }
        })
      }
    })
  },

  // 分享
  onShareAppMessage() {
    return {
      title: `${this.data.provider.nickname} - 上门帮服务管家`,
      path: `/pages/user/provider/provider?id=${this.data.provider.id}`,
      imageUrl: this.data.provider.avatar
    }
  },

  onShareTimeline() {
    return {
      title: `${this.data.provider.nickname} - 上门帮`,
      query: `id=${this.data.provider.id}`,
      imageUrl: this.data.provider.avatar
    }
  }
})