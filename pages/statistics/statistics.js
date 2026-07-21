Page({
  data: {
    currentYear: 2026,
    currentMonth: 7,
    totalExpense: '0.00',
    totalIncome: '0.00',
    balance: '0.00',
    categoryStats: [],
    pieGradient: '',
    hasData: false,
    expenseCategories: [
      { name: '餐饮', color: '#ff4d4f' },
      { name: '交通', color: '#faad14' },
      { name: '购物', color: '#1677ff' },
      { name: '娱乐', color: '#722ed1' },
      { name: '居住', color: '#eb2f96' },
      { name: '医疗', color: '#13c2c2' },
      { name: '其他', color: '#999999' }
    ],
    incomeCategories: [
      { name: '工资', color: '#52c41a' },
      { name: '奖金', color: '#73d13d' },
      { name: '理财', color: '#36cfc9' },
      { name: '兼职', color: '#40a9ff' },
      { name: '其他', color: '#999999' }
    ]
  },

  onLoad(options) {
    this.initDate()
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

  initDate() {
    const now = new Date()
    this.setData({
      currentYear: now.getFullYear(),
      currentMonth: now.getMonth() + 1
    })
  },

  prevMonth() {
    let { currentYear, currentMonth } = this.data
    if (currentMonth === 1) {
      currentYear--
      currentMonth = 12
    } else {
      currentMonth--
    }
    this.setData({ currentYear, currentMonth })
    this.loadStatistics()
  },

  nextMonth() {
    let { currentYear, currentMonth } = this.data
    const now = new Date()
    const maxYear = now.getFullYear()
    const maxMonth = now.getMonth() + 1

    if (currentMonth === 12) {
      if (currentYear < maxYear) {
        currentYear++
        currentMonth = 1
      }
    } else {
      if (!(currentYear === maxYear && currentMonth >= maxMonth)) {
        currentMonth++
      }
    }
    this.setData({ currentYear, currentMonth })
    this.loadStatistics()
  },

  showMonthPicker() {
    const years = []
    const now = new Date()
    const currentYear = now.getFullYear()
    for (let i = currentYear - 5; i <= currentYear; i++) {
      years.push(i)
    }

    wx.showActionSheet({
      itemList: years.map(y => `${y}年`),
      success: (res) => {
        const selectedYear = years[res.tapIndex]
        const months = []
        const maxMonth = selectedYear === currentYear ? now.getMonth() + 1 : 12
        for (let i = 1; i <= maxMonth; i++) {
          months.push(`${i}月`)
        }
        wx.showActionSheet({
          itemList: months,
          success: (res) => {
            this.setData({
              currentYear: selectedYear,
              currentMonth: res.tapIndex + 1
            })
            this.loadStatistics()
          }
        })
      }
    })
  },

  loadStatistics() {
    const { currentYear, currentMonth, expenseCategories } = this.data
    const targetMonth = `${currentYear}-${String(currentMonth).padStart(2, '0')}`

    const billList = this.getBillList()
    const monthBills = billList.filter(bill => bill.date.startsWith(targetMonth))

    let totalExpense = 0
    let totalIncome = 0
    const categoryMap = {}

    monthBills.forEach(bill => {
      const amount = parseFloat(bill.amount)
      if (bill.type === 'expense') {
        totalExpense += amount
        const key = bill.category
        if (!categoryMap[key]) {
          categoryMap[key] = 0
        }
        categoryMap[key] += amount
      } else {
        totalIncome += amount
      }
    })

    const balance = totalIncome - totalExpense
    const hasData = monthBills.length > 0

    const categoryStats = Object.keys(categoryMap)
      .map(name => {
        const amount = categoryMap[name]
        const percent = totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0
        const category = expenseCategories.find(c => c.name === name)
        return {
          name,
          amount: amount.toFixed(2),
          percent,
          color: category ? category.color : '#999999'
        }
      })
      .sort((a, b) => b.amount - a.amount)

    const pieGradient = this.calculatePieGradient(categoryStats, totalExpense)

    this.setData({
      totalExpense: totalExpense.toFixed(2),
      totalIncome: totalIncome.toFixed(2),
      balance: balance.toFixed(2),
      categoryStats,
      pieGradient,
      hasData
    })
  },

  calculatePieGradient(stats, total) {
    if (!stats.length || total <= 0) {
      return ''
    }

    let gradient = ''
    let startAngle = 0

    stats.forEach((stat, index) => {
      const angle = (stat.percent / 100) * 360
      const endAngle = startAngle + angle

      if (index > 0) {
        gradient += ', '
      }
      gradient += `${stat.color} ${startAngle}deg ${endAngle}deg`

      startAngle = endAngle
    })

    return gradient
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