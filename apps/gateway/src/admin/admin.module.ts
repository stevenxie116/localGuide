import { Module } from '@nestjs/common';

import { AdminActivitiesController } from './activities/admin-activities.controller';
import { AdminActivitiesService } from './activities/admin-activities.service';
import { AdminActivityCategoriesController } from './activity-categories/admin-activity-categories.controller';
import { AdminActivityCategoriesService } from './activity-categories/admin-activity-categories.service';
import { AdminActivityOrdersController } from './activity-orders/admin-activity-orders.controller';
import { AdminActivityOrdersService } from './activity-orders/admin-activity-orders.service';
import { AdminAdBannersController } from './ad-banners/admin-ad-banners.controller';
import { AdminAdBannersService } from './ad-banners/admin-ad-banners.service';
import { AdminAdCategoriesController } from './ad-categories/admin-ad-categories.controller';
import { AdminAdCategoriesService } from './ad-categories/admin-ad-categories.service';
import { AdminDataService } from './admin-data.service';
import { AdminAgenciesController } from './agencies/admin-agencies.controller';
import { AdminAgenciesService } from './agencies/admin-agencies.service';
import { AdminAgencyLedgerController } from './agency-ledger/admin-agency-ledger.controller';
import { AdminAgencyLedgerService } from './agency-ledger/admin-agency-ledger.service';
import { AdminAnalyticsController } from './analytics/admin-analytics.controller';
import { AdminAnalyticsService } from './analytics/admin-analytics.service';
import { AdminArticleCategoriesController } from './article-categories/admin-article-categories.controller';
import { AdminArticleCategoriesService } from './article-categories/admin-article-categories.service';
import { AdminArticlesController } from './articles/admin-articles.controller';
import { AdminArticlesService } from './articles/admin-articles.service';
import { AdminAuditController } from './audit/admin-audit.controller';
import { AdminAuditService } from './audit/admin-audit.service';
import { AdminAuthController } from './auth/admin-auth.controller';
import { AdminAuthService } from './auth/admin-auth.service';
import { AdminBrowsingRecordsController } from './browsing-records/admin-browsing-records.controller';
import { AdminBrowsingRecordsService } from './browsing-records/admin-browsing-records.service';
import { AdminDashboardController } from './dashboard/admin-dashboard.controller';
import { AdminDashboardService } from './dashboard/admin-dashboard.service';
import { AdminDistressNotificationsController } from './distress-notifications/admin-distress-notifications.controller';
import { AdminDistressNotificationsService } from './distress-notifications/admin-distress-notifications.service';
import { AdminDistributorLedgerController } from './distributor-ledger/admin-distributor-ledger.controller';
import { AdminDistributorLedgerService } from './distributor-ledger/admin-distributor-ledger.service';
import { AdminDistributorsController } from './distributors/admin-distributors.controller';
import { AdminDistributorsService } from './distributors/admin-distributors.service';
import { AdminDynamicPostsController } from './dynamic-posts/admin-dynamic-posts.controller';
import { AdminDynamicPostsService } from './dynamic-posts/admin-dynamic-posts.service';
import { AdminEscortLedgerController } from './escort-ledger/admin-escort-ledger.controller';
import { AdminEscortLedgerService } from './escort-ledger/admin-escort-ledger.service';
import { AdminEscortsController } from './escorts/admin-escorts.controller';
import { AdminEscortsService } from './escorts/admin-escorts.service';
import { AdminItineraryRecordsController } from './itinerary-records/admin-itinerary-records.controller';
import { AdminItineraryRecordsService } from './itinerary-records/admin-itinerary-records.service';
import { AdminMarketingController } from './marketing/admin-marketing.controller';
import { AdminMarketingService } from './marketing/admin-marketing.service';
import { AdminMerchantLedgerController } from './merchant-ledger/admin-merchant-ledger.controller';
import { AdminMerchantLedgerService } from './merchant-ledger/admin-merchant-ledger.service';
import { AdminMerchantsController } from './merchants/admin-merchants.controller';
import { AdminMerchantsService } from './merchants/admin-merchants.service';
import { AdminOrdersController } from './orders/admin-orders.controller';
import { AdminOrdersService } from './orders/admin-orders.service';
import { AdminPlatformLedgerController } from './platform-ledger/admin-platform-ledger.controller';
import { AdminPlatformLedgerService } from './platform-ledger/admin-platform-ledger.service';
import { AdminQualityController } from './quality/admin-quality.controller';
import { AdminQualityService } from './quality/admin-quality.service';
import { AdminRechargeRecordsController } from './recharge-records/admin-recharge-records.controller';
import { AdminRechargeRecordsService } from './recharge-records/admin-recharge-records.service';
import { AdminRefundRecordsController } from './refund-records/admin-refund-records.controller';
import { AdminRefundRecordsService } from './refund-records/admin-refund-records.service';
import { AdminRewardRecordsController } from './reward-records/admin-reward-records.controller';
import { AdminRewardRecordsService } from './reward-records/admin-reward-records.service';
import { AdminServiceCategoriesController } from './service-categories/admin-service-categories.controller';
import { AdminServiceCategoriesService } from './service-categories/admin-service-categories.service';
import { AdminServiceReviewTagsController } from './service-review-tags/admin-service-review-tags.controller';
import { AdminServiceReviewTagsService } from './service-review-tags/admin-service-review-tags.service';
import { AdminServiceReviewsController } from './service-reviews/admin-service-reviews.controller';
import { AdminServiceReviewsService } from './service-reviews/admin-service-reviews.service';
import { AdminServicesController } from './services/admin-services.controller';
import { AdminServicesService } from './services/admin-services.service';
import { AdminSupportController } from './support/admin-support.controller';
import { AdminSupportService } from './support/admin-support.service';
import { AdminSystemController } from './system/admin-system.controller';
import { AdminSystemService } from './system/admin-system.service';
import { AdminSystemNoticesController } from './system-notices/admin-system-notices.controller';
import { AdminSystemNoticesService } from './system-notices/admin-system-notices.service';
import { AdminTaskBidsController } from './task-bids/admin-task-bids.controller';
import { AdminTaskBidsService } from './task-bids/admin-task-bids.service';
import { AdminTaskListingsController } from './task-listings/admin-task-listings.controller';
import { AdminTaskListingsService } from './task-listings/admin-task-listings.service';
import { AdminUploadsController } from './uploads/admin-uploads.controller';
import { AdminUploadsService } from './uploads/admin-uploads.service';
import { AdminUrgeRecordsController } from './urge-records/admin-urge-records.controller';
import { AdminUrgeRecordsService } from './urge-records/admin-urge-records.service';
import { AdminUserTagsController } from './user-tags/admin-user-tags.controller';
import { AdminUserTagsService } from './user-tags/admin-user-tags.service';
import { AdminUsersController } from './users/admin-users.controller';
import { AdminUsersService } from './users/admin-users.service';
import { AdminWithdrawalAccountsController } from './withdrawal-accounts/admin-withdrawal-accounts.controller';
import { AdminWithdrawalAccountsService } from './withdrawal-accounts/admin-withdrawal-accounts.service';

@Module({
  controllers: [
    AdminActivityCategoriesController,
    AdminActivitiesController,
    AdminAdCategoriesController,
    AdminAdBannersController,
    AdminArticleCategoriesController,
    AdminArticlesController,
    AdminDistressNotificationsController,
    AdminAuthController,
    AdminAgencyLedgerController,
    AdminAgenciesController,
    AdminActivityOrdersController,
    AdminAnalyticsController,
    AdminAuditController,
    AdminDashboardController,
    AdminUsersController,
    AdminUserTagsController,
    AdminBrowsingRecordsController,
    AdminDynamicPostsController,
    AdminDistributorsController,
    AdminDistributorLedgerController,
    AdminEscortLedgerController,
    AdminEscortsController,
    AdminItineraryRecordsController,
    AdminMarketingController,
    AdminMerchantsController,
    AdminMerchantLedgerController,
    AdminOrdersController,
    AdminPlatformLedgerController,
    AdminRechargeRecordsController,
    AdminRefundRecordsController,
    AdminRewardRecordsController,
    AdminServiceCategoriesController,
    AdminServiceReviewTagsController,
    AdminServiceReviewsController,
    AdminServicesController,
    AdminTaskBidsController,
    AdminTaskListingsController,
    AdminUrgeRecordsController,
    AdminUploadsController,
    AdminWithdrawalAccountsController,
    AdminQualityController,
    AdminSupportController,
    AdminSystemNoticesController,
    AdminSystemController,
  ],
  providers: [
    AdminActivityCategoriesService,
    AdminActivitiesService,
    AdminAdCategoriesService,
    AdminAdBannersService,
    AdminArticleCategoriesService,
    AdminArticlesService,
    AdminDistressNotificationsService,
    AdminDataService,
    AdminAgencyLedgerService,
    AdminAgenciesService,
    AdminActivityOrdersService,
    AdminAnalyticsService,
    AdminAuditService,
    AdminAuthService,
    AdminDashboardService,
    AdminUsersService,
    AdminUserTagsService,
    AdminBrowsingRecordsService,
    AdminDynamicPostsService,
    AdminDistributorsService,
    AdminDistributorLedgerService,
    AdminEscortLedgerService,
    AdminEscortsService,
    AdminItineraryRecordsService,
    AdminMarketingService,
    AdminMerchantsService,
    AdminMerchantLedgerService,
    AdminOrdersService,
    AdminPlatformLedgerService,
    AdminRechargeRecordsService,
    AdminRefundRecordsService,
    AdminRewardRecordsService,
    AdminServiceCategoriesService,
    AdminServiceReviewTagsService,
    AdminServiceReviewsService,
    AdminServicesService,
    AdminTaskBidsService,
    AdminTaskListingsService,
    AdminUrgeRecordsService,
    AdminUploadsService,
    AdminWithdrawalAccountsService,
    AdminQualityService,
    AdminSupportService,
    AdminSystemNoticesService,
    AdminSystemService,
  ],
})
export class AdminModule {}
