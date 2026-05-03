import { AppConfigModule } from '@helpplay/config';
import { LoggerModule } from '@helpplay/logger';
import { AppMongoModule } from '@helpplay/mongo';
import { Module } from '@nestjs/common';

import { ActivitiesModule } from './activities/activities.module';
import { ActivityCategoriesModule } from './activity-categories/activity-categories.module';
import { AdBannersModule } from './ad-banners/ad-banners.module';
import { AdCategoriesModule } from './ad-categories/ad-categories.module';
import { AgenciesModule } from './agencies/agencies.module';
import { AgencyLedgerModule } from './agency-ledger/agency-ledger.module';
import { ArticleCategoriesModule } from './article-categories/article-categories.module';
import { ArticlesModule } from './articles/articles.module';
import { BrowsingRecordsModule } from './browsing-records/browsing-records.module';
import { DistressNotificationsModule } from './distress-notifications/distress-notifications.module';
import { DistributorLedgerModule } from './distributor-ledger/distributor-ledger.module';
import { DistributorsModule } from './distributors/distributors.module';
import { DynamicPostsModule } from './dynamic-posts/dynamic-posts.module';
import { EscortLedgerModule } from './escort-ledger/escort-ledger.module';
import { EscortsModule } from './escorts/escorts.module';
import { HealthController } from './health/health.controller';
import { ItineraryRecordsModule } from './itinerary-records/itinerary-records.module';
import { MerchantLedgerModule } from './merchant-ledger/merchant-ledger.module';
import { PlatformLedgerModule } from './platform-ledger/platform-ledger.module';
import { RechargeRecordsModule } from './recharge-records/recharge-records.module';
import { RefundRecordsModule } from './refund-records/refund-records.module';
import { RewardRecordsModule } from './reward-records/reward-records.module';
import { ServiceCategoriesModule } from './service-categories/service-categories.module';
import { ServiceReviewTagsModule } from './service-review-tags/service-review-tags.module';
import { ServiceReviewsModule } from './service-reviews/service-reviews.module';
import { ServicesModule } from './services/services.module';
import { SystemNoticesModule } from './system-notices/system-notices.module';
import { TaskBidsModule } from './task-bids/task-bids.module';
import { TaskListingsModule } from './task-listings/task-listings.module';
import { UrgeRecordsModule } from './urge-records/urge-records.module';
import { UserTagsModule } from './user-tags/user-tags.module';
import { WithdrawalAccountsModule } from './withdrawal-accounts/withdrawal-accounts.module';

@Module({
  imports: [
    AppConfigModule,
    LoggerModule.forRoot('evaluation-service'),
    AppMongoModule.forService(process.env['MONGO_DB_EVALUATION'] ?? 'hp_evaluation'),
    AdBannersModule,
    AdCategoriesModule,
    ActivityCategoriesModule,
    ActivitiesModule,
    AgencyLedgerModule,
    AgenciesModule,
    ArticleCategoriesModule,
    ArticlesModule,
    BrowsingRecordsModule,
    DistressNotificationsModule,
    DynamicPostsModule,
    DistributorsModule,
    DistributorLedgerModule,
    EscortLedgerModule,
    EscortsModule,
    ItineraryRecordsModule,
    MerchantLedgerModule,
    PlatformLedgerModule,
    RechargeRecordsModule,
    RefundRecordsModule,
    RewardRecordsModule,
    ServiceCategoriesModule,
    ServiceReviewTagsModule,
    ServiceReviewsModule,
    ServicesModule,
    SystemNoticesModule,
    TaskBidsModule,
    TaskListingsModule,
    UrgeRecordsModule,
    UserTagsModule,
    WithdrawalAccountsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
