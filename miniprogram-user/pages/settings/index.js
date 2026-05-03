Page({
  data: {
    user: getApp().globalData.user,
    locationPermission: getApp().globalData.permissions.location,
    notificationPermission: getApp().globalData.permissions.notification,
    fontSize: getApp().globalData.fontSize
  },
  toggleLocation(event) {
    this.setData({ locationPermission: event.detail.value })
  },
  toggleNotification(event) {
    this.setData({ notificationPermission: event.detail.value })
  },
  changeFontSize(event) {
    const fontSize = Number(event.detail.value)
    getApp().globalData.fontSize = fontSize
    this.setData({ fontSize })
  },
  saveProfile() {
    wx.showToast({ title: "资料已保存", icon: "success" })
  }
})
