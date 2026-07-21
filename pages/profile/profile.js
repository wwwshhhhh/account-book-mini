Page({
  data: {
    totalDays: 0,
    totalExpense: '0.00',
    totalIncome: '0.00'
  },

  onLoad(options) {
    this.loadStatistics()
  },

  onShow() {
    this.loadStatistics()
  },

  onReady() {
  },

  onHide() {
  },

  onUnload() {
  },

  onPullDownRefresh() {
    this.loadStatistics()
    wx.stopPullDownRefresh()
  },

  onReachBottom() {
  },

  onShareAppMessage() {
  },

  onShareTimeline() {
  },

  loadStatistics() {
    const billList = this.getBillList()

    let totalExpense = 0
    let totalIncome = 0
    const dateSet = new Set()

    billList.forEach(bill => {
      const amount = parseFloat(bill.amount)
      if (bill.type === 'expense') {
        totalExpense += amount
      } else {
        totalIncome += amount
      }
      dateSet.add(bill.date)
    })

    this.setData({
      totalDays: dateSet.size,
      totalExpense: totalExpense.toFixed(2),
      totalIncome: totalIncome.toFixed(2)
    })
  },

  clearAllData() {
    wx.showModal({
      title: '确认清空',
      content: '确定要清空所有账单数据吗？此操作不可恢复！',
      confirmColor: '#ff4d4f',
      success: (res) => {
        if (res.confirm) {
          wx.setStorageSync('bill_list', [])
          wx.showToast({
            title: '清空成功',
            icon: 'success',
            duration: 1500
          })
          this.loadStatistics()
        }
      }
    })
  },

  showAbout() {
    wx.showModal({
      title: '关于本程序',
      content: '记账本 v1.0.0\n\n一款简洁实用的个人记账小程序，帮助您轻松管理日常收支。\n\n功能特点：\n• 快速记账，支持支出/收入\n• 多分类选择\n• 月度统计分析\n• 数据本地存储',
      showCancel: false,
      confirmText: '知道了'
    })
  },

  getBillList() {
    try {
      const data = wx.getStorageSync('bill_list')
      return data ? JSON.parse(JSON.stringify(data)) : []
    } catch {
      return []
    }
  }
})