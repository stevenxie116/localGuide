<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';

import {
  fetchMarketingActivities,
  fetchMarketingBanners,
  fetchMarketingCoupons,
  fetchMarketingPushes,
  fetchPointsRewards,
  fetchPointsRules,
  fetchReferralRules,
} from '@/api/marketing';
import type {
  MarketingActivity,
  MarketingBanner,
  MarketingCoupon,
  MarketingPush,
  PointsReward,
  PointsRule,
  ReferralRule,
} from '@/types/admin';

const loading = ref(false);
const activeTab = ref('banners');
const banners = ref<MarketingBanner[]>([]);
const activities = ref<MarketingActivity[]>([]);
const coupons = ref<MarketingCoupon[]>([]);
const pushes = ref<MarketingPush[]>([]);
const referralRules = ref<ReferralRule[]>([]);
const pointsRules = ref<PointsRule[]>([]);
const pointsRewards = ref<PointsReward[]>([]);
const bannerVisible = ref(false);
const activityVisible = ref(false);
const couponVisible = ref(false);
const pushVisible = ref(false);
const currentBanner = ref<MarketingBanner | null>(null);

const bannerForm = reactive({
  title: '',
  position: 'home_carousel',
  imageUrl: '',
  jumpUrl: '',
  startAt: '',
  endAt: '',
});

const activityForm = reactive({
  name: '',
  type: 'limited_discount',
  condition: '',
  displayScope: '',
  startAt: '',
  endAt: '',
});

const couponForm = reactive({
  name: '',
  amount: 50,
  threshold: 199,
  targetGroup: 'new_user',
});

const pushForm = reactive({
  channel: 'app',
  title: '',
  content: '',
  triggerCondition: '',
  targetGroup: '',
});

const positionMap: Record<string, string> = {
  home_carousel: '首页轮播图',
  recommend_slot: '推荐位',
  popup: '弹窗广告',
};

const activityTypeMap: Record<string, string> = {
  limited_discount: '限时折扣',
  full_reduction: '满减',
  first_order: '首单优惠',
};

const targetGroupMap: Record<string, string> = {
  new_user: '新人',
  silent_user: '沉默用户',
  high_value_user: '高价值用户',
  all: '全量用户',
};

const channelMap: Record<string, string> = {
  app: 'APP推送',
  sms: '短信',
  inbox: '站内信',
};

const statusTotal = computed(() => ({
  onlineBanners: banners.value.filter((item) => item.status === 'online').length,
  runningActivities: activities.value.filter((item) => item.status === 'running').length,
  activeCoupons: coupons.value.filter((item) => item.status === 'active').length,
  scheduledPushes: pushes.value.filter((item) => item.status === 'scheduled').length,
}));

async function load() {
  loading.value = true;
  try {
    const [bannerRows, activityRows, couponRows, pushRows, referralRows, pointsRuleRows, rewardRows] =
      await Promise.all([
        fetchMarketingBanners(),
        fetchMarketingActivities(),
        fetchMarketingCoupons(),
        fetchMarketingPushes(),
        fetchReferralRules(),
        fetchPointsRules(),
        fetchPointsRewards(),
      ]);
    banners.value = bannerRows;
    activities.value = activityRows;
    coupons.value = couponRows;
    pushes.value = pushRows;
    referralRules.value = referralRows;
    pointsRules.value = pointsRuleRows;
    pointsRewards.value = rewardRows;
  } finally {
    loading.value = false;
  }
}

function openBanner(row?: MarketingBanner) {
  currentBanner.value = row ?? null;
  bannerForm.title = row?.title ?? '';
  bannerForm.position = row?.position ?? 'home_carousel';
  bannerForm.imageUrl = row?.imageUrl ?? '';
  bannerForm.jumpUrl = row?.jumpUrl ?? '';
  bannerForm.startAt = row?.startAt ?? '';
  bannerForm.endAt = row?.endAt ?? '';
  bannerVisible.value = true;
}

function saveBanner() {
  if (!bannerForm.title.trim()) {
    ElMessage.warning('请填写广告标题');
    return;
  }
  if (currentBanner.value) {
    Object.assign(currentBanner.value, bannerForm);
  } else {
    banners.value.unshift({
      bannerId: `bn_${Date.now()}`,
      ...bannerForm,
      position: bannerForm.position as MarketingBanner['position'],
      status: 'draft',
    });
  }
  bannerVisible.value = false;
  ElMessage.success('Banner/广告位已保存');
}

function saveActivity() {
  if (!activityForm.name.trim()) {
    ElMessage.warning('请填写活动名称');
    return;
  }
  activities.value.unshift({
    activityId: `ac_${Date.now()}`,
    ...activityForm,
    type: activityForm.type as MarketingActivity['type'],
    status: 'draft',
  });
  activityVisible.value = false;
  ElMessage.success('活动已创建');
}

function saveCoupon() {
  coupons.value.unshift({
    couponId: `cp_${Date.now()}`,
    ...couponForm,
    targetGroup: couponForm.targetGroup as MarketingCoupon['targetGroup'],
    issuedCount: 0,
    usedCount: 0,
    status: 'active',
  });
  couponVisible.value = false;
  ElMessage.success('优惠券已创建，可用于定向发放');
}

function voidCoupon(row: MarketingCoupon) {
  row.status = 'voided';
  ElMessage.success('优惠券已作废');
}

function savePush() {
  pushes.value.unshift({
    pushId: `ps_${Date.now()}`,
    ...pushForm,
    channel: pushForm.channel as MarketingPush['channel'],
    status: 'draft',
  });
  pushVisible.value = false;
  ElMessage.success('推送任务已保存');
}

function toggleEnabled(row: ReferralRule | PointsRule | PointsReward) {
  row.enabled = !row.enabled;
  ElMessage.success(row.enabled ? '规则已启用' : '规则已停用');
}

function publish(row: MarketingBanner | MarketingActivity | MarketingPush) {
  if ('bannerId' in row) row.status = 'online';
  if ('activityId' in row) row.status = 'running';
  if ('pushId' in row) row.status = 'scheduled';
  ElMessage.success('状态已更新');
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="page-stack" v-loading="loading">
    <el-row :gutter="16">
      <el-col :span="6">
        <el-card shadow="never" class="metric">
          <div class="metric-value">{{ statusTotal.onlineBanners }}</div>
          <div class="metric-label">在线广告位</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="never" class="metric">
          <div class="metric-value">{{ statusTotal.runningActivities }}</div>
          <div class="metric-label">进行中活动</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="never" class="metric">
          <div class="metric-value">{{ statusTotal.activeCoupons }}</div>
          <div class="metric-label">有效优惠券</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="never" class="metric">
          <div class="metric-value">{{ statusTotal.scheduledPushes }}</div>
          <div class="metric-label">待发送推送</div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>营销运营</span>
          <el-button type="primary" @click="load">刷新</el-button>
        </div>
      </template>

      <el-tabs v-model="activeTab">
        <el-tab-pane label="Banner/广告位管理" name="banners">
          <div class="toolbar"><el-button type="primary" @click="openBanner()">新增广告位</el-button></div>
          <el-table :data="banners" border>
            <el-table-column prop="title" label="标题" min-width="160" />
            <el-table-column label="展示位置" width="140">
              <template #default="{ row }">{{ positionMap[row.position] }}</template>
            </el-table-column>
            <el-table-column prop="jumpUrl" label="跳转链接" min-width="220" />
            <el-table-column label="展示时段" min-width="260">
              <template #default="{ row }">{{ row.startAt }} - {{ row.endAt }}</template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100" />
            <el-table-column label="操作" width="170">
              <template #default="{ row }">
                <el-button link type="primary" @click="openBanner(row)">编辑</el-button>
                <el-button link type="success" @click="publish(row)">上线</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="活动管理" name="activities">
          <div class="toolbar"><el-button type="primary" @click="activityVisible = true">创建活动</el-button></div>
          <el-table :data="activities" border>
            <el-table-column prop="name" label="活动名称" min-width="160" />
            <el-table-column label="活动类型" width="130">
              <template #default="{ row }">{{ activityTypeMap[row.type] }}</template>
            </el-table-column>
            <el-table-column prop="condition" label="参与条件" />
            <el-table-column prop="displayScope" label="展示范围" />
            <el-table-column label="活动时段" min-width="260">
              <template #default="{ row }">{{ row.startAt }} - {{ row.endAt }}</template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100" />
            <el-table-column label="操作" width="120">
              <template #default="{ row }"><el-button link type="success" @click="publish(row)">发布</el-button></template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="优惠券管理" name="coupons">
          <div class="toolbar"><el-button type="primary" @click="couponVisible = true">创建优惠券</el-button></div>
          <el-table :data="coupons" border>
            <el-table-column prop="name" label="优惠券" min-width="160" />
            <el-table-column label="面额/门槛" width="140">
              <template #default="{ row }">¥{{ row.amount }} / 满{{ row.threshold }}</template>
            </el-table-column>
            <el-table-column label="定向发放" width="140">
              <template #default="{ row }">{{ targetGroupMap[row.targetGroup] }}</template>
            </el-table-column>
            <el-table-column prop="issuedCount" label="发放数" width="100" />
            <el-table-column prop="usedCount" label="使用数" width="100" />
            <el-table-column prop="status" label="状态" width="100" />
            <el-table-column label="操作" width="130">
              <template #default="{ row }"><el-button link type="danger" @click="voidCoupon(row)">作废</el-button></template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="推送管理" name="pushes">
          <div class="toolbar"><el-button type="primary" @click="pushVisible = true">配置推送</el-button></div>
          <el-table :data="pushes" border>
            <el-table-column label="渠道" width="110">
              <template #default="{ row }">{{ channelMap[row.channel] }}</template>
            </el-table-column>
            <el-table-column prop="title" label="标题" min-width="160" />
            <el-table-column prop="content" label="内容" />
            <el-table-column prop="triggerCondition" label="触发条件" />
            <el-table-column prop="targetGroup" label="目标人群" width="160" />
            <el-table-column prop="status" label="状态" width="100" />
            <el-table-column label="操作" width="120">
              <template #default="{ row }"><el-button link type="success" @click="publish(row)">排期</el-button></template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="邀请返利配置" name="referral">
          <el-table :data="referralRules" border>
            <el-table-column prop="rewardType" label="奖励类型" width="120" />
            <el-table-column prop="inviterReward" label="邀请人奖励" />
            <el-table-column prop="inviteeReward" label="被邀请人奖励" />
            <el-table-column prop="condition" label="达成条件" />
            <el-table-column label="状态" width="100">
              <template #default="{ row }">{{ row.enabled ? '启用' : '停用' }}</template>
            </el-table-column>
            <el-table-column label="操作" width="120">
              <template #default="{ row }"><el-button link type="primary" @click="toggleEnabled(row)">{{ row.enabled ? '停用' : '启用' }}</el-button></template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="积分体系管理" name="points">
          <el-row :gutter="16">
            <el-col :span="12">
              <el-card shadow="never">
                <template #header>积分获取规则</template>
                <el-table :data="pointsRules" border>
                  <el-table-column prop="scene" label="场景" />
                  <el-table-column prop="points" label="积分" width="90" />
                  <el-table-column prop="limit" label="限制" />
                  <el-table-column label="操作" width="100">
                    <template #default="{ row }"><el-button link type="primary" @click="toggleEnabled(row)">{{ row.enabled ? '停用' : '启用' }}</el-button></template>
                  </el-table-column>
                </el-table>
              </el-card>
            </el-col>
            <el-col :span="12">
              <el-card shadow="never">
                <template #header>可兑换商品/服务</template>
                <el-table :data="pointsRewards" border>
                  <el-table-column prop="name" label="兑换项" />
                  <el-table-column prop="pointsCost" label="兑换积分" width="110" />
                  <el-table-column prop="stock" label="库存" width="80" />
                  <el-table-column label="操作" width="100">
                    <template #default="{ row }"><el-button link type="primary" @click="toggleEnabled(row)">{{ row.enabled ? '停用' : '启用' }}</el-button></template>
                  </el-table-column>
                </el-table>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog v-model="bannerVisible" title="Banner/广告位配置" width="620px">
      <el-form label-width="96px">
        <el-form-item label="标题"><el-input v-model="bannerForm.title" /></el-form-item>
        <el-form-item label="展示位置">
          <el-select v-model="bannerForm.position">
            <el-option v-for="(label, value) in positionMap" :key="value" :label="label" :value="value" />
          </el-select>
        </el-form-item>
        <el-form-item label="图片地址"><el-input v-model="bannerForm.imageUrl" /></el-form-item>
        <el-form-item label="跳转链接"><el-input v-model="bannerForm.jumpUrl" /></el-form-item>
        <el-form-item label="开始时间"><el-input v-model="bannerForm.startAt" placeholder="YYYY-MM-DD HH:mm:ss" /></el-form-item>
        <el-form-item label="结束时间"><el-input v-model="bannerForm.endAt" placeholder="YYYY-MM-DD HH:mm:ss" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="bannerVisible = false">取消</el-button>
        <el-button type="primary" @click="saveBanner">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="activityVisible" title="创建营销活动" width="620px">
      <el-form label-width="96px">
        <el-form-item label="活动名称"><el-input v-model="activityForm.name" /></el-form-item>
        <el-form-item label="活动类型">
          <el-select v-model="activityForm.type">
            <el-option v-for="(label, value) in activityTypeMap" :key="value" :label="label" :value="value" />
          </el-select>
        </el-form-item>
        <el-form-item label="参与条件"><el-input v-model="activityForm.condition" /></el-form-item>
        <el-form-item label="展示范围"><el-input v-model="activityForm.displayScope" /></el-form-item>
        <el-form-item label="开始时间"><el-input v-model="activityForm.startAt" /></el-form-item>
        <el-form-item label="结束时间"><el-input v-model="activityForm.endAt" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="activityVisible = false">取消</el-button>
        <el-button type="primary" @click="saveActivity">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="couponVisible" title="创建优惠券" width="560px">
      <el-form label-width="96px">
        <el-form-item label="券名称"><el-input v-model="couponForm.name" /></el-form-item>
        <el-form-item label="面额"><el-input-number v-model="couponForm.amount" :min="1" /></el-form-item>
        <el-form-item label="使用门槛"><el-input-number v-model="couponForm.threshold" :min="0" /></el-form-item>
        <el-form-item label="定向人群">
          <el-select v-model="couponForm.targetGroup">
            <el-option v-for="(label, value) in targetGroupMap" :key="value" :label="label" :value="value" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="couponVisible = false">取消</el-button>
        <el-button type="primary" @click="saveCoupon">创建并发放</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="pushVisible" title="配置推送" width="620px">
      <el-form label-width="96px">
        <el-form-item label="渠道">
          <el-select v-model="pushForm.channel">
            <el-option v-for="(label, value) in channelMap" :key="value" :label="label" :value="value" />
          </el-select>
        </el-form-item>
        <el-form-item label="标题"><el-input v-model="pushForm.title" /></el-form-item>
        <el-form-item label="内容"><el-input v-model="pushForm.content" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="触发条件"><el-input v-model="pushForm.triggerCondition" /></el-form-item>
        <el-form-item label="目标人群"><el-input v-model="pushForm.targetGroup" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="pushVisible = false">取消</el-button>
        <el-button type="primary" @click="savePush">保存推送</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.page-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 600;
}

.metric {
  min-height: 112px;
}

.metric-value {
  font-size: 30px;
  font-weight: 800;
  color: var(--hp-text-primary);
}

.metric-label {
  color: var(--hp-text-tertiary);
  font-size: 12px;
}

.toolbar {
  margin-bottom: 12px;
}
</style>
