const mock = require("../../utils/mock")

Page({
  data: {
    order: mock.orders[0]
  },
  onLoad(options) {
    const order = mock.orders.find((item) => item.id === options.id) || mock.orders[0]
    this.setData({ order })
  },
  showAction(event) {
    wx.showToast({ title: event.currentTarget.dataset.title, icon: "none" })
  },
  goEmergency() {
    wx.navigateTo({ url: "/pages/emergency/index" })
  },
  goReview() {
    wx.navigateTo({ url: "/pages/review/index" })
  }
})
