// 评分星星组件

Component({
  properties: {
    score: {
      type: Number,
      value: 0
    },
    size: {
      type: Number,
      value: 28
    }
  },

  data: {
    fullStars: 0
  },

  observers: {
    'score': function(score) {
      this.setData({
        fullStars: Math.floor(score)
      })
    }
  }
})