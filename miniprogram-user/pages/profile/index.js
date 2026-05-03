const mock = require("../../utils/mock")

Page({
  data: {
    user: getApp().globalData.user,
    contacts: mock.emergencyContacts,
    vipBenefits: mock.vipBenefits,
    favorites: mock.services.slice(0, 3),
    favoritesCount: 3
  },
  goSettings() {
    wx.navigateTo({ url: "/pages/settings/index" })
  },
  goMessages() {
    wx.navigateTo({ url: "/pages/messages/index" })
  },
  goReview() {
    wx.navigateTo({ url: "/pages/review/index" })
  }
})
