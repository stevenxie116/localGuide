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
  userTags: UserTagItem[];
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

export type RechargePackageList = {
  packages: RechargePackageItem[];
};

export type CreateRechargePackagePayload = {
  packageName: string;
  amount: number;
  giftAmount: number;
  sort: number;
  status: 'enabled' | 'disabled';
};

export type UpdateRechargePackagePayload = Partial<CreateRechargePackagePayload>;

export type RechargePackageDeleteResult = {
  deleted: true;
};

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

export type MemberLevelDeleteResult = {
  deleted: true;
};

export type UserTagItem = {
  tagId: string;
  tagName: string;
  description: string;
  tagScore: number;
  createdAt?: string;
  updatedAt?: string;
};

export type UserTagList = {
  tags: UserTagItem[];
};

export type UserTagQuery = {
  tagName?: string;
};

export type CreateUserTagPayload = {
  tagName: string;
  description: string;
  tagScore: number;
};

export type UpdateUserTagPayload = Partial<CreateUserTagPayload>;

export type UserTagDeleteResult = {
  deleted: true;
};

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

export type ServiceReviewAuditStatus = '' | 'pending' | 'approved' | 'rejected';
export type ServiceReviewType = '' | 'user_to_escort' | 'escort_to_user';

export type ServiceReviewQuery = {
  userKeyword?: string;
  escortKeyword?: string;
  reviewType?: ServiceReviewType;
  auditStatus?: ServiceReviewAuditStatus;
};

export type ServiceReviewItem = {
  reviewId: string;
  order: {
    orderId: string;
    orderNo: string;
    serviceName: string;
    serviceImage: string;
    servicePrice: number;
    durationMinutes: number;
    quantity: number;
    orderedAt: string;
  };
  escort: {
    escortId?: string;
    nickname: string;
    avatar: string;
    gender: 'male' | 'female';
    age?: number;
  };
  user: {
    userId?: string;
    nickname: string;
    avatar: string;
    gender: 'male' | 'female';
  };
  tags: string[];
  content: string;
  score: number;
  reviewType: Exclude<ServiceReviewType, ''>;
  auditStatus: Exclude<ServiceReviewAuditStatus, ''>;
  virtual: boolean;
  rejectReason: string;
  createdAt: string;
  updatedAt: string;
};

export type ServiceReviewOverview = {
  statusTabs: Array<{
    status: ServiceReviewAuditStatus;
    label: string;
    count: number;
  }>;
  reviews: ServiceReviewItem[];
};

export type CreateVirtualServiceReviewPayload = {
  orderNo: string;
  serviceName: string;
  escortName: string;
  userName: string;
  reviewType: Exclude<ServiceReviewType, ''>;
  score: number;
  content: string;
  tags?: string[];
};

export type ServiceReviewAuditPayload = {
  auditStatus: 'approved' | 'rejected';
  rejectReason?: string;
};

export type ServiceReviewDeleteResult = {
  deleted: true;
};

export type ServiceReviewTagQuery = {
  tagName?: string;
};

export type ServiceReviewTagItem = {
  tagId: string;
  tagName: string;
  sort: number;
  enabled: boolean;
  reviewType: Exclude<ServiceReviewType, ''>;
  createdAt: string;
  updatedAt: string;
};

export type ServiceReviewTagList = {
  tags: ServiceReviewTagItem[];
};

export type CreateServiceReviewTagPayload = {
  tagName: string;
  sort: number;
  enabled: boolean;
  reviewType: Exclude<ServiceReviewType, ''>;
};

export type UpdateServiceReviewTagPayload = Partial<CreateServiceReviewTagPayload>;

export type ServiceReviewTagDeleteResult = {
  deleted: true;
};

export type UrgeRecordQuery = {
  orderNo?: string;
};

export type UrgeRecordPerson = {
  userId?: string;
  escortId?: string;
  nickname: string;
  avatar: string;
  gender: 'male' | 'female' | 'unknown';
  age?: number;
};

export type UrgeRecordItem = {
  urgeRecordId: string;
  orderId: string;
  orderNo: string;
  user: UrgeRecordPerson;
  escort: UrgeRecordPerson;
  scheduledAt: string;
  urgedAt: string;
  createdAt: string;
  updatedAt: string;
};

export type RewardRecordQuery = {
  sourceOrderNo?: string;
  userKeyword?: string;
  escortKeyword?: string;
  rewardedFrom?: string;
  rewardedTo?: string;
};

export type RewardRecordUser = {
  userId?: string;
  nickname: string;
  avatar: string;
  gender: 'male' | 'female' | 'unknown';
  phone: string;
};

export type RewardRecordEscort = {
  escortId?: string;
  nickname: string;
  avatar: string;
  gender: 'male' | 'female' | 'unknown';
  age?: number;
};

export type RewardRecordItem = {
  rewardRecordId: string;
  rewardType: 'order_reward';
  rewardTypeLabel: string;
  sourceOrderId: string;
  sourceOrderNo: string;
  user: RewardRecordUser;
  escort: RewardRecordEscort;
  rewardAmount: number;
  paymentMethod: 'balance' | 'wechat' | 'alipay';
  escortIncome: number;
  escortAgentRate: number;
  escortAgentIncome: number;
  userAgentRate: number;
  userAgentIncome: number;
  platformRate: number;
  platformIncome: number;
  thirdPartyTradeNo: string;
  rewardedAt: string;
  createdAt: string;
  updatedAt: string;
};

export type ItineraryRecordQuery = {
  orderNo?: string;
  escortKeyword?: string;
};

export type ItineraryRecordUser = {
  userId?: string;
  nickname: string;
  avatar: string;
  gender: 'male' | 'female' | 'unknown';
};

export type ItineraryRecordLocation = {
  phone: string;
  address: string;
  entrance?: string;
  longitude?: number;
  latitude?: number;
};

export type ItineraryRecordEscort = {
  escortId?: string;
  nickname: string;
  avatar: string;
  gender: 'male' | 'female' | 'unknown';
  age?: number;
};

export type ItineraryRecordItem = {
  itineraryRecordId: string;
  orderId: string;
  orderNo: string;
  user: ItineraryRecordUser;
  destination: ItineraryRecordLocation;
  escort: ItineraryRecordEscort;
  escortAddress: ItineraryRecordLocation;
  vehicleFee: number;
  distanceKm: number;
  acceptedAt: string;
  departedAt: string;
  arrivedAt: string;
  serviceStartedAt: string;
  createdAt: string;
  updatedAt: string;
};

export type DynamicPostAuditStatus = '' | 'pending' | 'approved' | 'rejected';
export type DynamicPostType = '' | 'video' | 'image_text';
export type DynamicPostDataType = '' | 'live' | 'daily';

export type DynamicPostQuery = {
  dynamicType?: DynamicPostType;
  dataType?: DynamicPostDataType;
  auditStatus?: DynamicPostAuditStatus;
};

export type DynamicPostAuthor = {
  escortId?: string;
  nickname: string;
  avatar: string;
  gender: 'male' | 'female' | 'unknown';
  age?: number;
};

export type DynamicPostItem = {
  postId: string;
  author: DynamicPostAuthor;
  content: string;
  mediaUrl: string;
  coverUrl: string;
  longitude: number;
  latitude: number;
  address: string;
  viewCount: number;
  likeCount: number;
  recommended: boolean;
  dataType: Exclude<DynamicPostDataType, ''>;
  auditStatus: Exclude<DynamicPostAuditStatus, ''>;
  dynamicType: Exclude<DynamicPostType, ''>;
  virtual: boolean;
  rejectReason: string;
  createdAt: string;
  updatedAt: string;
};

export type DynamicPostOverview = {
  statusTabs: Array<{
    status: DynamicPostAuditStatus;
    label: string;
    count: number;
  }>;
  posts: DynamicPostItem[];
};

export type CreateVirtualDynamicPostPayload = {
  authorName: string;
  content: string;
  dynamicType: Exclude<DynamicPostType, ''>;
  dataType: Exclude<DynamicPostDataType, ''>;
  mediaUrl: string;
  coverUrl?: string;
  longitude: number;
  latitude: number;
  address: string;
  viewCount: number;
};

export type DynamicPostAuditPayload = {
  auditStatus: 'approved' | 'rejected';
  rejectReason?: string;
};

export type ToggleDynamicPostRecommendPayload = {
  recommended: boolean;
};

export type DynamicPostDeleteResult = {
  deleted: true;
};

export type BrowsingRecordQuery = {
  userKeyword?: string;
};

export type BrowsingRecordUser = {
  userId?: string;
  nickname: string;
  avatar: string;
  phone: string;
};

export type BrowsingRecordPost = {
  postId: string;
  content: string;
  coverUrl: string;
  mediaUrl: string;
  dynamicType: 'video' | 'image_text';
};

export type BrowsingRecordItem = {
  browseRecordId: string;
  user: BrowsingRecordUser;
  post: BrowsingRecordPost;
  latestViewedAt: string;
  firstViewedAt: string;
  createdAt: string;
  updatedAt: string;
};

export type BrowsingRecordDeleteResult = {
  deleted: true;
};

export type TaskListingTaskType = '' | 'grab' | 'bid';
export type TaskListingStatus = 'pending_grab' | 'paid' | 'bidding';

export type TaskListingQuery = {
  title?: string;
  userKeyword?: string;
  publishedFrom?: string;
  publishedTo?: string;
  taskType?: TaskListingTaskType;
};

export type TaskListingPublisher = {
  userId?: string;
  nickname: string;
  avatar: string;
  gender: 'male' | 'female' | 'unknown';
  phone: string;
};

export type TaskListingEscort = {
  escortId?: string;
  nickname: string;
  avatar: string;
  gender: 'male' | 'female' | 'unknown';
};

export type TaskListingItem = {
  taskId: string;
  publisher: TaskListingPublisher;
  taskType: Exclude<TaskListingTaskType, ''>;
  title: string;
  content: string;
  appointmentAt: string;
  contactPhone: string;
  location: string;
  photos: string[];
  price: number;
  assignedEscort?: TaskListingEscort;
  status: TaskListingStatus;
  createdAt: string;
  updatedAt: string;
};

export type TaskBidAuditStatus = '' | 'pending' | 'approved' | 'rejected';

export type TaskBidQuery = {
  auditStatus?: TaskBidAuditStatus;
  bidFrom?: string;
  bidTo?: string;
  taskId?: string;
};

export type TaskBidTask = {
  taskId: string;
  title: string;
};

export type TaskBidEscort = {
  escortId?: string;
  nickname: string;
  avatar: string;
  gender: 'male' | 'female' | 'unknown';
};

export type TaskBidPublisher = {
  userId?: string;
  nickname: string;
  avatar: string;
  gender: 'male' | 'female' | 'unknown';
};

export type TaskBidItem = {
  bidId: string;
  task: TaskBidTask;
  escort: TaskBidEscort;
  publisher: TaskBidPublisher;
  introduction: string;
  photos: string[];
  bidAt: string;
  auditStatus: Exclude<TaskBidAuditStatus, ''>;
  auditedAt: string;
  rejectReason: string;
  createdAt: string;
  updatedAt: string;
};

export type TaskBidAuditPayload = {
  auditStatus: 'approved' | 'rejected';
  rejectReason?: string;
};

export type AgencyGender = 'male' | 'female' | 'unknown';
export type AgencySubordinateTab = 'basic' | 'escorts' | 'users' | 'merchants' | 'distributors';

export type AgencyListQuery = {
  name?: string;
  phone?: string;
  city?: string;
  disabled?: boolean;
  cooperationFrom?: string;
  cooperationTo?: string;
};

export type AgencyBoundUser = {
  userId?: string;
  nickname: string;
  avatar: string;
  gender: AgencyGender;
};

export type AgencyItem = {
  agencyId: string;
  name: string;
  avatar: string;
  phone: string;
  boundUser: AgencyBoundUser;
  gender: AgencyGender;
  serviceProvince: string;
  serviceCity: string;
  idCardNo?: string;
  commissionRate: number;
  pendingSettlementAmount: number;
  totalOrderCount: number;
  distributorCount: number;
  userCount: number;
  escortCount: number;
  totalIncome: number;
  totalWithdrawAmount: number;
  disabled: boolean;
  cooperationStartedAt: string;
};

export type AgencySubordinateEscort = {
  escortId: string;
  nickname: string;
  gender: AgencyGender;
  performanceAmount: number;
  orderCount: number;
  commissionIncome: number;
};

export type AgencySubordinateUser = {
  userId: string;
  nickname: string;
  gender: AgencyGender;
  consumptionOrderCount: number;
  consumptionAmount: number;
  registeredAt: string;
};

export type AgencySubordinateMerchant = {
  merchantId: string;
  shopName: string;
  salesAmount: number;
  orderCount: number;
  refundAmount: number;
  joinedAt: string;
};

export type AgencySubordinateDistributor = {
  distributorId: string;
  nickname: string;
  gender: AgencyGender;
  orderCount: number;
  performanceAmount: number;
  commissionIncome: number;
  joinedAt: string;
};

export type AgencyDetail = AgencyItem & {
  passwordHint: string;
  registeredAt: string;
  latestLoginIp: string;
  latestLoginAt: string;
  subordinates: {
    escorts: AgencySubordinateEscort[];
    users: AgencySubordinateUser[];
    merchants: AgencySubordinateMerchant[];
    distributors: AgencySubordinateDistributor[];
  };
};

export type AgencyFormPayload = {
  name: string;
  phone: string;
  password?: string;
  boundUserId: string;
  gender: AgencyGender;
  province: string;
  city: string;
  idCardNo?: string;
  commissionRate: number;
};

export type AgencyToggleStatusPayload = {
  disabled: boolean;
};

export type DeleteResult = {
  deleted: true;
};

export type DistributorGender = 'male' | 'female' | 'unknown';
export type DistributorAuditStatus = 'pending' | 'approved' | 'rejected';
export type DistributorSubordinateTab = 'basic' | 'escorts' | 'users';
export type DistributorFormTab = 'basic' | 'advanced';

export type DistributorListQuery = {
  keyword?: string;
  agencyKeyword?: string;
  city?: string;
  disabled?: boolean;
  cooperationFrom?: string;
  cooperationTo?: string;
};

export type DistributorBoundUser = {
  userId?: string;
  nickname: string;
  avatar: string;
  gender: DistributorGender;
};

export type DistributorParent = {
  distributorId: string;
  nickname: string;
};

export type DistributorAgency = {
  agencyId: string;
  name: string;
};

export type DistributorRewardSettings = {
  directUserRewardRate: number;
  directEscortRewardRate: number;
  indirectUserRewardRate: number;
  indirectEscortRewardRate: number;
  directGroupRewardRate: number;
  indirectGroupRewardRate: number;
};

export type DistributorSubordinateEscort = {
  escortId: string;
  nickname: string;
  gender: DistributorGender;
  performanceAmount: number;
  orderCount: number;
  commissionIncome: number;
};

export type DistributorSubordinateUser = {
  userId: string;
  nickname: string;
  gender: DistributorGender;
  consumptionOrderCount: number;
  consumptionAmount: number;
  registeredAt: string;
};

export type DistributorItem = {
  distributorId: string;
  displayName: string;
  realName: string;
  avatar: string;
  phone: string;
  boundUser: DistributorBoundUser;
  gender: DistributorGender;
  birthday: string;
  idCardNo: string;
  city: string;
  province: string;
  parentDistributor?: DistributorParent;
  agency?: DistributorAgency;
  balance: number;
  disabled: boolean;
  auditStatus: DistributorAuditStatus;
  totalOrderCount: number;
  userCount: number;
  escortCount: number;
  totalIncome: number;
  totalWithdrawAmount: number;
  cooperationStartedAt: string;
  auditedAt: string;
};

export type DistributorDetail = DistributorItem & {
  latestLoginIp: string;
  latestLoginAt: string;
  rewardSettings: DistributorRewardSettings;
  subordinates: {
    escorts: DistributorSubordinateEscort[];
    users: DistributorSubordinateUser[];
  };
};

export type DistributorFormPayload = {
  displayName: string;
  realName: string;
  phone: string;
  password?: string;
  boundUserId: string;
  gender: DistributorGender;
  birthDate: string;
  idCardNo: string;
  boundCity: string;
  disabled: boolean;
  auditStatus: DistributorAuditStatus;
  boundAgencyId: string;
  parentDistributorId: string;
  directUserRewardRate: number;
  directEscortRewardRate: number;
  indirectUserRewardRate: number;
  indirectEscortRewardRate: number;
  directGroupRewardRate: number;
  indirectGroupRewardRate: number;
};

export type DistributorToggleStatusPayload = {
  disabled: boolean;
};

export type RechargeRecordPaymentMethod = '' | 'wechat' | 'alipay' | 'balance';
export type RechargeRecordPaymentStatus = '' | 'unpaid' | 'paid' | 'closed';

export type RechargeRecordQuery = {
  rechargeNo?: string;
  userKeyword?: string;
  paymentMethod?: RechargeRecordPaymentMethod;
  paymentStatus?: RechargeRecordPaymentStatus;
  submittedFrom?: string;
  submittedTo?: string;
};

export type RechargeRecordUser = {
  userId?: string;
  nickname: string;
  avatar: string;
  gender: 'male' | 'female' | 'unknown';
};

export type RechargeRecordItem = {
  rechargeRecordId: string;
  user: RechargeRecordUser;
  rechargeNo: string;
  rechargeAmount: number;
  giftAmount: number;
  paymentMethod: Exclude<RechargeRecordPaymentMethod, ''>;
  paymentStatus: Exclude<RechargeRecordPaymentStatus, ''>;
  packageName: string;
  systemRemark: string;
  submittedAt: string;
  paidAt: string;
  thirdPartyTradeNo: string;
  createdAt: string;
  updatedAt: string;
};

export type WithdrawalAccountRole = 'user' | 'escort' | 'merchant' | 'distributor';
export type WithdrawalAccountType = '' | 'wechat' | 'alipay' | 'bank_card';

export type WithdrawalAccountQuery = {
  accountType?: WithdrawalAccountType;
  accountNo?: string;
  phone?: string;
};

export type WithdrawalAccountOwner = {
  ownerId?: string;
  nickname: string;
  avatar: string;
  gender: 'male' | 'female' | 'unknown';
};

export type WithdrawalAccountItem = {
  withdrawalAccountId: string;
  owner: WithdrawalAccountOwner;
  role: WithdrawalAccountRole;
  accountType: Exclude<WithdrawalAccountType, ''>;
  accountNo: string;
  accountName: string;
  bankName: string;
  bankBranch: string;
  qrCodeUrl: string;
  phone: string;
  idCardNo: string;
  updatedAt: string;
  createdAt: string;
};

export type WithdrawalAccountUpdatePayload = {
  role?: WithdrawalAccountRole;
  ownerId?: string;
  accountType?: Exclude<WithdrawalAccountType, ''>;
  accountNo?: string;
  accountName?: string;
  bankName?: string;
  bankBranch?: string;
  qrCodeUrl?: string;
  phone?: string;
  idCardNo?: string;
};

export type RefundRecordStatus = '' | 'processing' | 'success' | 'failed';
export type RefundRecordOrderType = '' | 'service_order' | 'activity_order' | 'merchant_order';
export type RefundRecordType = 'user_cancel' | 'service_exception' | 'merchant_refund';

export type RefundRecordQuery = {
  refundNo?: string;
  sourceOrderNo?: string;
  userKeyword?: string;
  orderType?: RefundRecordOrderType;
  refundStatus?: RefundRecordStatus;
  recordedFrom?: string;
  recordedTo?: string;
};

export type RefundRecordUser = {
  userId?: string;
  nickname: string;
  avatar: string;
  gender: 'male' | 'female' | 'unknown';
};

export type RefundRecordLog = {
  flowNo: string;
  refundAmount: number;
  refundStatus: Exclude<RefundRecordStatus, ''>;
  recordedAt: string;
  operatorName: string;
};

export type RefundRecordItem = {
  refundRecordId: string;
  refundNo: string;
  sourceOrderNo: string;
  user: RefundRecordUser;
  refundAmount: number;
  orderType: Exclude<RefundRecordOrderType, ''>;
  refundType: RefundRecordType;
  refundStatus: Exclude<RefundRecordStatus, ''>;
  refundReason: string;
  recordedAt: string;
  logs: RefundRecordLog[];
  createdAt: string;
  updatedAt: string;
};

export type RefundRecordOverview = {
  records: RefundRecordItem[];
  statusTabs: Array<{
    status: RefundRecordStatus;
    label: string;
    count: number;
  }>;
  summary: {
    totalAmount: number;
    processingAmount: number;
    successAmount: number;
    failedAmount: number;
  };
};

export type PlatformLedgerRole = '' | 'user' | 'escort' | 'merchant' | 'distributor';
export type PlatformLedgerDirection = '' | 'income' | 'expense';

export type PlatformLedgerQuery = {
  role?: PlatformLedgerRole;
  direction?: PlatformLedgerDirection;
  orderNo?: string;
  recordedFrom?: string;
  recordedTo?: string;
};

export type PlatformLedgerOwner = {
  ownerId?: string;
  nickname: string;
  avatar: string;
  gender: 'male' | 'female' | 'unknown';
};

export type PlatformLedgerRecord = {
  ledgerRecordId: string;
  role: Exclude<PlatformLedgerRole, ''>;
  owner: PlatformLedgerOwner;
  direction: Exclude<PlatformLedgerDirection, ''>;
  amount: number;
  remark: string;
  orderNo: string;
  recordedAt: string;
  createdAt: string;
  updatedAt: string;
};

export type PlatformLedgerOverview = {
  records: PlatformLedgerRecord[];
  summary: {
    totalIncome: number;
    totalExpense: number;
    profitStatus: 'profit' | 'loss';
    profitAmount: number;
  };
};

export type EscortLedgerDirection = '' | 'income' | 'expense';
export type EscortLedgerChangeType =
  | ''
  | 'commission'
  | 'reward'
  | 'withdrawal'
  | 'penalty'
  | 'adjustment'
  | 'refund';

export type EscortLedgerQuery = {
  escortKeyword?: string;
  direction?: EscortLedgerDirection;
  changeType?: EscortLedgerChangeType;
  sourceOrderNo?: string;
  recordedFrom?: string;
  recordedTo?: string;
};

export type EscortLedgerEscort = {
  escortId?: string;
  nickname: string;
  avatar: string;
  gender: 'male' | 'female' | 'unknown';
  phone: string;
  level: string;
};

export type EscortLedgerRecord = {
  ledgerRecordId: string;
  escort: EscortLedgerEscort;
  direction: Exclude<EscortLedgerDirection, ''>;
  changeType: Exclude<EscortLedgerChangeType, ''>;
  changeAmount: number;
  balanceAfter: number;
  sourceOrderNo: string;
  description: string;
  recordedAt: string;
  createdAt: string;
  updatedAt: string;
};

export type EscortLedgerOverview = {
  records: EscortLedgerRecord[];
  statusTabs: Array<{
    status: EscortLedgerDirection;
    label: string;
    count: number;
  }>;
  summary: {
    totalIncome: number;
    totalExpense: number;
    netIncome: number;
    recordCount: number;
  };
};

export type DistributorLedgerDirection = '' | 'income' | 'expense';

export type DistributorLedgerQuery = {
  distributorId?: string;
  direction?: DistributorLedgerDirection;
  createdFrom?: string;
  createdTo?: string;
};

export type DistributorLedgerDistributor = {
  distributorId?: string;
  nickname: string;
  avatar: string;
  gender: 'male' | 'female' | 'unknown';
  phone: string;
};

export type DistributorLedgerRecord = {
  ledgerRecordId: string;
  distributor: DistributorLedgerDistributor;
  direction: Exclude<DistributorLedgerDirection, ''>;
  amount: number;
  description: string;
  sourceOrderNo: string;
  sourceOrderAmount: number;
  createdAt: string;
  updatedAt: string;
};

export type DistributorLedgerOverview = {
  records: DistributorLedgerRecord[];
  statusTabs: Array<{
    status: DistributorLedgerDirection;
    label: string;
    count: number;
  }>;
  summary: {
    totalIncome: number;
    totalExpense: number;
    netIncome: number;
    recordCount: number;
  };
};

export type AgencyLedgerDirection = '' | 'income' | 'expense';

export type AgencyLedgerQuery = {
  agencyId?: string;
  direction?: AgencyLedgerDirection;
  createdFrom?: string;
  createdTo?: string;
};

export type AgencyLedgerAgency = {
  agencyId?: string;
  name: string;
  avatar: string;
  gender: 'male' | 'female' | 'unknown';
  phone: string;
};

export type AgencyLedgerRecord = {
  ledgerRecordId: string;
  agency: AgencyLedgerAgency;
  direction: Exclude<AgencyLedgerDirection, ''>;
  amount: number;
  description: string;
  sourceOrderNo: string;
  sourceOrderAmount: number;
  createdAt: string;
  updatedAt: string;
};

export type AgencyLedgerOverview = {
  records: AgencyLedgerRecord[];
  statusTabs: Array<{
    status: AgencyLedgerDirection;
    label: string;
    count: number;
  }>;
  summary: {
    totalIncome: number;
    totalExpense: number;
    netIncome: number;
    recordCount: number;
  };
};

export type MerchantLedgerPaymentMethod = '' | 'balance' | 'wechat' | 'alipay';
export type MerchantLedgerDirection = '' | 'income' | 'expense';
export type MerchantLedgerSceneType = 'user_order' | 'merchant_withdrawal';

export type MerchantLedgerQuery = {
  merchantId?: string;
  paymentMethod?: MerchantLedgerPaymentMethod;
  direction?: MerchantLedgerDirection;
  createdFrom?: string;
  createdTo?: string;
};

export type MerchantLedgerMerchant = {
  merchantId?: string;
  shopName: string;
  avatar: string;
  phone: string;
};

export type MerchantLedgerRecord = {
  ledgerRecordId: string;
  merchant: MerchantLedgerMerchant;
  paymentMethod: Exclude<MerchantLedgerPaymentMethod, ''>;
  direction: Exclude<MerchantLedgerDirection, ''>;
  amount: number;
  balanceAfter: number;
  sceneType: MerchantLedgerSceneType;
  remark: string;
  createdAt: string;
  updatedAt: string;
};

export type MerchantLedgerOverview = {
  records: MerchantLedgerRecord[];
  statusTabs: Array<{
    status: MerchantLedgerDirection;
    label: string;
    count: number;
  }>;
  summary: {
    totalIncome: number;
    totalExpense: number;
    netIncome: number;
    recordCount: number;
  };
};

export type AdCategoryQuery = {
  categoryName?: string;
};

export type AdCategoryItem = {
  categoryId: string;
  categoryName: string;
  positionName: string;
  visible: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AdCategoryList = {
  categories: AdCategoryItem[];
};

export type CreateAdCategoryPayload = {
  categoryName: string;
  positionName: string;
  visible: boolean;
};

export type UpdateAdCategoryPayload = Partial<CreateAdCategoryPayload>;

export type AdCategoryDeleteResult = {
  deleted: true;
};

export type ActivityCategoryVisibleFilter = '' | 'true' | 'false';

export type ActivityCategoryQuery = {
  categoryName?: string;
  subtitle?: string;
  visible?: ActivityCategoryVisibleFilter;
};

export type ActivityCategoryItem = {
  categoryId: string;
  categoryName: string;
  subtitle: string;
  sort: number;
  visible: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ActivityCategoryList = {
  categories: ActivityCategoryItem[];
};

export type CreateActivityCategoryPayload = {
  categoryName: string;
  subtitle: string;
  sort: number;
  visible: boolean;
};

export type UpdateActivityCategoryPayload = Partial<CreateActivityCategoryPayload>;

export type ActivityCategoryDeleteResult = {
  deleted: true;
};

export type ServiceCategoryVisibleFilter = '' | 'true' | 'false';

export type ServiceCategoryQuery = {
  categoryName?: string;
  subtitle?: string;
  visible?: ServiceCategoryVisibleFilter;
};

export type ServiceCategoryItem = {
  categoryId: string;
  categoryName: string;
  subtitle: string;
  sort: number;
  visible: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ServiceCategoryList = {
  categories: ServiceCategoryItem[];
};

export type CreateServiceCategoryPayload = {
  categoryName: string;
  subtitle: string;
  sort: number;
  visible: boolean;
};

export type UpdateServiceCategoryPayload = Partial<CreateServiceCategoryPayload>;

export type ServiceCategoryDeleteResult = {
  deleted: true;
};

export type ServiceVisibleFilter = '' | 'true' | 'false';
export type ServiceCarFeeMode = 'distance' | 'free';
export type ServiceTimeDisplayFormat = 'hour' | 'minute';

export type ServiceQuery = {
  serviceName?: string;
  categoryId?: string;
  visible?: ServiceVisibleFilter;
};

export type ServiceItem = {
  serviceId: string;
  numericId: number;
  serviceName: string;
  subtitle: string;
  categoryId: string;
  categoryName: string;
  coverImage: string;
  carouselImages: string[];
  videoCoverUrl: string;
  videoUrl: string;
  serviceCities: string[];
  serviceDurationMinutes: number;
  escortMinPrice: number;
  escortMaxPrice: number;
  price: number;
  originalPrice: number;
  visible: boolean;
  serviceIntroduction: string;
  orderNotice: string;
  forbiddenDescription: string;
  minimumServiceMinutes: number;
  virtualOrderCount: number;
  minimumSelectableQuantity: number;
  minimumAddQuantity: number;
  forceUpdatePrice: boolean;
  forcedPrice: number;
  memberOnly: boolean;
  carFeeMode: ServiceCarFeeMode;
  timeDisplayFormat: ServiceTimeDisplayFormat;
  sort: number;
  createdAt: string;
  updatedAt: string;
};

export type ServiceList = {
  services: ServiceItem[];
};

export type CreateServicePayload = {
  serviceName: string;
  subtitle: string;
  categoryId: string;
  categoryName: string;
  coverImage: string;
  carouselImages: string[];
  videoCoverUrl: string;
  videoUrl: string;
  serviceCities: string[];
  serviceDurationMinutes: number;
  escortMinPrice: number;
  escortMaxPrice: number;
  price: number;
  originalPrice: number;
  visible: boolean;
  serviceIntroduction: string;
  orderNotice: string;
  forbiddenDescription: string;
  minimumServiceMinutes: number;
  virtualOrderCount: number;
  minimumSelectableQuantity: number;
  minimumAddQuantity: number;
  forceUpdatePrice: boolean;
  forcedPrice: number;
  memberOnly: boolean;
  carFeeMode: ServiceCarFeeMode;
  timeDisplayFormat: ServiceTimeDisplayFormat;
  sort: number;
};

export type UpdateServicePayload = Partial<CreateServicePayload>;

export type ServiceDeleteResult = {
  deleted: true;
};

export type ActivityAuditStatus = '' | 'pending' | 'approved' | 'rejected';
export type ActivityStatus = 'not_started' | 'in_progress' | 'ended' | 'cancelled';
export type ActivityParticipationType = 'unlimited' | 'limited' | 'none';

export type ActivityQuery = {
  title?: string;
  categoryId?: string;
  auditStatus?: ActivityAuditStatus;
};

export type ActivityItem = {
  activityId: string;
  numericId: number;
  title: string;
  categoryId: string;
  categoryName: string;
  photoUrl: string;
  status: ActivityStatus;
  location: string;
  participationType: ActivityParticipationType;
  maleLimit: number;
  femaleLimit: number;
  totalLimit: number;
  registeredTotal: number;
  registeredFemale: number;
  registeredMale: number;
  auditStatus: Exclude<ActivityAuditStatus, ''>;
  displayStatus: boolean;
  activityDate: string;
  startTime: string;
  endTime: string;
  refundPolicy: string;
  userName: string;
  userAvatar: string;
  createdAt: string;
  updatedAt: string;
};

export type ActivityList = {
  activities: ActivityItem[];
};

export type CreateActivityPayload = {
  title: string;
  categoryId: string;
  categoryName: string;
  photoUrl: string;
  status: ActivityStatus;
  location: string;
  participationType: ActivityParticipationType;
  maleLimit: number;
  femaleLimit: number;
  totalLimit: number;
  registeredTotal: number;
  registeredFemale: number;
  registeredMale: number;
  auditStatus: Exclude<ActivityAuditStatus, ''>;
  displayStatus: boolean;
  activityDate: string;
  startTime: string;
  endTime: string;
  refundPolicy: string;
  userName: string;
  userAvatar: string;
};

export type UpdateActivityPayload = Partial<CreateActivityPayload>;

export type ActivityDeleteResult = {
  deleted: true;
};

export type AdBannerQuery = {
  title?: string;
};

export type AdBannerAdType = 'internal_page' | 'external_mini_program' | 'internal_tab';

export type AdBannerItem = {
  bannerId: string;
  title: string;
  imageUrl: string;
  visible: boolean;
  adType: AdBannerAdType;
  category: {
    categoryId: string;
    categoryName: string;
  };
  boundTopicName: string;
  jumpUrl: string;
  createdAt: string;
  updatedAt: string;
};

export type AdBannerList = {
  banners: AdBannerItem[];
};

export type CreateAdBannerPayload = {
  title: string;
  imageUrl: string;
  visible: boolean;
  adType: AdBannerAdType;
  categoryId: string;
  categoryName: string;
  boundTopicName: string;
  jumpUrl: string;
};

export type UpdateAdBannerPayload = Partial<CreateAdBannerPayload>;

export type AdBannerDeleteResult = {
  deleted: true;
};

export type DistressNotificationReadStatus = 'unread' | 'read';

export type DistressNotificationQuery = {
  readStatus?: DistressNotificationReadStatus;
};

export type DistressNotificationItem = {
  notificationId: string;
  escort: {
    escortId?: string;
    nickname: string;
    avatar: string;
    gender: 'male' | 'female' | 'unknown';
    age: number;
    phone: string;
    realName: string;
  };
  locationText: string;
  longitude: number;
  latitude: number;
  distressMessage: string;
  readStatus: DistressNotificationReadStatus;
  pushedAt: string;
  readAt: string;
  createdAt: string;
  updatedAt: string;
};

export type DistressNotificationOverview = {
  records: DistressNotificationItem[];
  statusTabs: Array<{
    status: DistressNotificationReadStatus;
    label: string;
    count: number;
  }>;
};

export type ArticleVisibleStatus = boolean;

export type ArticleQuery = {
  title?: string;
  categoryName?: string;
  visible?: ArticleVisibleStatus;
};

export type ArticleItem = {
  articleId: string;
  title: string;
  categoryName: string;
  introduction: string;
  summary: string;
  coverUrl: string;
  author: string;
  sort: number;
  initialViewCount: number;
  viewCount: number;
  visible: ArticleVisibleStatus;
  content: string;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
};

export type ArticleList = {
  articles: ArticleItem[];
};

export type ArticleDetail = ArticleItem;

export type CreateArticlePayload = {
  title: string;
  categoryName: string;
  introduction: string;
  summary: string;
  coverUrl: string;
  author: string;
  sort: number;
  initialViewCount: number;
  visible: ArticleVisibleStatus;
  content: string;
};

export type UpdateArticlePayload = Partial<CreateArticlePayload>;

export type ArticleDeleteResult = {
  deleted: true;
};

export type ArticleCategoryItem = {
  categoryId: string;
  categoryName: string;
  articleCount: number;
  visible: boolean;
  sort: number;
  createdAt: string;
  updatedAt: string;
};

export type ArticleCategoryList = {
  categories: ArticleCategoryItem[];
};

export type CreateArticleCategoryPayload = {
  categoryName: string;
  visible: boolean;
  sort: number;
};

export type UpdateArticleCategoryPayload = Partial<CreateArticleCategoryPayload>;

export type ArticleCategoryDeleteResult = {
  deleted: true;
};

export type SystemNoticeQuery = {
  title?: string;
};

export type SystemNoticeItem = {
  noticeId: string;
  title: string;
  imageUrl: string;
  jumpUrl: string;
  visible: boolean;
  startAt: string;
  endAt: string;
  createdAt: string;
  updatedAt: string;
};

export type SystemNoticeList = {
  notices: SystemNoticeItem[];
};

export type CreateSystemNoticePayload = {
  title: string;
  imageUrl: string;
  jumpUrl: string;
  visible: boolean;
  startAt: string;
  endAt: string;
};

export type UpdateSystemNoticePayload = Partial<CreateSystemNoticePayload>;

export type SystemNoticeDeleteResult = {
  deleted: true;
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
  role: 'super_admin' | 'operator';
  status: 'active' | 'disabled';
};

/* ---------- 达人新增/编辑相关类型 ---------- */

export type EscortGender = 'male' | 'female';

/** 达人表单提交载荷（新增 & 编辑共用） */
export type EscortFormPayload = {
  /* 基础信息 */
  boundUserId: string;
  avatar?: string;
  nickname?: string;
  password?: string;
  level: string;
  groupName: string;
  city: string;
  province?: string;
  phone: string;
  gender: EscortGender;
  lifePhotos?: string[];
  coverVideoUrl?: string;
  talentVideos?: string[];
  /* 认证信息 */
  realName?: string;
  idCardNo?: string;
  idCardPortraitImage?: string;
  idCardEmblemImage?: string;
  birthDate?: string;
  height?: number;
  weight?: number;
  tags?: string[];
  education?: string;
  qualificationCertificate?: string;
  /* 服务信息 */
  receivingOpen?: boolean;
  workStartTime?: string;
  workEndTime?: string;
  boundServiceIds?: string[];
  /* 高级设置 */
  sort?: number;
  virtualOrderCount?: number;
  wechatId?: string;
  wechatUnlockPrice?: number;
  agencyId?: string;
  distributorId?: string;
};

/** 达人列表查询参数 */
export type EscortListQuery = {
  keyword?: string;
  reviewStatus?: string;
  receivingStatus?: string;
  category?: string;
  city?: string;
  agentName?: string;
  distributorName?: string;
  phone?: string;
  name?: string;
  accountStatus?: string;
};

/** 达人绑定服务请求 */
export type EscortBindServicesPayload = {
  serviceIds: string[];
};
