const mock = require("../../utils/mock")

Page({
  data: {
    contacts: mock.emergencyContacts,
    sharing: true,
    feedback: ""
  },
  callEmergency() {
    wx.showModal({
      title: "紧急呼叫",
      content: "已同步平台后台、地陪和紧急联系人信息。",
      showCancel: false
    })
  },
  toggleSharing(event) {
    this.setData({ sharing: event.detail.value })
  },
  onFeedback(event) {
    this.setData({ feedback: event.detail.value })
  },
  submitFeedback() {
    wx.showToast({ title: "应急反馈已提交", icon: "success" })
  }
})
