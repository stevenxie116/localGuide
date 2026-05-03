export type AdminUiRole = 'super_admin' | 'operator';

export type AdminUser = {
  userId: string;
  nickname: string;
  avatar?: string;
  phone: string;
  account?: string;
  role: 'user';
  status: 'active' | 'disabled';
  registeredAt: string;
  realName: string;
  emergencyContact: string;
  balance: number;
  totalRecharge?: number;
  orderCount: number;
  region: string;
  tags: string[];
  score?: number;
  identity?: string;
  upperPromoter?: string;
  agentName?: string;
  distributorName?: string;
  registerSource: string;
  orders: Array<{
    orderId: string;
    serviceType: string;
    amount: number;
    status: string;
    createdAt: string;
  }>;
  recharges: Array<{
    rechargeId: string;
    amount: number;
    channel: string;
    createdAt: string;
  }>;
  complaints: Array<{
    complaintId: string;
    content: string;
    status: string;
    createdAt: string;
  }>;
  favoriteTalents: Array<{
    talentId: string;
    nickname: string;
    category: string;
  }>;
};

export type UserOperationOverview = {
  rechargePackages: RechargePackageItem[];
  memberLevels: MemberLevelItem[];
  userTags: Array<{
    tagId: string;
    tagName: string;
    tagScore: number;
    description: string;
  }>;
  purchaseRecords: Array<{
    recordId: string;
    username: string;
    purchasedLevel: string;
    membershipValidity: string;
    orderNo: string;
    orderAmount: number;
    paidAmount: number;
    paymentMethod: string;
    paidAt: string;
    paymentNo: string;
    thirdPartyTradeNo: string;
    createdAt: string;
  }>;
  membershipRecords: Array<{
    recordId: string;
    username: string;
    memberLevel: string;
    discountRate: number;
    validFrom: string;
    validTo: string;
    validStatus: 'valid' | 'expired' | 'pending';
    createdAt: string;
  }>;
};

export type RechargePackageItem = {
  packageId: string;
  packageName: string;
  amount: number;
  giftAmount: number;
  sort: number;
  status: 'enabled' | 'disabled';
  createdAt: string;
};

export type CreateRechargePackagePayload = {
  packageName: string;
  amount: number;
  giftAmount: number;
  sort: number;
  status: 'enabled' | 'disabled';
};

export type UpdateRechargePackagePayload = Partial<CreateRechargePackagePayload>;

export type MemberLevelItem = {
  levelId?: string;
  level: number | string;
  levelName: string;
  minimumRechargeAmount: number;
  minimumConsumptionAmount: number;
  purchasePrice: number;
  originalPrice: number;
  validDays: number;
  discountRatio?: number;
  discountRate?: number;
  createdAt: string;
};

export type CreateMemberLevelPayload = {
  levelName: string;
  level: number;
  minimumRechargeAmount: number;
  minimumConsumptionAmount: number;
  purchasePrice: number;
  originalPrice: number;
  validDays: number;
  discountRatio: number;
};

export type UpdateMemberLevelPayload = Partial<CreateMemberLevelPayload>;

export type AdminEscort = {
  escortId: string;
  nickname: string;
  avatar?: string;
  name: string;
  gender: 'male' | 'female';
  age: number;
  birthDate?: string;
  height?: number;
  weight?: number;
  idCardNo?: string;
  idCardPortraitImage?: string;
  idCardEmblemImage?: string;
  education?: string;
  qualificationCertificate?: string;
  introduction?: string;
  phone: string;
  serviceType: string;
  categories: string[];
  reviewStatus: 'pending' | 'approved' | 'rejected';
  onlineStatus: 'online' | 'offline';
  receivingStatus: 'open' | 'closed' | 'paused';
  accountStatus: 'active' | 'disabled';
  level: string;
  joinedAt: string;
  rating: number;
  commissionBalance: number;
  earliestBookableTimes?: Array<{
    time: string;
    available: boolean;
  }>;
  totalOrders?: number;
  totalIncome?: number;
  overtimeCount?: number;
  overtimeRate?: number;
  contractSigned?: boolean;
  sort?: number;
  recommended?: boolean;
  city?: string;
  distributorName?: string;
  agentName?: string;
  groupName?: string;
  lifePhotos?: string[];
  coverVideo?: string;
  talentVideos?: string[];
  workStartTime?: string;
  workEndTime?: string;
  boundServices?: string[];
  location?: {
    longitude: number;
    latitude: number;
    address: string;
    updatedAt: string;
  };
  identityMaterial: string;
  skillMaterial: string;
  liveMaterial: string;
  skillTags: string[];
  permission: string[];
  orders: Array<{
    orderId: string;
    userId: string;
    amount: number;
    status: string;
    createdAt: string;
  }>;
  reviews: Array<{
    reviewId: string;
    score: number;
    content: string;
    createdAt: string;
  }>;
  complaints: Array<{
    complaintId: string;
    content: string;
    status: string;
    createdAt: string;
  }>;
  withdrawals: Array<{
    withdrawalId: string;
    amount: number;
    status: string;
    createdAt: string;
  }>;
  penalties: Array<{
    penaltyId: string;
    type: string;
    reason: string;
    period: string;
    createdAt: string;
  }>;
};

export type EscortOperationOverview = {
  levelConfigs: Array<{
    level: 'V1' | 'V2' | 'V3' | 'V4' | 'V5';
    levelName: string;
    levelIcon: string;
    femaleMinPerformance: number;
    femaleMinOrders: number;
    femaleMinServiceHours: number;
    maleMinPerformance: number;
    maleMinOrders: number;
    maleMinServiceHours: number;
    commissionRate: number;
    overtimeCommissionRate: number;
  }>;
  groups: Array<{
    groupId: string;
    title: string;
    content: string;
    coverImage: string;
    talentCount: number;
    talentPrice: number;
    maleTalentPrice: number;
    displayStatus: 'visible' | 'hidden';
    createdAt: string;
    updatedAt: string;
  }>;
  locations: Array<{
    escortId: string;
    nickname: string;
    city: string;
    longitude: number;
    latitude: number;
    workStatus: 'online' | 'offline';
    address: string;
    updatedAt: string;
  }>;
};

export type MerchantManagementOverview = {
  merchants: Array<{
    merchantId: string;
    shopName: string;
    boundUser: string;
    contactPhone: string;
    balance: number;
    city: string;
    realName: string;
    workStartTime: string;
    workEndTime: string;
    businessStatus: 'open' | 'closed' | 'resting';
    virtualOrderCount: number;
    actualOrderCount: number;
    totalRevenue: number;
    commissionRate: number;
    accumulatedProfit: number;
    rating: number;
    disabled: boolean;
    loginAt: string;
  }>;
  categories: Array<{
    categoryId: string;
    name: string;
    sort: number;
    visible: boolean;
    createdAt: string;
    updatedAt: string;
  }>;
  groupDeals: Array<{
    dealId: string;
    packageInfo: string;
    merchantName: string;
    categoryName: string;
    validPeriod: string;
    useTime: string;
    maxStock: number;
    actualOrderCount: number;
    virtualOrderCount: number;
    viewCount: number;
    status: 'on_sale' | 'off_sale' | 'sold_out';
    rating: number;
    createdAt: string;
  }>;
  orderReviews: Array<{
    reviewId: string;
    userName: string;
    content: string;
    images: string[];
    orderNo: string;
    merchantName: string;
    packageName: string;
    rating: number;
    category: string;
    auditStatus: 'pending' | 'approved' | 'rejected';
    rejectReason: string;
    createdAt: string;
  }>;
};

export type TalentCategory = {
  categoryId: string;
  name: string;
  admissionStandard: string;
  enabled: boolean;
};

export type AdminOrder = {
  orderId: string;
  userId: string;
  userName: string;
  userPhone: string;
  escortId: string;
  escortName: string;
  escortPhone: string;
  serviceType: string;
  serviceContent: string;
  status:
    | 'pending_assignment'
    | 'pending_start'
    | 'pending_departure'
    | 'pending_arrival'
    | 'pending_service'
    | 'in_progress'
    | 'accepted'
    | 'completed'
    | 'cancelled'
    | 'refused'
    | 'dispute'
    | 'exception';
  amount: number;
  actualAmount?: number;
  serviceFee?: number;
  userBalance?: number;
  escortBalance?: number;
  vehicleFee?: number;
  distanceKm?: number;
  paymentMethod?: string;
  paymentStatus?: 'unpaid' | 'paid';
  cancellationStatus?: 'none' | 'cancelled';
  abnormalStatus?: 'normal' | 'abnormal';
  transactionNo?: string;
  refundNo?: string;
  refundStatus?: 'none' | 'pending' | 'refunded';
  trafficFee?: number;
  memberDiscountAmount?: number;
  memberDiscountRate?: number;
  couponStatus?: 'unused' | 'used';
  couponAmount?: number;
  appointmentStartAt?: string;
  appointmentEndAt?: string;
  appointmentDate?: string;
  appointmentTime?: string;
  address?: string;
  doorNo?: string;
  contactPhone?: string;
  longitude?: number;
  latitude?: number;
  merchantName?: string;
  productImage?: string;
  quantity?: number;
  durationMinutes?: number;
  refundAmount: number;
  compensationAmount: number;
  paymentNo: string;
  paidAt: string;
  createdAt: string;
  scheduledAt: string;
  assignedAt?: string;
  completedAt?: string;
  region: string;
  source: string;
  repeatUser: boolean;
  cancelReason?: string;
  exceptionType?: 'timeout_unaccepted' | 'service_interrupted' | 'ended_early';
  dispatchHistory: Array<{
    operator: string;
    action: string;
    fromEscort?: string;
    toEscort?: string;
    reason: string;
    createdAt: string;
  }>;
  chatRecords: Array<{
    sender: 'user' | 'escort' | 'system';
    content: string;
    createdAt: string;
  }>;
  paymentFlows: Array<{
    flowId: string;
    type: 'pay' | 'refund' | 'deduct' | 'compensate';
    amount: number;
    status: string;
    createdAt: string;
  }>;
  evidence: Array<{
    side: 'user' | 'escort';
    material: string;
    submittedAt: string;
  }>;
  arbitration?: {
    responsibility: 'user' | 'escort' | 'platform' | 'shared';
    result: string;
    operator: string;
    handledAt: string;
  };
};

export type ServiceOrderOverview = {
  summaryCards: Array<{
    key: string;
    label: string;
    value: number;
    description: string;
    tone: 'violet' | 'green' | 'orange' | 'blue';
  }>;
  statusTabs: Array<{
    status: string;
    label: string;
    count: number;
  }>;
};

export type ActivityOrderOverview = {
  statusTabs: Array<{
    status: string;
    label: string;
  }>;
  orders: Array<{
    orderNo: string;
    paymentNo: string;
    activityTitle: string;
    activityImage: string;
    participantCount: number;
    activityTime: string;
    unitPrice: number;
    orderAmount: number;
    paidAmount: number;
    userName: string;
    userGender: 'male' | 'female';
    userAvatar: string;
    wechatNo: string;
    orderStatus: 'pending_pay' | 'pending_start' | 'in_progress' | 'ended' | 'cancelled';
    paymentMethod: string;
    paymentStatus: 'paid' | 'offline_paid' | 'unpaid';
    verificationCode: string;
    verificationStatus: 'verified' | 'unverified';
    createdAt: string;
  }>;
};

export type OrderStats = {
  period: 'day' | 'week' | 'month';
  orderCount: number;
  gmv: number;
  averageOrderValue: number;
  repeatRate: number;
};

export type AdminReview = {
  reviewId: string;
  orderId: string;
  userId: string;
  escortId: string;
  score: number;
  content: string;
  createdAt: string;
};

export type AdminComplaint = {
  complaintId: string;
  orderId: string;
  userId: string;
  status: 'pending' | 'processing' | 'resolved';
  content: string;
  createdAt: string;
};

export type AuditDecision = 'pending' | 'approved' | 'rejected' | 'blocked';

export type MediaAuditItem = {
  auditId: string;
  userId: string;
  userRole: 'user' | 'escort';
  uploadType: 'avatar' | 'album';
  imageUrl: string;
  aiRiskLevel: 'low' | 'medium' | 'high';
  aiSuggestion: string;
  status: AuditDecision;
  reason: string;
  uploadedAt: string;
};

export type TextAuditItem = {
  auditId: string;
  targetType: 'nickname' | 'signature' | 'service_intro';
  ownerId: string;
  content: string;
  hitWords: string[];
  riskType: 'sensitive_word' | 'contact_redirect' | 'advertising';
  status: AuditDecision;
  submittedAt: string;
};

export type ChatMonitorItem = {
  alertId: string;
  orderId: string;
  userId: string;
  escortId: string;
  message: string;
  hitWords: string[];
  riskLevel: 'low' | 'medium' | 'high';
  status: 'unhandled' | 'processing' | 'handled';
  triggeredAt: string;
};

export type ReviewAuditItem = {
  reviewId: string;
  orderId: string;
  userId: string;
  escortId: string;
  score: number;
  content: string;
  riskType: 'malicious_bad_review' | 'advertising' | 'pornographic' | 'normal';
  status: AuditDecision;
  createdAt: string;
};

export type ReportCase = {
  reportId: string;
  reporterId: string;
  targetId: string;
  category: 'harassment' | 'fraud' | 'pornographic' | 'service_mismatch';
  content: string;
  status: 'pending' | 'processing' | 'resolved';
  result: string;
  createdAt: string;
};

export type AuditRuleConfig = {
  ruleId: string;
  name: string;
  type: 'keyword' | 'image_threshold' | 'auto_block';
  value: string;
  enabled: boolean;
  updatedAt: string;
};

export type MarketingBanner = {
  bannerId: string;
  title: string;
  position: 'home_carousel' | 'recommend_slot' | 'popup';
  imageUrl: string;
  jumpUrl: string;
  startAt: string;
  endAt: string;
  status: 'draft' | 'online' | 'offline';
};

export type MarketingActivity = {
  activityId: string;
  name: string;
  type: 'limited_discount' | 'full_reduction' | 'first_order';
  condition: string;
  displayScope: string;
  startAt: string;
  endAt: string;
  status: 'draft' | 'running' | 'ended';
};

export type MarketingCoupon = {
  couponId: string;
  name: string;
  amount: number;
  threshold: number;
  targetGroup: 'new_user' | 'silent_user' | 'high_value_user' | 'all';
  issuedCount: number;
  usedCount: number;
  status: 'active' | 'voided';
};

export type MarketingPush = {
  pushId: string;
  channel: 'app' | 'sms' | 'inbox';
  title: string;
  content: string;
  triggerCondition: string;
  targetGroup: string;
  status: 'draft' | 'scheduled' | 'sent';
};

export type ReferralRule = {
  ruleId: string;
  rewardType: 'cash' | 'coupon' | 'points';
  inviterReward: string;
  inviteeReward: string;
  condition: string;
  enabled: boolean;
};

export type PointsRule = {
  ruleId: string;
  scene: string;
  points: number;
  limit: string;
  enabled: boolean;
};

export type PointsReward = {
  rewardId: string;
  name: string;
  pointsCost: number;
  rewardType: 'coupon' | 'service' | 'goods';
  stock: number;
  enabled: boolean;
};

export type AnalyticsOverview = {
  realtime: {
    registeredUsers: number;
    activeUsers: number;
    orderCount: number;
    gmv: number;
    onlineEscorts: number;
  };
  userGrowth: Array<{
    date: string;
    newUsers: number;
    activeUsers: number;
    retentionRate: number;
    ltv: number;
  }>;
  userRegions: Array<{
    region: string;
    users: number;
    percentage: number;
  }>;
  deviceDistribution: Array<{
    device: string;
    users: number;
    percentage: number;
  }>;
  escortAnalysis: Array<{
    date: string;
    newEscorts: number;
    activeEscorts: number;
    avgOrders: number;
    avgIncome: number;
  }>;
  incomeDistribution: Array<{
    range: string;
    count: number;
  }>;
  funnel: Array<{
    step: 'browse' | 'order' | 'pay' | 'complete';
    label: string;
    count: number;
    conversionRate: number;
  }>;
  heatmap: Array<{
    region: string;
    demand: number;
    supply: number;
    heat: 'low' | 'medium' | 'high';
  }>;
  reportDimensions: string[];
  reportMetrics: string[];
};

export type SystemConfigOverview = {
  baseParameters: {
    platformName: string;
    customerServicePhone: string;
    defaultCommissionRate: number;
    minimumWithdrawalAmount: number;
    withdrawalReviewThreshold: number;
    orderAutoCancelMinutes: number;
  };
  cityAreas: Array<{
    cityCode: string;
    cityName: string;
    enabled: boolean;
    areas: Array<{
      areaName: string;
      enabled: boolean;
    }>;
    hotPlaceTags: string[];
  }>;
  serviceCategories: Array<{
    categoryId: string;
    name: string;
    icon: string;
    sort: number;
    status: 'enabled' | 'disabled';
    children: Array<{
      categoryId: string;
      name: string;
      icon: string;
      sort: number;
      status: 'enabled' | 'disabled';
    }>;
  }>;
  skillTags: Array<{
    group: string;
    tags: string[];
  }>;
  priceStrategies: Array<{
    strategyId: string;
    name: string;
    timeRange: string;
    coefficient: number;
    minimumPrice: number;
    maximumPrice: number;
    status: 'enabled' | 'disabled';
  }>;
  agreementTemplates: Array<{
    templateId: string;
    name: string;
    version: string;
    status: 'published' | 'draft';
    updatedAt: string;
    summary: string;
  }>;
};

export type SupportOverview = {
  tickets: Array<{
    ticketId: string;
    userId: string;
    userName: string;
    title: string;
    category: 'order' | 'payment' | 'complaint' | 'account' | 'other';
    priority: 'low' | 'medium' | 'high' | 'urgent';
    status: 'unassigned' | 'processing' | 'pending_user' | 'resolved' | 'closed';
    assignee: string;
    createdAt: string;
    lastUpdatedAt: string;
    description: string;
  }>;
  onlineChats: Array<{
    chatId: string;
    userName: string;
    source: 'app' | 'mini_program' | 'web';
    status: 'waiting' | 'serving' | 'ended';
    assignee: string;
    waitSeconds: number;
    startedAt: string;
    latestMessage: string;
  }>;
  faqs: Array<{
    faqId: string;
    category: string;
    question: string;
    answer: string;
    enabled: boolean;
    hitCount: number;
    updatedAt: string;
  }>;
  performance: Array<{
    agentId: string;
    agentName: string;
    handledTickets: number;
    averageResponseSeconds: number;
    resolutionRate: number;
    satisfactionScore: number;
  }>;
  sessions: Array<{
    sessionId: string;
    userName: string;
    agentName: string;
    channel: 'IM' | 'phone' | 'ticket';
    keywordTags: string[];
    qualityStatus: 'unchecked' | 'passed' | 'flagged';
    startedAt: string;
    durationMinutes: number;
    summary: string;
  }>;
};

export type BusinessDashboardOverview = {
  metrics: Array<{
    key: string;
    label: string;
    value: number;
    todayIncrease: number;
    icon: 'sales' | 'orders' | 'talents' | 'users' | 'distribution' | 'agents';
    tone: 'orange' | 'blue' | 'violet' | 'red';
  }>;
  comprehensiveTrend: Array<{
    date: string;
    users: number;
    talents: number;
    distributors: number;
  }>;
  salesTrend: Array<{
    date: string;
    amount: number;
  }>;
  serviceStats: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  cityDistribution: Array<{
    city: string;
    x: number;
    y: number;
    value: number;
  }>;
  orderStats: Array<{
    weekday: string;
    count: number;
  }>;
};

export type ServiceConfigItem = {
  key: string;
  label: string;
  value: string;
};

export type DictionaryItem = {
  key: string;
  label: string;
  value: string;
};

export type MessageTemplateItem = {
  key: string;
  label: string;
  content: string;
};

export type AdminAccount = {
  username: string;
  role: AdminUiRole;
  status: 'active' | 'disabled';
};
