// 全局工具函数

/**
 * 格式化时间差
 * @param {string|Date} dateStr - 日期字符串
 * @returns {string} 如 "3分钟前"、"1小时前"、"5月8日"
 */
function timeAgo(dateStr) {
  const now = Date.now()
  const target = new Date(dateStr).getTime()
  const diff = now - target

  if (diff < 0) {
    // 未来时间，返回格式化日期
    return formatDate(dateStr)
  }

  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}小时前`

  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}天前`

  return formatDate(dateStr)
}

/**
 * 格式化日期
 * @param {string|Date} dateStr
 * @param {string} fmt - 格式，默认 YYYY-MM-DD
 */
function formatDate(dateStr, fmt) {
  const d = new Date(dateStr)
  const o = {
    'M+': d.getMonth() + 1,
    'D+': d.getDate(),
    'h+': d.getHours(),
    'm+': d.getMinutes(),
    's+': d.getSeconds()
  }
  let result = fmt || 'M月D日'
  for (let k in o) {
    if (new RegExp(`(${k})`).test(result)) {
      result = result.replace(RegExp.$1, String(o[k]).padStart(2, '0'))
    }
  }
  return result
}

/**
 * 脱敏用户昵称
 * @param {string} name - 原始昵称
 * @returns {string} 脱敏后，如 "张**"
 */
function maskName(name) {
  if (!name || name.length === 0) return '***'
  if (name.length === 1) return name + '**'
  return name[0] + '**'
}

/**
 * 脱敏手机号
 * @param {string} phone
 * @returns {string} 如 "138****5678"
 */
function maskPhone(phone) {
  if (!phone || phone.length < 7) return phone
  return phone.slice(0, 3) + '****' + phone.slice(-4)
}

/**
 * 订单状态码映射
 */
const ORDER_STATUS = {
  1: { text: '待支付', color: 'orange' },
  2: { text: '待确认上门', color: 'orange' },
  3: { text: '待服务', color: 'orange' },
  4: { text: '服务中', color: 'blue' },
  5: { text: '待确认完成', color: 'purple' },
  6: { text: '待评价', color: 'purple' },
  7: { text: '已完成', color: 'green' },
  8: { text: '已取消', color: 'gray' },
  9: { text: '已退款', color: 'gray' }
}

const SERVICE_TYPE = {
  1: { icon: '🐕', text: '宠物照看', price: 35, unit: '30分钟' },
  2: { icon: '🍳', text: '上门做饭', price: 15, unit: '每道菜' },
  3: { icon: '🧹', text: '居家保洁', price: 30, unit: '40㎡', basePrice: 30 }
}

/**
 * 防抖
 */
function debounce(fn, delay) {
  let timer = null
  return function (...args) {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => fn.apply(this, args), delay)
  }
}

/**
 * 节流
 */
function throttle(fn, interval) {
  let last = 0
  return function (...args) {
    const now = Date.now()
    if (now - last >= interval) {
      last = now
      fn.apply(this, args)
    }
  }
}

module.exports = {
  timeAgo,
  formatDate,
  maskName,
  maskPhone,
  ORDER_STATUS,
  SERVICE_TYPE,
  debounce,
  throttle
}
