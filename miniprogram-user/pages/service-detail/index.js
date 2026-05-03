const mock = require("../../utils/mock")

Page({
  data: {
    service: mock.services[0],
    guides: mock.guides,
    reviews: mock.reviews,
    favorited: false
  },
  onLoad(options) {
    const service = mock.services.find((item) => item.id === options.id) || mock.services[0]
    this.setData({ service })
  },
  toggleFavorite() {
    this.setData({ favorited: !this.data.favorited })
    wx.showToast({ title: this.data.favorited ? "已收藏" : "已取消收藏", icon: "none" })
  },
  goBooking() {
    wx.navigateTo({ url: `/pages/booking/index?serviceId=${this.data.service.id}` })
  },
  goGuide(event) {
    wx.navigateTo({ url: `/pages/guide-detail/index?id=${event.currentTarget.dataset.id}` })
  }
})
