// 帮助中心
Page({
  data: {
    faqList: [
      { q: '如何预约上门服务？', a: '进入“预约上门”页面后选择服务类型、时间和地址，确认费用后即可完成下单。', open: false },
      { q: '取消订单会收取费用吗？', a: '提前 1 小时以上取消通常全额退款；若帮手已在路上或临近上门，平台会根据规则收取部分占位费。', open: false },
      { q: '上门帮手迟到怎么办？', a: '订单详情页可先联系帮手；若仍未解决，可联系人工客服，我们会协助补派、协调或退款。', open: false },
      { q: '会员权益怎么生效？', a: '安心会员主要作用于标准服务场景，包括优先派单、专属客服和部分价格优惠，开通后自动生效。', open: false },
      { q: '服务不满意如何反馈？', a: '可以在订单完成后进行评价，也可以通过“我的-意见反馈”提交问题，我们会在工单中跟进。', open: false }
    ]
  },

  onToggle(e) {
    const idx = e.currentTarget.dataset.index
    const key = `faqList[${idx}].open`
    this.setData({ [key]: !this.data.faqList[idx].open })
  }
})