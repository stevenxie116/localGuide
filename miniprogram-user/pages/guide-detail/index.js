const mock = require("../../utils/mock")

Page({
  data: {
    guide: mock.guides[0],
    services: mock.services.slice(0, 4),
    reviews: mock.reviews
  },
  onLoad(options) {
    const guide = mock.guides.find((item) => item.id === options.id) || mock.guides[0]
    this.setData({ guide })
  },
  goBooking() {
    wx.navigateTo({ url: "/pages/booking/index" })
  }
})
