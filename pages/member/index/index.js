Page({
  data: {
    currentPlan: {
      name: '安心会员 Pro',
      status: '已开通',
      expireAt: '2026.06.30',
      desc: '优先派单、急单加速、专属客服和会员折扣已生效'
    },
    benefits: [
      { id: 1, icon: '⚡', title: '优先派单', desc: '高峰时段优先为你分配服务人员' },
      { id: 2, icon: '🧾', title: '会员折扣', desc: '标准服务享专属优惠价' },
      { id: 3, icon: '🎧', title: '专属客服', desc: '异常订单可快速人工协同处理' },
      { id: 4, icon: '🛡️', title: '安心保障', desc: '售后补派与退款处理优先升级' }
    ],
    planList: [
      {
        id: 'lite',
        name: '轻享版',
        desc: '适合偶尔有上门服务需求的家庭',
        price: 29,
        unit: '/月',
        features: ['每月1张保洁券', '普通派单', '在线客服'],
        recommended: false
      },
      {
        id: 'pro',
        name: '安心 Pro',
        desc: '适合高频预约的三口之家与宠物家庭',
        price: 79,
        unit: '/月',
        features: ['优先派单', '会员折扣', '专属客服'],
        recommended: true
      },
      {
        id: 'family',
        name: '家庭旗舰版',
        desc: '适合多地址、多成员协同使用',
        price: 159,
        unit: '/月',
        features: ['共享地址簿', '高峰急单加速', '售后优先处理'],
        recommended: false
      }
    ],
    selectedPlanId: 'pro'
  },

  onPlanSelect(e) {
    this.setData({ selectedPlanId: e.currentTarget.dataset.id })
  },

  onRenew() {
    const plan = this.data.planList.find(item => item.id === this.data.selectedPlanId)
    wx.showModal({
      title: '确认开通',
      content: `即将开通 ${plan.name}，价格 ¥${plan.price}${plan.unit}`,
      confirmText: '确认',
      success: (res) => {
        if (res.confirm) {
          wx.showToast({ title: '开通成功', icon: 'success' })
        }
      }
    })
  },

  onViewRights() {
    wx.showModal({
      title: '会员权益说明',
      content: '会员仅针对平台标准服务生效，具体权益以实际服务页面说明为准。',
      showCancel: false
    })
  }
})