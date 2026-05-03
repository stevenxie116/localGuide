<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { fetchMerchantManagementOverview } from '@/api/merchants';
import type { MerchantManagementOverview } from '@/types/admin';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const overview = ref<MerchantManagementOverview | null>(null);

const tabPathMap = {
  list: '/merchants',
  categories: '/merchants/categories',
  deals: '/merchants/group-deals',
  reviews: '/merchants/order-reviews',
};

const activeTab = ref(resolveTab(route.path));

const merchantStats = computed(() => {
  const rows = overview.value?.merchants ?? [];
  return [
    { label: '商家总数', value: rows.length },
    { label: '营业中', value: rows.filter((item) => item.businessStatus === 'open').length },
    { label: '总营业额', value: rows.reduce((sum, item) => sum + item.totalRevenue, 0), money: true },
    { label: '累计利润', value: rows.reduce((sum, item) => sum + item.accumulatedProfit, 0), money: true },
  ];
});

function resolveTab(path: string) {
  if (path.includes('/categories')) return 'categories';
  if (path.includes('/group-deals')) return 'deals';
  if (path.includes('/order-reviews')) return 'reviews';
  return 'list';
}

async function load() {
  loading.value = true;
  try {
    overview.value = await fetchMerchantManagementOverview();
  } finally {
    loading.value = false;
  }
}

function changeTab(tab: string | number) {
  const nextPath = tabPathMap[tab as keyof typeof tabPathMap];
  if (nextPath && nextPath !== route.path) void router.push(nextPath);
}

function money(value: number) {
  return `¥${value.toFixed(2)}`;
}

function percent(value: number) {
  return `${Math.round(value * 100)}%`;
}

function businessStatusLabel(status: MerchantManagementOverview['merchants'][number]['businessStatus']) {
  return status === 'open' ? '营业中' : status === 'closed' ? '已打烊' : '休息中';
}

function dealStatusLabel(status: MerchantManagementOverview['groupDeals'][number]['status']) {
  return status === 'on_sale' ? '上架中' : status === 'sold_out' ? '已售罄' : '已下架';
}

function auditStatusLabel(status: MerchantManagementOverview['orderReviews'][number]['auditStatus']) {
  return status === 'approved' ? '已通过' : status === 'rejected' ? '已驳回' : '待审核';
}

watch(
  () => route.path,
  (path) => {
    activeTab.value = resolveTab(path);
  },
);

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="page-stack" v-loading="loading">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>商家管理</span>
          <el-button type="primary" @click="load">刷新数据</el-button>
        </div>
      </template>
      <div class="stat-grid">
        <div v-for="item in merchantStats" :key="item.label" class="stat-card">
          <span>{{ item.label }}</span>
          <strong>{{ item.money ? money(item.value) : item.value }}</strong>
        </div>
      </div>
    </el-card>

    <el-card shadow="never" class="module-card">
      <el-tabs v-model="activeTab" @tab-change="changeTab">
        <el-tab-pane label="商家列表" name="list">
          <el-table :data="overview?.merchants ?? []" border>
            <el-table-column prop="shopName" label="店铺名称" min-width="170" />
            <el-table-column prop="boundUser" label="绑定用户" width="110" />
            <el-table-column prop="contactPhone" label="联系方式" min-width="130" />
            <el-table-column label="余额" width="110"><template #default="{ row }">{{ money(row.balance) }}</template></el-table-column>
            <el-table-column prop="city" label="所属城市" width="110" />
            <el-table-column prop="realName" label="真实姓名" width="110" />
            <el-table-column label="上班时间" min-width="130"><template #default="{ row }">{{ row.workStartTime }}-{{ row.workEndTime }}</template></el-table-column>
            <el-table-column label="营业情况" width="100"><template #default="{ row }"><el-tag :type="row.businessStatus === 'open' ? 'success' : 'info'">{{ businessStatusLabel(row.businessStatus) }}</el-tag></template></el-table-column>
            <el-table-column prop="virtualOrderCount" label="虚拟订单量" width="110" />
            <el-table-column prop="actualOrderCount" label="实际总订单量" width="120" />
            <el-table-column label="总营业额" width="120"><template #default="{ row }">{{ money(row.totalRevenue) }}</template></el-table-column>
            <el-table-column label="分成比例" width="100"><template #default="{ row }">{{ percent(row.commissionRate) }}</template></el-table-column>
            <el-table-column label="累计利润" width="120"><template #default="{ row }">{{ money(row.accumulatedProfit) }}</template></el-table-column>
            <el-table-column prop="rating" label="评分" width="80" />
            <el-table-column label="是否禁用" width="100"><template #default="{ row }"><el-switch v-model="row.disabled" /></template></el-table-column>
            <el-table-column prop="loginAt" label="登录时间" min-width="160" />
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="商家分类" name="categories">
          <el-table :data="overview?.categories ?? []" border>
            <el-table-column prop="name" label="名称" />
            <el-table-column prop="sort" label="排序" />
            <el-table-column label="是否显示"><template #default="{ row }"><el-switch v-model="row.visible" /></template></el-table-column>
            <el-table-column prop="createdAt" label="创建时间" />
            <el-table-column prop="updatedAt" label="更新时间" />
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="套餐团购" name="deals">
          <el-table :data="overview?.groupDeals ?? []" border>
            <el-table-column prop="packageInfo" label="套餐信息" min-width="220" />
            <el-table-column prop="merchantName" label="所属商户" min-width="150" />
            <el-table-column prop="categoryName" label="所属分类" />
            <el-table-column prop="validPeriod" label="有效期" min-width="190" />
            <el-table-column prop="useTime" label="使用时间" />
            <el-table-column prop="maxStock" label="最大库存" />
            <el-table-column prop="actualOrderCount" label="实际单量" />
            <el-table-column prop="virtualOrderCount" label="虚拟单量" />
            <el-table-column prop="viewCount" label="浏览量" />
            <el-table-column label="套餐状态"><template #default="{ row }"><el-tag :type="row.status === 'on_sale' ? 'success' : 'info'">{{ dealStatusLabel(row.status) }}</el-tag></template></el-table-column>
            <el-table-column prop="rating" label="评分" />
            <el-table-column prop="createdAt" label="添加时间" min-width="160" />
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="订单评论" name="reviews">
          <el-table :data="overview?.orderReviews ?? []" border>
            <el-table-column prop="userName" label="用户" />
            <el-table-column prop="content" label="内容" min-width="220" />
            <el-table-column label="评论图片"><template #default="{ row }">{{ row.images.length ? `${row.images.length}张` : '无' }}</template></el-table-column>
            <el-table-column prop="orderNo" label="订单编号" min-width="160" />
            <el-table-column prop="merchantName" label="商家" min-width="150" />
            <el-table-column prop="packageName" label="套餐" min-width="150" />
            <el-table-column prop="rating" label="评分" />
            <el-table-column prop="category" label="评论类别" />
            <el-table-column label="审核状态"><template #default="{ row }"><el-tag :type="row.auditStatus === 'approved' ? 'success' : row.auditStatus === 'rejected' ? 'danger' : 'warning'">{{ auditStatusLabel(row.auditStatus) }}</el-tag></template></el-table-column>
            <el-table-column prop="rejectReason" label="驳回原因" min-width="160" />
            <el-table-column prop="createdAt" label="创建时间" min-width="160" />
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>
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

.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.stat-card {
  min-height: 88px;
  padding: 18px;
  border: 1px solid var(--hp-border);
  border-radius: 10px;
  background: #fff;
}

.stat-card span {
  color: var(--hp-text-tertiary);
  font-size: 13px;
}

.stat-card strong {
  display: block;
  margin-top: 10px;
  color: var(--hp-text-primary);
  font-size: 24px;
}

.module-card {
  min-height: calc(100vh - 236px);
}
</style>
