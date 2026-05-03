import { createRouter, createWebHistory } from 'vue-router';

import AdminLayout from '@/layouts/AdminLayout.vue';
import { useAuthStore } from '@/stores/auth';
import ActivityCategoryPage from '@/views/activities/ActivityCategoryPage.vue';
import ActivityListPage from '@/views/activities/ActivityListPage.vue';
import AdBannerPage from '@/views/ads/AdBannerPage.vue';
import AdCategoryPage from '@/views/ads/AdCategoryPage.vue';
import SystemNoticePage from '@/views/ads/SystemNoticePage.vue';
import AgencyDetailPage from '@/views/agencies/AgencyDetailPage.vue';
import AgencyListPage from '@/views/agencies/AgencyListPage.vue';
import AnalyticsCenterPage from '@/views/analytics/AnalyticsCenterPage.vue';
import AuditCenterPage from '@/views/audit/AuditCenterPage.vue';
import LoginPage from '@/views/auth/LoginPage.vue';
import BusinessDashboardPage from '@/views/dashboard/BusinessDashboardPage.vue';
import DashboardPage from '@/views/dashboard/DashboardPage.vue';
import DistributorDetailPage from '@/views/distributors/DistributorDetailPage.vue';
import DistributorEditPage from '@/views/distributors/DistributorEditPage.vue';
import DistributorListPage from '@/views/distributors/DistributorListPage.vue';
import BrowsingRecordListPage from '@/views/dynamics/BrowsingRecordListPage.vue';
import DynamicPostListPage from '@/views/dynamics/DynamicPostListPage.vue';
import EscortDetailPage from '@/views/escorts/EscortDetailPage.vue';
import EscortEditorPage from '@/views/escorts/EscortEditorPage.vue';
import EscortListPage from '@/views/escorts/EscortListPage.vue';
import AgencyLedgerPage from '@/views/finance/AgencyLedgerPage.vue';
import DistributorLedgerPage from '@/views/finance/DistributorLedgerPage.vue';
import EscortLedgerPage from '@/views/finance/EscortLedgerPage.vue';
import MerchantLedgerPage from '@/views/finance/MerchantLedgerPage.vue';
import PlatformLedgerPage from '@/views/finance/PlatformLedgerPage.vue';
import RechargeRecordPage from '@/views/finance/RechargeRecordPage.vue';
import RefundRecordPage from '@/views/finance/RefundRecordPage.vue';
import WithdrawalAccountPage from '@/views/finance/WithdrawalAccountPage.vue';
import MarketingCenterPage from '@/views/marketing/MarketingCenterPage.vue';
import MerchantManagementPage from '@/views/merchants/MerchantManagementPage.vue';
import ArticleCategoryPage from '@/views/notifications/ArticleCategoryPage.vue';
import ArticleEditorPage from '@/views/notifications/ArticleEditorPage.vue';
import ArticleListPage from '@/views/notifications/ArticleListPage.vue';
import DistressNotificationPage from '@/views/notifications/DistressNotificationPage.vue';
import ActivityOrderPage from '@/views/orders/ActivityOrderPage.vue';
import ItineraryRecordPage from '@/views/orders/ItineraryRecordPage.vue';
import OrderDetailPage from '@/views/orders/OrderDetailPage.vue';
import OrderListPage from '@/views/orders/OrderListPage.vue';
import RewardRecordPage from '@/views/orders/RewardRecordPage.vue';
import ServiceReviewPage from '@/views/orders/ServiceReviewPage.vue';
import ServiceReviewTagPage from '@/views/orders/ServiceReviewTagPage.vue';
import UrgeRecordPage from '@/views/orders/UrgeRecordPage.vue';
import ComplaintListPage from '@/views/quality/ComplaintListPage.vue';
import ReviewListPage from '@/views/quality/ReviewListPage.vue';
import ServiceCategoryPage from '@/views/services/ServiceCategoryPage.vue';
import ServiceEditorPage from '@/views/services/ServiceEditorPage.vue';
import ServiceListPage from '@/views/services/ServiceListPage.vue';
import SupportCenterPage from '@/views/support/SupportCenterPage.vue';
import AdminAccountPage from '@/views/system/AdminAccountPage.vue';
import DictionaryConfigPage from '@/views/system/DictionaryConfigPage.vue';
import MessageTemplatePage from '@/views/system/MessageTemplatePage.vue';
import ServiceConfigPage from '@/views/system/ServiceConfigPage.vue';
import SystemConfigOverviewPage from '@/views/system/SystemConfigOverviewPage.vue';
import TaskBidListPage from '@/views/tasks/TaskBidListPage.vue';
import TaskListPage from '@/views/tasks/TaskListPage.vue';
import UserDetailPage from '@/views/users/UserDetailPage.vue';
import UserListPage from '@/views/users/UserListPage.vue';

import { resolveAdminPath } from './access';

const routes = [
  {
    path: '/login',
    name: 'login',
    component: LoginPage,
    meta: { public: true },
  },
  {
    path: '/',
    component: AdminLayout,
    children: [
      {
        path: '',
        redirect: '/dashboard',
      },
      {
        path: '/dashboard',
        name: 'dashboard',
        component: DashboardPage,
        meta: { title: '数据看板' },
      },
      {
        path: '/dashboard/business',
        name: 'business-dashboard',
        component: BusinessDashboardPage,
        meta: { title: '业务综合数据' },
      },
      {
        path: '/services/list',
        name: 'service-list',
        component: ServiceListPage,
        meta: { title: '服务列表' },
      },
      {
        path: '/services/create',
        name: 'service-create',
        component: ServiceEditorPage,
        meta: { title: '新增服务' },
      },
      {
        path: '/services/:serviceId/edit',
        name: 'service-edit',
        component: ServiceEditorPage,
        meta: { title: '修改服务' },
      },
      {
        path: '/services/categories',
        name: 'service-categories',
        component: ServiceCategoryPage,
        meta: { title: '服务类别' },
      },
      {
        path: '/users',
        name: 'users',
        component: UserListPage,
        meta: { title: '用户管理' },
      },
      {
        path: '/users/list',
        name: 'user-list',
        component: UserListPage,
        meta: { title: '鐢ㄦ埛鍒楄〃' },
      },
      {
        path: '/users/recharge-packages',
        name: 'user-recharge-packages',
        component: UserListPage,
        meta: { title: '充值套餐' },
      },
      {
        path: '/users/member-levels',
        name: 'user-member-levels',
        component: UserListPage,
        meta: { title: '会员等级' },
      },
      {
        path: '/users/tags',
        name: 'user-tags',
        component: UserListPage,
        meta: { title: '用户标签' },
      },
      {
        path: '/users/purchase-records',
        name: 'user-purchase-records',
        component: UserListPage,
        meta: { title: '购买记录' },
      },
      {
        path: '/users/membership-records',
        name: 'user-membership-records',
        component: UserListPage,
        meta: { title: '会员记录' },
      },
      {
        path: '/users/:userId',
        name: 'user-detail',
        component: UserDetailPage,
        meta: { title: '用户详情' },
      },
      {
        path: '/escorts',
        name: 'escorts',
        component: EscortListPage,
        meta: { title: '达人管理' },
      },
      {
        path: '/talents/list',
        name: 'talent-list',
        component: EscortListPage,
        meta: { title: '杈句汉鍒楄〃' },
      },
      {
        path: '/talents/onboarding',
        name: 'talent-onboarding',
        component: EscortListPage,
        meta: { title: '璁よ瘉/鍏ラ┗' },
      },
      {
        path: '/talents/levels',
        name: 'talent-levels',
        component: EscortListPage,
        meta: { title: '杈句汉绛夌骇' },
      },
      {
        path: '/talents/groups',
        name: 'talent-groups',
        component: EscortListPage,
        meta: { title: '杈句汉鍒嗙粍' },
      },
      {
        path: '/talents/locations',
        name: 'talent-locations',
        component: EscortListPage,
        meta: { title: '杈句汉浣嶇疆' },
      },
      {
        path: '/escorts/create',
        name: 'escort-create',
        component: EscortEditorPage,
        meta: { title: '新增达人' },
      },
      {
        path: '/escorts/:escortId/edit',
        name: 'escort-edit',
        component: EscortEditorPage,
        meta: { title: '编辑达人' },
      },
      {
        path: '/escorts/:escortId',
        name: 'escort-detail',
        component: EscortDetailPage,
        meta: { title: '达人详情' },
      },
      {
        path: '/activities/list',
        name: 'activities',
        component: ActivityListPage,
        meta: { title: '活动列表' },
      },
      {
        path: '/activities/categories',
        name: 'activity-categories',
        component: ActivityCategoryPage,
        meta: { title: '活动分类' },
      },
      {
        path: '/orders',
        name: 'orders',
        component: OrderListPage,
        meta: { title: '服务订单' },
      },
      {
        path: '/orders/activity',
        name: 'activity-orders',
        component: ActivityOrderPage,
        meta: { title: '活动订单' },
      },
      {
        path: '/orders/service-reviews',
        name: 'service-reviews',
        component: ServiceReviewPage,
        meta: { title: '服务评价' },
      },
      {
        path: '/orders/service-review-tags',
        name: 'service-review-tags',
        component: ServiceReviewTagPage,
        meta: { title: '服务评价标签' },
      },
      {
        path: '/orders/reward-records',
        name: 'reward-records',
        component: RewardRecordPage,
        meta: { title: '打赏记录' },
      },
      {
        path: '/orders/itinerary-records',
        name: 'itinerary-records',
        component: ItineraryRecordPage,
        meta: { title: '行程记录' },
      },
      {
        path: '/orders/urge-records',
        name: 'urge-records',
        component: UrgeRecordPage,
        meta: { title: '催单记录' },
      },
      {
        path: '/orders/:orderId',
        name: 'order-detail',
        component: OrderDetailPage,
        meta: { title: '订单详情' },
      },
      {
        path: '/dynamics/posts',
        name: 'dynamic-posts',
        component: DynamicPostListPage,
        meta: { title: '动态列表' },
      },
      {
        path: '/dynamics/browsing-records',
        name: 'browsing-records',
        component: BrowsingRecordListPage,
        meta: { title: '浏览记录' },
      },
      {
        path: '/tasks/list',
        name: 'task-list',
        component: TaskListPage,
        meta: { title: '任务列表' },
      },
      {
        path: '/tasks/bids',
        name: 'task-bids',
        component: TaskBidListPage,
        meta: { title: '竞选任务列表' },
      },
      {
        path: '/agencies',
        name: 'agencies',
        component: AgencyListPage,
        meta: { title: '代理商列表' },
      },
      {
        path: '/agencies/:agencyId',
        name: 'agency-detail',
        component: AgencyDetailPage,
        meta: { title: '代理商详情' },
      },
      {
        path: '/notifications/distress-alerts',
        name: 'distress-notifications',
        component: DistressNotificationPage,
        meta: { title: '求救通知' },
      },
      {
        path: '/notifications/article-categories',
        name: 'article-categories',
        component: ArticleCategoryPage,
        meta: { title: '文章栏目' },
      },
      {
        path: '/notifications/articles',
        name: 'articles',
        component: ArticleListPage,
        meta: { title: '文章列表' },
      },
      {
        path: '/notifications/articles/create',
        name: 'article-create',
        component: ArticleEditorPage,
        meta: { title: '文章添加/编辑' },
      },
      {
        path: '/notifications/articles/:articleId/edit',
        name: 'article-edit',
        component: ArticleEditorPage,
        meta: { title: '文章添加/编辑' },
      },
      {
        path: '/ads/categories',
        name: 'ad-categories',
        component: AdCategoryPage,
        meta: { title: '广告分类' },
      },
      {
        path: '/ads/list',
        name: 'ad-banners',
        component: AdBannerPage,
        meta: { title: '广告列表' },
      },
      {
        path: '/ads/system-notices',
        name: 'system-notices',
        component: SystemNoticePage,
        meta: { title: '系统公告' },
      },
      {
        path: '/distributors',
        name: 'distributors',
        component: DistributorListPage,
        meta: { title: '分销列表' },
      },
      {
        path: '/distributors/:distributorId',
        name: 'distributor-detail',
        component: DistributorDetailPage,
        meta: { title: '璇︽儏' },
      },
      {
        path: '/distributors/:distributorId/edit',
        name: 'distributor-edit',
        component: DistributorEditPage,
        meta: { title: '修改分销商' },
      },
      {
        path: '/finance/recharge-records',
        name: 'recharge-records',
        component: RechargeRecordPage,
        meta: { title: '充值记录' },
      },
      {
        path: '/finance/withdrawal-accounts',
        name: 'withdrawal-accounts',
        component: WithdrawalAccountPage,
        meta: { title: '提现账户管理' },
      },
      {
        path: '/finance/refund-records',
        name: 'refund-records',
        component: RefundRecordPage,
        meta: { title: '退款记录' },
      },
      {
        path: '/finance/platform-ledger',
        name: 'platform-ledger',
        component: PlatformLedgerPage,
        meta: { title: '平台收支' },
      },
      {
        path: '/finance/escort-ledger',
        name: 'escort-ledger',
        component: EscortLedgerPage,
        meta: { title: '达人收支明细' },
      },
      {
        path: '/finance/distributor-ledger',
        name: 'distributor-ledger',
        component: DistributorLedgerPage,
        meta: { title: '分销商明细' },
      },
      {
        path: '/finance/agency-ledger',
        name: 'agency-ledger',
        component: AgencyLedgerPage,
        meta: { title: '代理商明细' },
      },
      {
        path: '/finance/merchant-ledger',
        name: 'merchant-ledger',
        component: MerchantLedgerPage,
        meta: { title: '商家明细' },
      },
      {
        path: '/marketing',
        name: 'marketing',
        component: MarketingCenterPage,
        meta: { title: '营销运营' },
      },
      {
        path: '/merchants',
        name: 'merchants',
        component: MerchantManagementPage,
        meta: { title: '商家列表' },
      },
      {
        path: '/merchants/categories',
        name: 'merchant-categories',
        component: MerchantManagementPage,
        meta: { title: '商家分类' },
      },
      {
        path: '/merchants/group-deals',
        name: 'merchant-group-deals',
        component: MerchantManagementPage,
        meta: { title: '套餐团购' },
      },
      {
        path: '/merchants/order-reviews',
        name: 'merchant-order-reviews',
        component: MerchantManagementPage,
        meta: { title: '订单评论' },
      },
      {
        path: '/analytics',
        name: 'analytics',
        component: AnalyticsCenterPage,
        meta: { title: '数据统计' },
      },
      {
        path: '/audit',
        name: 'audit',
        component: AuditCenterPage,
        meta: { title: '审核管理' },
      },
      {
        path: '/support',
        name: 'support',
        component: SupportCenterPage,
        meta: { title: '客服与工单' },
      },
      {
        path: '/quality/reviews',
        name: 'reviews',
        component: ReviewListPage,
      },
      {
        path: '/quality/complaints',
        name: 'complaints',
        component: ComplaintListPage,
      },
      {
        path: '/system/config-overview',
        name: 'system-config-overview',
        component: SystemConfigOverviewPage,
        meta: { title: '系统配置' },
      },
      {
        path: '/system/service-configs',
        name: 'service-configs',
        component: ServiceConfigPage,
      },
      {
        path: '/system/dictionaries',
        name: 'dictionaries',
        component: DictionaryConfigPage,
      },
      {
        path: '/system/message-templates',
        name: 'message-templates',
        component: MessageTemplatePage,
      },
      {
        path: '/system/accounts',
        name: 'accounts',
        component: AdminAccountPage,
      },
    ],
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to) => {
  const auth = useAuthStore();
  const target = resolveAdminPath(to.path, {
    token: auth.token,
    role: auth.role,
  });
  if (target !== to.path) {
    return { path: target, query: { redirect: to.fullPath } };
  }
  return true;
});
