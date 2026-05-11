// 地址选择器组件

Component({
  properties: {
    value: {
      type: Object,
      value: null
    },
    list: {
      type: Array,
      value: []
    }
  },

  data: {
    visible: false,
    currentAddress: null,
    selectedId: null
  },

  observers: {
    'value': function(value) {
      if (value) {
        this.setData({ currentAddress: value, selectedId: value.id })
      }
    }
  },

  methods: {
    onTrigger() {
      this.setData({ visible: true })
    },

    onClose() {
      this.setData({ visible: false })
    },

    onSelect(e) {
      const id = e.currentTarget.dataset.id
      const addr = this.data.list.find(a => a.id === id)
      if (addr) {
        this.setData({
          currentAddress: addr,
          selectedId: id,
          visible: false
        })
        this.triggerEvent('change', { value: addr })
      }
    }
  }
})