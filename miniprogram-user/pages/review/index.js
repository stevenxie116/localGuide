Page({
  data: {
    score: 5,
    scores: [
      { value: 1, active: true },
      { value: 2, active: true },
      { value: 3, active: true },
      { value: 4, active: true },
      { value: 5, active: true }
    ],
    tags: [
      { name: "服务态度好", active: true },
      { name: "专业水平高", active: false },
      { name: "服务质量稳定", active: false },
      { name: "对老人有耐心", active: false }
    ],
    complaint: ""
  },
  chooseScore(event) {
    const score = Number(event.currentTarget.dataset.score)
    this.setData({
      score,
      scores: this.data.scores.map((item) => ({ ...item, active: item.value <= score }))
    })
  },
  toggleTag(event) {
    const name = event.currentTarget.dataset.tag
    this.setData({
      tags: this.data.tags.map((item) => item.name === name ? { ...item, active: !item.active } : item)
    })
  },
  onComplaint(event) {
    this.setData({ complaint: event.detail.value })
  },
  submitReview() {
    wx.showToast({ title: "反馈已提交", icon: "success" })
  }
})
