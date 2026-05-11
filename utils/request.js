// 全局请求封装 - 带 token、超时、错误处理、重试
const APP = getApp()

const BASE_URL = 'https://api.menqibang.com' // 替换为实际API地址
const TIMEOUT = 10000

let requestCount = 0
let isRefreshing = false
let refreshSubscribers = []

function onTokenRefreshed(newToken) {
  refreshSubscribers.forEach(cb => cb(newToken))
  refreshSubscribers = []
}

function addRefreshSubscriber(cb) {
  refreshSubscribers.push(cb)
}

function request(options) {
  return new Promise((resolve, reject) => {
    const token = wx.getStorageSync('token')
    const header = {
      'Content-Type': 'application/json',
      ...options.header
    }
    if (token) {
      header['Authorization'] = `Bearer ${token}`
    }

    let timer = null
    let done = false

    function finish(err, res) {
      if (done) return
      done = true
      if (timer) clearTimeout(timer)
      requestCount--
      wx.hideNavigationBarLoading()
      if (requestCount === 0) {
        wx.hideLoading()
      }
      if (err) {
        reject(err)
      } else {
        resolve(res)
      }
    }

    if (requestCount === 0) {
      wx.showLoading({ title: '加载中...', mask: true })
    }
    requestCount++
    wx.showNavigationBarLoading()

    timer = setTimeout(() => {
      finish({ code: -1, message: '请求超时，请重试' })
    }, TIMEOUT)

    const requestTask = wx.request({
      url: BASE_URL + options.url,
      data: options.data || {},
      method: options.method || 'GET',
      header,
      success(res) {
        if (res.statusCode === 401) {
          // Token 过期
          if (!isRefreshing) {
            isRefreshing = true
            wx.removeStorageSync('token')
            // 跳转登录
            const pages = getCurrentPages()
            const currentPage = pages[pages.length - 1]
            if (currentPage && currentPage.route !== 'pages/user/profile/profile') {
              wx.navigateTo({ url: '/pages/user/profile/profile?needLogin=1' })
            }
            finish({ code: 401, message: '登录已过期，请重新登录' })
          } else {
            addRefreshSubscriber(() => {
              request(options).then(resolve).catch(reject)
            })
          }
          return
        }

        const data = res.data
        if (data.code === 0 || data.code === 200) {
          finish(null, data)
        } else {
          wx.showToast({ title: data.message || '请求失败', icon: 'none', duration: 2000 })
          finish(data)
        }
      },
      fail(err) {
        const msg = !err.errMsg || err.errMsg.includes('timeout')
          ? '网络连接失败，请检查网络'
          : '网络异常，请稍后重试'
        wx.showToast({ title: msg, icon: 'none', duration: 2000 })
        finish({ code: -1, message: msg })
      }
    })

    // 返回 requestTask 供外部中断使用
    if (options.returnTask) {
      options._task = requestTask
    }
  })
}

// 便捷方法
request.get = (url, data) => request({ url, data, method: 'GET' })
request.post = (url, data) => request({ url, data, method: 'POST' })
request.put = (url, data) => request({ url, data, method: 'PUT' })
request.del = (url, data) => request({ url, data, method: 'DELETE' })

module.exports = request
