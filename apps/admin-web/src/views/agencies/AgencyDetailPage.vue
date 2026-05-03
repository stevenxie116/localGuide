<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { fetchAgencyDetail } from '@/api/agencies';
import type { AgencyDetail, AgencySubordinateTab } from '@/types/admin';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const detail = ref<AgencyDetail | null>(null);
const activeTab = ref<AgencySubordinateTab>('basic');

function money(value?: number) {
  return (value ?? 0).toFixed(2);
}

function percent(value?: number) {
  return `${value ?? 0}%`;
}

const currentRows = computed(() => {
  if (!detail.value) return [];
  if (activeTab.value === 'escorts') return detail.value.subordinates.escorts;
  if (activeTab.value === 'users') return detail.value.subordinates.users;
  if (activeTab.value === 'merchants') return detail.value.subordinates.merchants;
  if (activeTab.value === 'distributors') return detail.value.subordinates.distributors;
  return [];
});

async function load() {
  if (typeof route.params.agencyId !== 'string') return;
  loading.value = true;
  try {
    detail.value = await fetchAgencyDetail(route.params.agencyId);
  } finally {
    loading.value = false;
  }
}

function goBack() {
  void router.push('/agencies');
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="agency-detail-page" v-loading="loading">
    <div class="detail-header">
      <el-button link type="primary" @click="goBack">← 返回</el-button>
      <span class="detail-title">代理商详情</span>
    </div>

    <el-card shadow="never" class="section-card">
      <template #header>基本信息</template>
      <el-descriptions :column="2" border v-if="detail">
        <el-descriptions-item label="头像">
          <el-avatar :size="64" :src="detail.avatar">{{ detail.name.slice(0, 1) }}</el-avatar>
        </el-descriptions-item>
        <el-descriptions-item label="姓名">{{ detail.name }}</el-descriptions-item>
        <el-descriptions-item label="电话">{{ detail.phone }}</el-descriptions-item>
        <el-descriptions-item label="余额">{{ money(detail.pendingSettlementAmount) }}</el-descriptions-item>
        <el-descriptions-item label="代理区域">{{ detail.serviceCity || '无' }}</el-descriptions-item>
        <el-descriptions-item label="注册时间">{{ detail.registeredAt }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card shadow="never" class="section-card" v-if="detail">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="基础信息" name="basic">
          <div class="detail-grid">
            <el-card shadow="never">
              <template #header>登录信息</template>
              <el-descriptions :column="3" border>
                <el-descriptions-item label="关联用户">{{ detail.boundUser.nickname }}</el-descriptions-item>
                <el-descriptions-item label="登录账号">{{ detail.phone }}</el-descriptions-item>
                <el-descriptions-item label="禁用状态">{{ detail.disabled ? '已禁用' : '未禁用' }}</el-descriptions-item>
                <el-descriptions-item label="最近登录IP">{{ detail.latestLoginIp || '无' }}</el-descriptions-item>
                <el-descriptions-item label="最近登录时间">{{ detail.latestLoginAt || '-' }}</el-descriptions-item>
              </el-descriptions>
            </el-card>

            <el-card shadow="never">
              <template #header>业绩信息</template>
              <el-descriptions :column="4" border>
                <el-descriptions-item label="订单数量">{{ detail.totalOrderCount }}</el-descriptions-item>
                <el-descriptions-item label="订单业绩">{{ money(detail.totalIncome) }}</el-descriptions-item>
                <el-descriptions-item label="抽佣比例">{{ percent(detail.commissionRate) }}</el-descriptions-item>
                <el-descriptions-item label="佣金收益">{{ money(detail.totalIncome) }}</el-descriptions-item>
              </el-descriptions>
            </el-card>

            <el-card shadow="never">
              <template #header>下级统计</template>
              <el-descriptions :column="4" border>
                <el-descriptions-item label="用户数量">{{ detail.userCount }}人</el-descriptions-item>
                <el-descriptions-item label="达人数量">{{ detail.escortCount }}人</el-descriptions-item>
                <el-descriptions-item label="分销数量">{{ detail.distributorCount }}人</el-descriptions-item>
                <el-descriptions-item label="商家">{{ detail.subordinates.merchants.length }}人</el-descriptions-item>
              </el-descriptions>
            </el-card>
          </div>
        </el-tab-pane>

        <el-tab-pane label="下级达人" name="escorts" />
        <el-tab-pane label="下级用户" name="users" />
        <el-tab-pane label="下级商家" name="merchants" />
        <el-tab-pane label="下级分销商" name="distributors" />
      </el-tabs>

      <el-table v-if="activeTab !== 'basic'" :data="currentRows" class="subordinate-table">
        <el-table-column v-if="activeTab === 'escorts'" label="达人信息" min-width="180" prop="nickname" />
        <el-table-column v-if="activeTab === 'escorts'" label="性别" min-width="100" prop="gender" />
        <el-table-column v-if="activeTab === 'escorts'" label="业绩" min-width="120" prop="performanceAmount" />
        <el-table-column v-if="activeTab === 'escorts'" label="订单量" min-width="120" prop="orderCount" />
        <el-table-column v-if="activeTab === 'escorts'" label="佣金收益" min-width="120" prop="commissionIncome" />

        <el-table-column v-if="activeTab === 'users'" label="用户信息" min-width="180" prop="nickname" />
        <el-table-column v-if="activeTab === 'users'" label="性别" min-width="100" prop="gender" />
        <el-table-column v-if="activeTab === 'users'" label="消费订单数" min-width="120" prop="consumptionOrderCount" />
        <el-table-column v-if="activeTab === 'users'" label="消费金额" min-width="120" prop="consumptionAmount" />
        <el-table-column v-if="activeTab === 'users'" label="注册时间" min-width="160" prop="registeredAt" />

        <el-table-column v-if="activeTab === 'merchants'" label="商家信息" min-width="180" prop="shopName" />
        <el-table-column v-if="activeTab === 'merchants'" label="销售额" min-width="120" prop="salesAmount" />
        <el-table-column v-if="activeTab === 'merchants'" label="订单量" min-width="120" prop="orderCount" />
        <el-table-column v-if="activeTab === 'merchants'" label="退款额" min-width="120" prop="refundAmount" />
        <el-table-column v-if="activeTab === 'merchants'" label="入驻时间" min-width="160" prop="joinedAt" />

        <el-table-column v-if="activeTab === 'distributors'" label="分销商信息" min-width="180" prop="nickname" />
        <el-table-column v-if="activeTab === 'distributors'" label="性别" min-width="100" prop="gender" />
        <el-table-column v-if="activeTab === 'distributors'" label="订单数" min-width="120" prop="orderCount" />
        <el-table-column v-if="activeTab === 'distributors'" label="业绩" min-width="120" prop="performanceAmount" />
        <el-table-column v-if="activeTab === 'distributors'" label="佣金收益" min-width="120" prop="commissionIncome" />
        <el-table-column v-if="activeTab === 'distributors'" label="入驻时间" min-width="160" prop="joinedAt" />
      </el-table>

      <el-empty v-if="activeTab !== 'basic' && currentRows.length === 0" description="暂无数据" />
    </el-card>
  </div>
</template>

<style scoped>
.agency-detail-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.detail-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.detail-title {
  font-size: 18px;
  font-weight: 600;
  color: #26364d;
}

.detail-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
