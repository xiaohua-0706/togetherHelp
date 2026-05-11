// 消息中心
Page({
  data: {
    unreadCount: 2,
    messages: [
      { id: 1, title: '订单已确认', content: '李阿姨已接受你的居家保洁订单，请提前确认上门时间。', time: '5分钟前', read: false, type: 'order' },
      { id: 2, title: '服务即将开始', content: '上门做饭服务将在 30 分钟后开始，请保持电话畅通。', time: '1小时前', read: false, type: 'service' },
      { id: 3, title: '会员权益生效', content: '安心会员 Pro 已生效，优先派单与专属客服已开通。', time: '1天前', read: true, type: 'member' },
      { id: 4, title: '消息订阅提醒', content: '建议开启订阅消息，及时接收派单、上门和售后通知。', time: '2天前', read: true, type: 'notice' }
    ]
  },

  onLoad() {
    this.syncUnreadCount()
  },

  syncUnreadCount() {
    const unreadCount = this.data.messages.filter(item => !item.read).length
    this.setData({ unreadCount })
  },

  onShow() {
    this.loadMessages()
  },

  loadMessages() {
    // TODO: GET /api/messages/list
  },

  onMessageTap(e) {
    const id = e.currentTarget.dataset.id
    const idx = this.data.messages.findIndex(m => m.id === id)
    if (idx >= 0) {
      this.setData({ [`messages[${idx}].read`]: true })
      this.syncUnreadCount()
    }
    wx.showToast({ title: '消息详情开发中', icon: 'none' })
  }
})