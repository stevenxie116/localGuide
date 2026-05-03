const mock = require("../../utils/mock")

Page({
  data: {
    navButtons: mock.navButtons,
    services: mock.services.slice(0, 4),
    guides: mock.guides,
    notifications: mock.notifications.slice(0, 2),
    keyword: ""
  },
  onSearchInput(event) {
    this.setData({ keyword: event.detail.value })
  },
  goServices(event) {
    const category = event.currentTarget.dataset.category || ""
    wx.navigateTo({ url: `/pages/services/index?category=${category}` })
  },
  goServiceDetail(event) {
    wx.navigateTo({ url: `/pages/service-detail/index?id=${event.currentTarget.dataset.id}` })
  },
  goGuideDetail(event) {
    wx.navigateTo({ url: `/pages/guide-detail/index?id=${event.currentTarget.dataset.id}` })
  },
  goBooking(event) {
    wx.navigateTo({ url: `/pages/booking/index?serviceId=${event.currentTarget.dataset.id}` })
  },
  goEmergency() {
    wx.navigateTo({ url: "/pages/emergency/index" })
  },
  goMessages() {
    wx.navigateTo({ url: "/pages/messages/index" })
  }
})
