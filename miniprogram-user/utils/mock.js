const navButtons = [
  { id: "business", name: "商务接待", icon: "💼", gradient: "linear-gradient(135deg, #ff7a7a, #ff5252)" },
  { id: "karaoke", name: "唱歌微醺", icon: "🎤", gradient: "linear-gradient(135deg, #ffb74d, #ff9800)" },
  { id: "hobby", name: "兴趣搭子", icon: "🎯", gradient: "linear-gradient(135deg, #4fc3f7, #0086f6)" },
  { id: "custom", name: "其他/定制", icon: "✨", gradient: "linear-gradient(135deg, #ba68c8, #8e24aa)" }
]

const categories = [
  { id: "classic", name: "经典基础型", desc: "城市漫游、景区讲解、交通接驳", color: "green" },
  { id: "theme", name: "兴趣主题型", desc: "美食、摄影、非遗、运动路线", color: "orange" },
  { id: "group", name: "客群专属型", desc: "银发、亲子、商务、外宾服务", color: "blue" },
  { id: "special", name: "应急与特色型", desc: "夜间护送、临时陪办、应急协助", color: "red" }
]

const services = [
  { id: "s1", categoryId: "classic", category: "经典基础型", name: "城市经典半日游", duration: "4小时", price: 299, level: "金牌地陪", crowd: "首次到访", rating: 4.9, orders: 526, media: "图文", desc: "覆盖核心地标、历史街区和本地生活体验，适合第一次了解城市。", tags: ["景点讲解", "拍照路线", "公共交通"] },
  { id: "s2", categoryId: "classic", category: "经典基础型", name: "热门景区深度讲解", duration: "3小时", price: 239, level: "认证讲解", crowd: "家庭出游", rating: 4.8, orders: 418, media: "短视频", desc: "提前规划入园动线，减少排队和重复步行。", tags: ["景区动线", "文化讲解", "避峰建议"] },
  { id: "s3", categoryId: "classic", category: "经典基础型", name: "车站机场接送陪同", duration: "2小时", price: 169, level: "银牌地陪", crowd: "差旅用户", rating: 4.7, orders: 302, media: "图文", desc: "协助行李、换乘、入住路线确认，适配夜间抵达。", tags: ["接送站", "入住协助", "路线确认"] },
  { id: "s4", categoryId: "theme", category: "兴趣主题型", name: "老街美食探店", duration: "5小时", price: 399, level: "金牌地陪", crowd: "美食爱好者", rating: 4.9, orders: 612, media: "短视频", desc: "本地人带路，串联小吃、老字号和隐藏店铺。", tags: ["美食路线", "避坑推荐", "小众店铺"] },
  { id: "s5", categoryId: "theme", category: "兴趣主题型", name: "城市摄影路线", duration: "4小时", price: 359, level: "摄影认证", crowd: "年轻用户", rating: 4.8, orders: 284, media: "图文", desc: "按光线和机位规划路线，协助拍摄城市纪念照。", tags: ["机位推荐", "夜景", "人像协助"] },
  { id: "s6", categoryId: "theme", category: "兴趣主题型", name: "非遗手作体验", duration: "3小时", price: 329, level: "主题达人", crowd: "亲子用户", rating: 4.7, orders: 198, media: "短视频", desc: "预约非遗体验点，陪同完成手作和文化介绍。", tags: ["亲子友好", "非遗体验", "材料预约"] },
  { id: "s7", categoryId: "group", category: "客群专属型", name: "银发慢游陪伴", duration: "6小时", price: 459, level: "银发专属", crowd: "银发用户", rating: 5.0, orders: 336, media: "图文", desc: "低强度动线、休息点规划、无障碍需求提醒和用药时间提示。", tags: ["无障碍", "慢节奏", "紧急联系人"] },
  { id: "s8", categoryId: "group", category: "客群专属型", name: "亲子研学陪同", duration: "5小时", price: 429, level: "亲子认证", crowd: "亲子家庭", rating: 4.8, orders: 251, media: "短视频", desc: "根据儿童年龄安排博物馆、自然观察和轻互动任务。", tags: ["儿童年龄", "研学手册", "安全看护"] },
  { id: "s9", categoryId: "group", category: "客群专属型", name: "商务接待陪访", duration: "4小时", price: 499, level: "商务认证", crowd: "商务客群", rating: 4.7, orders: 176, media: "图文", desc: "协助会议接待、城市介绍、餐厅安排和礼仪提醒。", tags: ["商务礼仪", "餐厅安排", "双语可选"] },
  { id: "s10", categoryId: "special", category: "应急与特色型", name: "夜间安全护送", duration: "2小时", price: 219, level: "安全认证", crowd: "夜间出行", rating: 4.9, orders: 467, media: "短视频", desc: "开启位置共享，地陪实时到达，支持同步紧急联系人。", tags: ["位置共享", "夜间护送", "紧急呼叫"] }
]

const guides = [
  { id: "g1", name: "王晓晨", initial: "王", level: "金牌地陪", rating: 4.9, orders: 526, skills: ["城市讲解", "摄影路线", "英语沟通"], certifications: ["实名认证", "急救培训", "服务规范认证"], certificationCount: 3, intro: "熟悉城市历史街区和美食路线，擅长为首次到访用户压缩无效步行。" },
  { id: "g2", name: "李安娜", initial: "李", level: "银发专属", rating: 5.0, orders: 336, skills: ["无障碍路线", "慢游陪伴", "应急协助"], certifications: ["实名认证", "养老陪护基础", "急救培训"], certificationCount: 3, intro: "重点服务银发用户，能处理轮椅通行、休息点和夜间护送安排。" },
  { id: "g3", name: "陈子航", initial: "陈", level: "亲子认证", rating: 4.8, orders: 251, skills: ["亲子研学", "博物馆路线", "儿童沟通"], certifications: ["实名认证", "亲子服务认证"], certificationCount: 2, intro: "擅长根据儿童年龄设计轻任务，让家庭行程更顺畅。" }
]

const orderStatuses = ["待支付", "待接单", "待服务", "服务中", "已完成", "已取消", "退款中"]

const orders = [
  { id: "o1", serviceId: "s10", serviceName: "夜间安全护送", guideName: "李安娜", status: "服务中", time: "2026-05-02 21:00", amount: 219, overtime: 30, refund: 0, progress: ["地陪已出发", "已开启位置共享", "服务中"] },
  { id: "o2", serviceId: "s7", serviceName: "银发慢游陪伴", guideName: "李安娜", status: "待服务", time: "2026-05-04 09:30", amount: 459, overtime: 0, refund: 0, progress: ["订单已支付", "地陪已确认", "等待服务开始"] },
  { id: "o3", serviceId: "s4", serviceName: "老街美食探店", guideName: "王晓晨", status: "待支付", time: "2026-05-06 15:00", amount: 399, overtime: 0, refund: 0, progress: ["订单已提交", "等待微信支付"] },
  { id: "o4", serviceId: "s1", serviceName: "城市经典半日游", guideName: "王晓晨", status: "已完成", time: "2026-04-26 10:00", amount: 299, overtime: 45, refund: 0, progress: ["服务完成", "超时计费已支付", "待服务评价"] },
  { id: "o5", serviceId: "s8", serviceName: "亲子研学陪同", guideName: "陈子航", status: "退款中", time: "2026-04-25 13:30", amount: 429, overtime: 0, refund: 429, progress: ["用户申请退款", "平台审核中"] }
]

const notifications = [
  { id: "n1", type: "订单状态通知", title: "夜间安全护送正在服务中", desc: "地陪已开启实时位置共享。" },
  { id: "n2", type: "服务提醒", title: "银发慢游陪伴明日开始", desc: "请确认紧急联系人和无障碍需求。" },
  { id: "n3", type: "应急响应反馈", title: "应急反馈已受理", desc: "平台客服将在10分钟内跟进。" },
  { id: "n4", type: "活动推广", title: "VIP本周优先预订权益", desc: "热门地陪可提前48小时预约。" }
]

const reviews = [
  { id: "r1", user: "赵先生", score: 5, content: "地陪对老人很有耐心，路线安排稳妥，休息点也提前确认。" },
  { id: "r2", user: "周女士", score: 5, content: "夜间护送很安心，位置共享给家人后反馈很及时。" }
]

const emergencyContacts = [
  { name: "林先生", relation: "家属", phone: "139****6688" },
  { name: "周女士", relation: "朋友", phone: "136****7788" }
]

const vipBenefits = ["优先预订", "优惠折扣", "专属客服", "应急响应优先"]

module.exports = {
  navButtons,
  categories,
  services,
  guides,
  orderStatuses,
  orders,
  notifications,
  reviews,
  emergencyContacts,
  vipBenefits
}
