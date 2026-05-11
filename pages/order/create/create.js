// 下单页逻辑
const app = getApp()
const util = require('../../../utils/util')

function getDateOptions() {
  const options = []
  const now = new Date()
  for (let i = 0; i < 14; i++) {
    const d = new Date(now.getTime() + i * 24 * 3600 * 1000)
    const month = d.getMonth() + 1
    const day = d.getDate()
    const label = i === 0 ? `今天 (${month}月${day}日)` : i === 1 ? `明天 (${month}月${day}日)` : `${month}月${day}日`
    const value = `${d.getFullYear()}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`
    options.push({ label, value })
  }
  return options
}

function getTimeOptions(dateStr) {
  const times = []
  const now = new Date()
  // 边界：9:00 - 21:00，当前时间+2小时
  const minHour = 9
  const maxHour = 21

  for (let h = minHour; h <= maxHour; h++) {
    for (let m of [0, 30]) {
      if (h === maxHour && m > 0) break
      const timeStr = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`
      // 如果是今天，过滤掉当前时间+2小时以内的
      if (dateStr) {
        const [y, mo, d] = dateStr.split('-').map(Number)
        const isToday = y === now.getFullYear() && mo === now.getMonth()+1 && d === now.getDate()
        if (isToday) {
          const slotTime = new Date(y, mo-1, d, h, m)
          if (slotTime.getTime() - now.getTime() < 2 * 3600 * 1000) continue
        }
      }
      times.push(timeStr)
    }
  }
  return times
}

Page({
  data: {
    step: 1,
    submitting: false,
    serviceTypes: [
      { id: 1, name: '宠物照看', icon: '🐕', price: 35, unit: '30分钟', desc: '遛宠、喂养和临时陪护' },
      { id: 2, name: '上门做饭', icon: '🍳', price: 15, unit: '每道菜', desc: '午晚餐定制与忌口照顾' },
      { id: 3, name: '居家保洁', icon: '🧹', price: 30, unit: '40㎡', desc: '日常保洁与重点区域深度清洁' }
    ],
    selectedService: null,
    formData: {
      serviceType: 0,
      scheduledDate: '',
      scheduledTime: '',
      address: '',
      latitude: 0,
      longitude: 0,
      petName: '',
      petBreed: '',
      leashAgree: false,
      hasLicense: false,
      remark: '',
      dishCount: 2,
      dietRestriction: '',
      houseArea: '',
      focusAreas: [],
      providerId: null
    },
    providerChoice: 'auto',
    providerList: [
      { id: 1, nickname: '李阿姨', rating: 4.8 },
      { id: 2, nickname: '王师傅', rating: 4.9 },
      { id: 3, nickname: '赵姨', rating: 4.7 }
    ],
    selectedProviderName: '',
    addressText: '',
    addressList: [
      { id: 1, area: '建邺区', community: '万达华府', detail: '3栋205室', lat: 32.05, lng: 118.78 },
      { id: 2, area: '鼓楼区', community: '宁海路', detail: '5栋302室', lat: 32.06, lng: 118.77 }
    ],
    selectedAddressId: null,
    feeDetail: { serviceFee: '0.00', platformFee: '0.00', totalFee: '0.00' },
    canNext: false,
    datePickerVisible: false,
    timePickerVisible: false,
    addressPickerVisible: false,
    dateOptions: getDateOptions(),
    timeOptions: [],
    // 做饭安全提示
    cookingSafetyShown: false
  },

  onLoad(options) {
    if (options.serviceType) {
      const type = parseInt(options.serviceType)
      this.setData({ 'formData.serviceType': type, step: 2, canNext: false })
      this.syncSelectedService(type)
      this.calculateFee()
    }
    // 重新下单 - 复用历史订单信息
    if (options.repeatOrder) {
      this.loadRepeatOrder(options.repeatOrder)
    }
    // 指定帮手 - 从帮手详情页跳转
    if (options.providerId) {
      this.setData({
        providerChoice: '指定',
        'formData.providerId': parseInt(options.providerId),
        selectedProviderName: options.providerName || ''
      })
    }
    if (!options.serviceType) {
      this.syncSelectedService(this.data.formData.serviceType)
    }
  },

  // 加载历史订单信息
  loadRepeatOrder(orderNo) {
    // TODO: GET /api/orders/detail?orderNo={orderNo}
    wx.showToast({ title: '已加载历史订单', icon: 'success' })
    this.calculateFee()
  },

  // 服务类型选择
  onServiceTypeSelect(e) {
    const type = parseInt(e.currentTarget.dataset.type)
    if (type !== this.data.formData.serviceType) {
      // 切换服务类型，清空专属字段
      this.setData({
        'formData.serviceType': type,
        'formData.petName': '',
        'formData.petBreed': '',
        'formData.leashAgree': false,
        'formData.hasLicense': false,
        'formData.dishCount': 2,
        'formData.dietRestriction': '',
        'formData.houseArea': '',
        'formData.focusAreas': [],
        canNext: true
      })
      this.syncSelectedService(type)
      this.calculateFee()
    }
  },

  syncSelectedService(type) {
    const service = this.data.serviceTypes.find(item => item.id === type) || null
    this.setData({ selectedService: service })
  },

  // 输入框变更
  onInputChange(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [`formData.${field}`]: e.detail.value })
    this.validateStep2()
  },

  // 复选框切换
  onCheckboxToggle(e) {
    const field = e.currentTarget.dataset.field
    const newVal = !this.data.formData[field]
    this.setData({ [`formData.${field}`]: newVal })
    // 狗证提示
    if (field === 'hasLicense' && !newVal) {
      wx.showModal({
        title: '提示',
        content: '建议先办理狗证，部分小区可能要求出示',
        confirmText: '知道了',
        showCancel: false
      })
    }
    this.validateStep2()
  },

  // 菜数加减
  onDishCountChange(e) {
    const delta = parseInt(e.currentTarget.dataset.delta)
    let count = this.data.formData.dishCount + delta
    if (count < 1) count = 1
    if (count > 10) count = 10
    this.setData({ 'formData.dishCount': count })
    this.calculateFee()
    this.validateStep2()
  },

  // 重点区域切换
  onFocusAreaToggle(e) {
    const area = e.currentTarget.dataset.area
    let focusAreas = this.data.formData.focusAreas.slice()
    const idx = focusAreas.indexOf(area)
    if (idx >= 0) {
      focusAreas.splice(idx, 1)
    } else {
      focusAreas.push(area)
    }
    this.setData({ 'formData.focusAreas': focusAreas })
    this.calculateFee()
  },

  // 做饭安全提示
  checkCookingSafety() {
    if (this.data.formData.serviceType === 2 && !this.data.cookingSafetyShown) {
      wx.showModal({
        title: '⚠️ 明火安全提示',
        content: '帮手将遵守厨房安全规范，使用明火时注意通风。服务过程中请注意人身安全。',
        confirmText: '已了解',
        showCancel: false,
        success: () => {
          this.setData({ cookingSafetyShown: true })
        }
      })
    }
  },

  // 帮手选择
  onProviderChoice(e) {
    const choice = e.currentTarget.dataset.choice
    this.setData({ providerChoice: choice })
    if (choice === 'auto') {
      this.setData({ 'formData.providerId': null, selectedProviderName: '' })
    }
  },

  onProviderSelect(e) {
    const idx = e.detail.value
    const provider = this.data.providerList[idx]
    this.setData({
      'formData.providerId': provider.id,
      selectedProviderName: provider.nickname
    })
  },

  // 日期/时间选择
  showDatePicker() { this.setData({ datePickerVisible: true }) },
  hideDatePicker() { this.setData({ datePickerVisible: false }) },

  onDateSelect(e) {
    const value = e.currentTarget.dataset.value
    const timeOptions = getTimeOptions(value)
    this.setData({
      'formData.scheduledDate': value,
      'formData.scheduledTime': '',
      timeOptions,
      datePickerVisible: false
    })
    this.validateStep2()
  },

  showTimePicker() {
    if (!this.data.formData.scheduledDate) {
      wx.showToast({ title: '请先选择日期', icon: 'none' })
      return
    }
    if (this.data.timeOptions.length === 0) {
      wx.showToast({ title: '该日期无可预约时间', icon: 'none' })
      return
    }
    this.setData({ timePickerVisible: true })
  },
  hideTimePicker() { this.setData({ timePickerVisible: false }) },

  onTimeSelect(e) {
    const value = e.currentTarget.dataset.value
    this.setData({ 'formData.scheduledTime': value, timePickerVisible: false })
    // 做饭服务: 时间选定后弹出安全提示
    this.checkCookingSafety()
    this.validateStep2()
  },

  // 地址选择
  showAddressPicker() { this.setData({ addressPickerVisible: true }) },
  hideAddressPicker() { this.setData({ addressPickerVisible: false }) },

  onAddressSelect(e) {
    const id = e.currentTarget.dataset.id
    const addr = this.data.addressList.find(a => a.id === id)
    if (addr) {
      this.setData({
        selectedAddressId: id,
        'formData.address': `${addr.area}·${addr.community} ${addr.detail}`,
        'formData.latitude': addr.lat,
        'formData.longitude': addr.lng,
        addressText: `${addr.area}·${addr.community}`,
        addressPickerVisible: false
      })
      this.validateStep2()
    }
  },

  useCurrentLocation() {
    wx.getLocation({
      type: 'gcj02',
      success: (res) => {
        this.setData({
          'formData.latitude': res.latitude,
          'formData.longitude': res.longitude,
          'formData.address': '当前定位地址',
          addressText: '当前定位',
          addressPickerVisible: false
        })
        this.validateStep2()
      },
      fail: () => {
        wx.showToast({ title: '定位失败，请手动选择地址', icon: 'none' })
      }
    })
  },

  // 校验第二步
  validateStep2() {
    const fd = this.data.formData
    let valid = true
    const msgs = []

    if (!fd.serviceType) { valid = false; msgs.push('请选择服务类型') }
    if (!fd.scheduledDate) { valid = false; msgs.push('请选择预约日期') }
    if (!fd.scheduledTime) { valid = false; msgs.push('请选择预约时间') }
    if (!fd.address) { valid = false; msgs.push('请选择服务地址') }

    if (fd.serviceType === 1) {
      if (!fd.petName) { valid = false; msgs.push('请输入宠物名') }
      if (!fd.leashAgree) { valid = false; msgs.push('请承诺使用牵引绳') }
    } else if (fd.serviceType === 2) {
      // 做饭无额外必填
    } else if (fd.serviceType === 3) {
      if (!fd.houseArea) { valid = false; msgs.push('请输入房屋面积') }
      const area = parseFloat(fd.houseArea)
      if (isNaN(area) || area < 1 || area > 500) { valid = false; msgs.push('面积范围1-500㎡') }
    }

    if (!valid && msgs.length > 0) {
      // 不在用户操作时主动弹 toast，只控制按钮状态
    }

    this.setData({ canNext: valid })
    this.calculateFee()
  },

  // 费用计算
  calculateFee() {
    const fd = this.data.formData
    let serviceFee = 0

    if (fd.serviceType === 1) {
      serviceFee = 35
    } else if (fd.serviceType === 2) {
      serviceFee = fd.dishCount * 15
    } else if (fd.serviceType === 3) {
      const area = parseFloat(fd.houseArea) || 80
      serviceFee = Math.ceil(area / 40) * 30
    }

    const platformFee = fd.serviceType > 0 ? 5 : 0
    const totalFee = serviceFee + platformFee

    this.setData({
      feeDetail: {
        serviceFee: serviceFee.toFixed(2),
        platformFee: platformFee.toFixed(2),
        totalFee: totalFee.toFixed(2)
      }
    })
  },

  // 步骤导航
  onStepNext() {
    if (this.data.submitting) return

    const step = this.data.step
    if (step === 1) {
      if (!this.data.formData.serviceType) {
        wx.showToast({ title: '请选择服务类型', icon: 'none' })
        return
      }
      this.syncSelectedService(this.data.formData.serviceType)
      this.setData({ step: 2, canNext: false })
      this.validateStep2()
      // 加载时间选项
      const timeOptions = this.data.formData.scheduledDate
        ? getTimeOptions(this.data.formData.scheduledDate)
        : []
      this.setData({ timeOptions })
    } else if (step === 2) {
      if (!this.data.canNext) {
        wx.showToast({ title: '请完善必填信息', icon: 'none' })
        return
      }
      this.calculateFee()
      this.setData({ step: 3, canNext: true })
    } else if (step === 3) {
      this.submitOrder()
    }
  },

  onStepPrev() {
    const step = this.data.step
    if (step > 1) {
      this.setData({ step: step - 1, canNext: true })
    }
  },

  // 提交订单 - 防重复提交
  submitOrder() {
    if (this.data.submitting) return

    this.setData({ submitting: true })

    // TODO: POST /api/orders/pre-check 下单前校验
    wx.showLoading({ title: '下单中...' })

    // 模拟提交
    setTimeout(() => {
      wx.hideLoading()
      wx.showModal({
        title: '确认支付',
        content: `支付金额 ¥${this.data.feeDetail.totalFee}`,
        success: (res) => {
          if (res.confirm) {
            // TODO: POST /api/orders/create + POST /api/payment/wxpay
            wx.showLoading({ title: '支付中...' })
            setTimeout(() => {
              wx.hideLoading()
              this.setData({ submitting: false })
              wx.showToast({ title: '下单成功', icon: 'success' })
              setTimeout(() => {
                wx.switchTab({ url: '/pages/order/list/list' })
              }, 1500)
            }, 2000)
          } else {
            this.setData({ submitting: false })
          }
        },
        fail: () => {
          this.setData({ submitting: false })
          wx.hideLoading()
        }
      })
    }, 800)
  }
})