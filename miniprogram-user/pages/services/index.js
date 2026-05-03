const mock = require("../../utils/mock")

Page({
  data: {
    categories: [{ id: "", name: "全部" }].concat(mock.categories),
    activeCategory: "",
    keyword: "",
    services: mock.services,
    filtered: mock.services
  },
  onLoad(options) {
    const activeCategory = options.category || ""
    this.setData({ activeCategory }, () => this.applyFilters())
  },
  onKeyword(event) {
    this.setData({ keyword: event.detail.value }, () => this.applyFilters())
  },
  chooseCategory(event) {
    this.setData({ activeCategory: event.currentTarget.dataset.id }, () => this.applyFilters())
  },
  applyFilters() {
    const keyword = this.data.keyword.trim()
    const activeCategory = this.data.activeCategory
    const filtered = this.data.services.filter((item) => {
      const matchCategory = !activeCategory || item.categoryId === activeCategory
      const matchKeyword = !keyword || `${item.name}${item.category}${item.level}${item.crowd}`.includes(keyword)
      return matchCategory && matchKeyword
    })
    this.setData({ filtered })
  },
  goDetail(event) {
    wx.navigateTo({ url: `/pages/service-detail/index?id=${event.currentTarget.dataset.id}` })
  }
})
