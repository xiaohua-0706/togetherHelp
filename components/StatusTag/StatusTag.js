// 状态标签组件
// 颜色映射：待支付/待接单/待服务→橙色，服务中→蓝色，待确认→紫色，已完成→绿色，已取消→灰色

const COLOR_MAP = {
  1: 'danger',   // 待支付-红色
  2: 'orange',   // 待接单
  3: 'orange',   // 待服务
  4: 'blue',     // 服务中
  5: 'purple',   // 待确认
  6: 'green',    // 已完成
  7: 'green',    // 已评价
  8: 'gray',     // 已取消
  9: 'gray'      // 已退款
}

Component({
  properties: {
    status: {
      type: Number,
      value: 0
    },
    text: {
      type: String,
      value: ''
    }
  },

  data: {
    colorClass: 'gray'
  },

  observers: {
    'status': function(status) {
      this.setData({
        colorClass: COLOR_MAP[status] || 'gray'
      })
    }
  }
})