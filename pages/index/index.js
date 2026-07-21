Page({
  data: {
    balance: 0,
    income: 0,
    expense: 0,
    records: [],
    todayRecords: [],
    todayIncome: '0.00',
    todayExpense: '0.00',
    currentType: 'expense',
    currentDate: '',
    amount: '',
    displayAmount: '0.00',
    selectedCategory: '',
    remark: '',
    canSave: false,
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
    ],
    currentCategories: []
  },

  onLoad(options) {
    this.initDate()
    this.loadBills()
    this.setCurrentCategories()
  },

  onShow() {
    this.loadBills()
  },

  onReady() {
  },

  onHide() {
  },

  onUnload() {
  },

  onPullDownRefresh() {
    this.loadBills()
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
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    this.setData({
      currentDate: `${year}-${month}-${day}`
    })
  },

  setCurrentCategories() {
    const categories = this.data.currentType === 'expense' 
      ? this.data.expenseCategories 
      : this.data.incomeCategories
    this.setData({
      currentCategories: categories,
      selectedCategory: ''
    })
  },

  onTypeTap(e) {
    const type = e.currentTarget.dataset.type
    this.switchType(type)
  },

  switchType(type) {
    this.setData({
      currentType: type,
      selectedCategory: '',
      amount: '',
      displayAmount: '0.00'
    })
    this.setCurrentCategories()
    this.checkCanSave()
  },

  showDatePicker() {
    wx.showActionSheet({
      itemList: ['今天', '昨天', '前天'],
      success: (res) => {
        const now = new Date()
        let date = new Date()
        if (res.tapIndex === 1) {
          date.setDate(now.getDate() - 1)
        } else if (res.tapIndex === 2) {
          date.setDate(now.getDate() - 2)
        }
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        this.setData({
          currentDate: `${year}-${month}-${day}`
        })
      }
    })
  },

  onKeyboardTap(e) {
    const num = e.currentTarget.dataset.num
    this.inputNumber(num)
  },

  inputNumber(num) {
    let current = this.data.amount

    if (num === '.') {
      if (!current) {
        current = '0.'
      } else if (!current.includes('.')) {
        current += '.'
      }
    } else {
      if (current === '0') {
        current = num
      } else if (current.includes('.')) {
        const parts = current.split('.')
        if (parts[1].length < 2) {
          current += num
        }
      } else {
        if (current.length < 10) {
          current += num
        }
      }
    }

    this.setData({
      amount: current,
      displayAmount: this.formatAmount(current)
    })
    this.checkCanSave()
  },

  deleteNumber() {
    let current = this.data.amount
    if (current) {
      current = current.slice(0, -1)
      this.setData({
        amount: current,
        displayAmount: this.formatAmount(current)
      })
      this.checkCanSave()
    }
  },

  formatAmount(amount) {
    if (!amount) {
      return '0.00'
    }
    if (!amount.includes('.')) {
      return amount + '.00'
    }
    const parts = amount.split('.')
    if (parts[1].length === 1) {
      return amount + '0'
    }
    return amount
  },

  onCategoryTap(e) {
    const category = e.currentTarget.dataset.name
    this.selectCategory(category)
  },

  selectCategory(category) {
    this.setData({
      selectedCategory: category
    })
    this.checkCanSave()
  },

  onRemarkInput(e) {
    this.setData({
      remark: e.detail.value
    })
  },

  checkCanSave() {
    const hasAmount = this.data.amount && parseFloat(this.data.amount) > 0
    const hasCategory = this.data.selectedCategory
    this.setData({
      canSave: hasAmount && hasCategory
    })
  },

  saveBill() {
    if (!this.data.canSave) {
      return
    }

    const bill = {
      id: String(Date.now()),
      type: this.data.currentType,
      amount: parseFloat(this.data.amount).toFixed(2),
      category: this.data.selectedCategory,
      date: this.data.currentDate,
      remark: this.data.remark,
      createTime: Date.now()
    }

    const billList = this.getBillList()
    billList.unshift(bill)
    wx.setStorageSync('bill_list', billList)

    wx.showToast({
      title: '保存成功',
      icon: 'success',
      duration: 1500
    })

    this.resetForm()
    this.loadBills()
  },

  getBillList() {
    try {
      const data = wx.getStorageSync('bill_list')
      return data ? JSON.parse(JSON.stringify(data)) : []
    } catch {
      return []
    }
  },

  resetForm() {
    this.setData({
      amount: '',
      displayAmount: '0.00',
      selectedCategory: '',
      remark: '',
      canSave: false
    })
    this.initDate()
  },

  loadBills() {
    const billList = this.getBillList()
    const now = new Date()
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

    let income = 0
    let expense = 0
    let todayIncome = 0
    let todayExpense = 0

    billList.forEach(bill => {
      const billMonth = bill.date.substring(0, 7)
      if (billMonth === currentMonth) {
        const amount = parseFloat(bill.amount)
        if (bill.type === 'income') {
          income += amount
        } else {
          expense += amount
        }
      }
      if (bill.date === today) {
        const amount = parseFloat(bill.amount)
        if (bill.type === 'income') {
          todayIncome += amount
        } else {
          todayExpense += amount
        }
      }
    })

    const todayRecords = billList
      .filter(bill => bill.date === today)
      .sort((a, b) => b.createTime - a.createTime)
      .map(bill => {
        const allCategories = [...this.data.expenseCategories, ...this.data.incomeCategories]
        const category = allCategories.find(c => c.name === bill.category)
        return {
          ...bill,
          categoryColor: category ? category.color : '#999999'
        }
      })

    const recentRecords = billList.slice(0, 10).map(bill => {
      const allCategories = [...this.data.expenseCategories, ...this.data.incomeCategories]
      const category = allCategories.find(c => c.name === bill.category)
      return {
        ...bill,
        categoryColor: category ? category.color : '#999999'
      }
    })

    this.setData({
      income: income.toFixed(2),
      expense: expense.toFixed(2),
      balance: (income - expense).toFixed(2),
      todayIncome: todayIncome.toFixed(2),
      todayExpense: todayExpense.toFixed(2),
      todayRecords: todayRecords,
      records: recentRecords
    })
  },

  addExpense() {
    this.switchType('expense')
  },

  addIncome() {
    this.switchType('income')
  },

  viewRecords() {
  },

  viewAll() {
  },

  onTodayItemTap() {
  },

  touchStartX: 0,
  touchStartY: 0,
  currentSlideId: null,

  onTouchStart(e) {
    const { id } = e.currentTarget.dataset
    this.touchStartX = e.touches[0].clientX
    this.touchStartY = e.touches[0].clientY
    this.currentSlideId = id
  },

  onTouchMove(e) {
    const currentX = e.touches[0].clientX
    const diffX = this.touchStartX - currentX

    if (diffX > 0 && this.currentSlideId) {
      const offset = Math.min(diffX, 160)
      const todayRecords = this.data.todayRecords.map(item => {
        if (item.id === this.currentSlideId) {
          return { ...item, offset: -offset }
        }
        return { ...item, offset: 0 }
      })
      this.setData({ todayRecords })
    }
  },

  onTouchEnd(e) {
    const currentX = e.changedTouches[0].clientX
    const diffX = this.touchStartX - currentX

    if (this.currentSlideId) {
      const todayRecords = this.data.todayRecords.map(item => {
        if (item.id === this.currentSlideId) {
          return { ...item, offset: diffX > 80 ? -160 : 0 }
        }
        return { ...item, offset: 0 }
      })
      this.setData({ todayRecords })
    }
    this.currentSlideId = null
  },

  onDeleteTap(e) {
    const id = e.currentTarget.dataset.id
    this.deleteBill(id)
  },

  deleteBill(id) {
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条账单吗？',
      success: (res) => {
        if (res.confirm) {
          const billList = this.getBillList()
          const newBillList = billList.filter(bill => bill.id !== id)
          wx.setStorageSync('bill_list', newBillList)
          wx.showToast({
            title: '删除成功',
            icon: 'success',
            duration: 1500
          })
          this.loadBills()
        }
      }
    })
  }
})