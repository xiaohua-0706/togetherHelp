// 订单详情页
const util = require('../../../utils/util')

const STATUS_TEXT = {
  3: '待服务',
  4: '服务中',
  5: '待确认完成',
  7: '已完成',
  8: '已取消'
}

const DETAIL_MAP = {
  NO202605090001: {
    status: 3,
    serviceType: 3,
    scheduledDate: '2026-05-09',
    scheduledHour: '14:00',
    address: '建邺区 万达华府',
    addressDetail: '3栋205室',
    providerName: '李阿姨',
    providerAvatar: '/images/avatar1.png',
    providerRating: 4.8,
    totalFee: 65,
    serviceFee: 60,
    platformFee: 5,
    paidAt: '2026-05-09 11:30',
    remark: '厨房、卫生间优先处理，猫咪会在阳台活动。',
    serviceRows: [
      { label: '房屋面积', value: '82㎡' },
      { label: '重点区域', value: '厨房、卫生间' },
      { label: '工具说明', value: '需要自带玻璃清洁工具' }
    ],
    timeline: [
      { time: '11:28', text: '订单创建' },
      { time: '11:30', text: '支付成功' },
      { time: '12:00', text: '李阿姨已接单' }
    ]
  },
  NO202605090003: {
    status: 4,
    serviceType: 2,
    scheduledDate: '2026-05-09',
    scheduledHour: '18:00',
    address: '鼓楼区 宁海路',
    addressDetail: '5栋302室',
    providerName: '王师傅',
    providerAvatar: '/images/avatar2.png',
    providerRating: 4.9,
    totalFee: 45,
    serviceFee: 40,
    platformFee: 5,
    paidAt: '2026-05-09 15:20',
    remark: '少油少辣，家中有孩子，预计三菜一汤。',
    serviceRows: [
      { label: '菜品数量', value: '3 道' },
      { label: '忌口偏好', value: '少油少辣' },
      { label: '食材准备', value: '食材由用户提供' }
    ],
    timeline: [
      { time: '15:18', text: '订单创建' },
      { time: '15:20', text: '支付成功' },
      { time: '16:00', text: '王师傅确认上门' }
    ]
  },
  NO202605100004: {
    status: 5,
    serviceType: 1,
    scheduledDate: '2026-05-10',
    scheduledHour: '09:30',
    address: '建邺区 兴隆大街',
    addressDetail: '8栋702室',
    providerName: '陈管家',
    providerAvatar: '/images/avatar3.png',
    providerRating: 4.9,
    totalFee: 35,
    serviceFee: 30,
    platformFee: 5,
    paidAt: '2026-05-09 17:10',
    remark: '宠物胆子小，外出时注意避开大型犬。',
    serviceRows: [
      { label: '宠物昵称', value: '旺财' },
      { label: '宠物品种', value: '柯基' },
      { label: '外出要求', value: '全程牵引绳，避开拥挤区域' }
    ],
    timeline: [
      { time: '17:08', text: '订单创建' },
      { time: '17:10', text: '支付成功' },
      { time: '17:40', text: '陈管家已完成服务' }
    ]
  }
}

Page({
  data: {
    order: null,
    loading: true
  },

  onLoad(options) {
    if (options.orderNo) {
      this.loadDetail(options.orderNo)
    }
  },

  loadDetail(orderNo) {
    const detail = DETAIL_MAP[orderNo] || DETAIL_MAP.NO202605090001
    const service = util.SERVICE_TYPE[detail.serviceType]
    this.setData({
      order: {
        orderNo,
        ...detail,
        statusText: STATUS_TEXT[detail.status] || '服务中',
        serviceTypeIcon: service.icon,
        serviceTypeText: service.text,
        serviceSectionTitle: detail.serviceType === 1 ? '宠物信息' : detail.serviceType === 2 ? '用餐需求' : '保洁需求'
      },
      loading: false
    })
  },

  // 操作按钮 - 复用 list 页类似逻辑
  onContact() {
    if (this.data.order && this.data.order.providerName) {
      wx.showModal({
        title: '联系帮手',
        content: `将联系 ${this.data.order.providerName}`,
        confirmText: '确认',
        success: (res) => {
          if (res.confirm) {
            wx.makePhoneCall({ phoneNumber: '13800000000' })
          }
        }
      })
    }
  },

  onCancel() {
    wx.showModal({
      title: '取消订单',
      content: '确认取消该订单？',
      confirmColor: '#E74C3C',
      success: (res) => {
        if (res.confirm) {
          wx.showToast({ title: '已取消', icon: 'success' })
          setTimeout(() => wx.navigateBack(), 1000)
        }
      }
    })
  },

  onConfirm() {
    wx.showModal({
      title: '确认完成',
      content: '服务已完成？',
      success: (res) => {
        if (res.confirm) {
          wx.showToast({ title: '已确认', icon: 'success' })
          setTimeout(() => wx.navigateBack(), 1000)
        }
      }
    })
  },

  onRepeat() {
    wx.navigateTo({
      url: `/pages/order/create/create?repeatOrder=${this.data.order.orderNo}`
    })
  }
})