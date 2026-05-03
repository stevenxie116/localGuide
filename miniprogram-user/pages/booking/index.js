const mock = require("../../utils/mock")

Page({
  data: {
    service: mock.services[0],
    guides: mock.guides,
    guideIndex: 0,
    people: 1,
    date: "2026-05-02",
    time: "09:30",
    needs: "",
    childAge: "",
    accessibility: false
  },
  onLoad(options) {
    const service = mock.services.find((item) => item.id === options.serviceId) || mock.services[0]
    this.setData({ service })
  },
  chooseGuide(event) {
    this.setData({ guideIndex: Number(event.detail.value) })
  },
  chooseDate(event) {
    this.setData({ date: event.detail.value })
  },
  chooseTime(event) {
    this.setData({ time: event.detail.value })
  },
  changePeople(event) {
    const next = Math.max(1, Math.min(10, this.data.people + Number(event.currentTarget.dataset.delta)))
    this.setData({ people: next })
  },
  toggleAccessibility(event) {
    this.setData({ accessibility: event.detail.value })
  },
  onNeeds(event) {
    this.setData({ needs: event.detail.value })
  },
  onChildAge(event) {
    this.setData({ childAge: event.detail.value })
  },
  submitOrder() {
    wx.showToast({ title: "订单已提交", icon: "success" })
    setTimeout(() => wx.switchTab({ url: "/pages/orders/index" }), 700)
  }
})
