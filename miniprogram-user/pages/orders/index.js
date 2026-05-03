const mock = require("../../utils/mock")

Page({
  data: {
    statuses: ["全部"].concat(mock.orderStatuses),
    active: "全部",
    orders: mock.orders,
    filtered: mock.orders
  },
  chooseStatus(event) {
    const active = event.currentTarget.dataset.status
    const filtered = active === "全部" ? this.data.orders : this.data.orders.filter((item) => item.status === active)
    this.setData({ active, filtered })
  },
  goDetail(event) {
    wx.navigateTo({ url: `/pages/order-detail/index?id=${event.currentTarget.dataset.id}` })
  },
  goReview() {
    wx.navigateTo({ url: "/pages/review/index" })
  }
})
