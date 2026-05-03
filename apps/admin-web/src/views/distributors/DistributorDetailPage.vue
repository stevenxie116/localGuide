<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { fetchDistributorDetail } from '@/api/distributors';
import type { DistributorDetail, DistributorSubordinateTab } from '@/types/admin';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const detail = ref<DistributorDetail | null>(null);
const activeTab = ref<DistributorSubordinateTab>('basic');

const currentRows = computed(() => {
  if (!detail.value) return [];
  if (activeTab.value === 'escorts') return detail.value.subordinates.escorts;
  if (activeTab.value === 'users') return detail.value.subordinates.users;
  return [];
});

function money(value?: number) {
  return (value ?? 0).toFixed(2);
}

function goBack() {
  void router.push('/distributors');
}

async function load() {
  if (typeof route.params.distributorId !== 'string') return;
  loading.value = true;
  try {
    detail.value = await fetchDistributorDetail(route.params.distributorId);
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="distributor-detail-page" v-loading="loading">
    <div class="detail-header">
      <el-button link type="primary" @click="goBack">← 返回</el-button>
      <span class="detail-title">详情</span>
    </div>

    <el-card shadow="never" class="section-card" v-if="detail">
      <template #header>基本信息</template>
      <el-descriptions :column="4" border>
        <el-descriptions-item label="头像">
          <el-avatar :size="64" :src="detail.avatar">{{ detail.displayName.slice(0, 1) }}</el-avatar>
        </el-descriptions-item>
        <el-descriptions-item label="姓名">{{ detail.realName || '无' }}</el-descriptions-item>
        <el-descriptions-item label="性别">
          {{ detail.gender === 'male' ? '男' : detail.gender === 'female' ? '女' : '未知' }}
        </el-descriptions-item>
        <el-descriptions-item label="电话">{{ detail.phone }}</el-descriptions-item>
        <el-descriptions-item label="余额">{{ money(detail.balance) }}</el-descriptions-item>
        <el-descriptions-item label="关联城市">{{ detail.city || '无' }}</el-descriptions-item>
        <el-descriptions-item label="合作时间">{{ detail.cooperationStartedAt }}</el-descriptions-item>
        <el-descriptions-item label="审核时间">{{ detail.auditedAt || '无' }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card shadow="never" class="section-card" v-if="detail">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="基础信息" name="basic">
          <div class="detail-grid">
            <el-card shadow="never">
              <template #header>登录信息</template>
              <el-descriptions :column="4" border>
                <el-descriptions-item label="登录账号">{{ detail.phone }}</el-descriptions-item>
                <el-descriptions-item label="昵称">{{ detail.boundUser.nickname }}</el-descriptions-item>
                <el-descriptions-item label="禁用状态">{{ detail.disabled ? '禁用' : '正常' }}</el-descriptions-item>
                <el-descriptions-item label="最近登录IP">{{ detail.latestLoginIp || '无' }}</el-descriptions-item>
                <el-descriptions-item label="最近登录时间">{{ detail.latestLoginAt || '无' }}</el-descriptions-item>
              </el-descriptions>
            </el-card>
            <el-card shadow="never">
              <template #header>关联信息</template>
              <el-descriptions :column="3" border>
                <el-descriptions-item label="关联用户">{{ detail.boundUser.nickname }}</el-descriptions-item>
                <el-descriptions-item label="上级代理">{{ detail.agency?.name || '无' }}</el-descriptions-item>
                <el-descriptions-item label="上级分销">{{ detail.parentDistributor?.nickname || '无' }}</el-descriptions-item>
              </el-descriptions>
            </el-card>
            <el-card shadow="never">
              <template #header>分销统计</template>
              <el-descriptions :column="4" border>
                <el-descriptions-item label="直接用户佣金">{{ money(detail.rewardSettings.directUserRewardRate) }}</el-descriptions-item>
                <el-descriptions-item label="间接用户佣金">{{ money(detail.rewardSettings.indirectUserRewardRate) }}</el-descriptions-item>
                <el-descriptions-item label="直接达人佣金">{{ money(detail.rewardSettings.directEscortRewardRate) }}</el-descriptions-item>
                <el-descriptions-item label="间接达人佣金">{{ money(detail.rewardSettings.indirectEscortRewardRate) }}</el-descriptions-item>
                <el-descriptions-item label="邀请用户数量">{{ detail.userCount }}人</el-descriptions-item>
                <el-descriptions-item label="邀请达人数量">{{ detail.escortCount }}人</el-descriptions-item>
                <el-descriptions-item label="总佣金收益">{{ money(detail.totalIncome) }}</el-descriptions-item>
              </el-descriptions>
            </el-card>
          </div>
        </el-tab-pane>
        <el-tab-pane label="下级达人" name="escorts" />
        <el-tab-pane label="下级用户" name="users" />
      </el-tabs>

      <el-table v-if="activeTab !== 'basic'" :data="currentRows">
        <el-table-column v-if="activeTab === 'escorts'" label="达人信息" min-width="180" prop="nickname" />
        <el-table-column v-if="activeTab === 'escorts'" label="性别" min-width="90" prop="gender" />
        <el-table-column v-if="activeTab === 'escorts'" label="业绩" min-width="120" prop="performanceAmount" />
        <el-table-column v-if="activeTab === 'escorts'" label="订单量" min-width="120" prop="orderCount" />
        <el-table-column v-if="activeTab === 'escorts'" label="佣金收益" min-width="120" prop="commissionIncome" />

        <el-table-column v-if="activeTab === 'users'" label="用户信息" min-width="180" prop="nickname" />
        <el-table-column v-if="activeTab === 'users'" label="性别" min-width="90" prop="gender" />
        <el-table-column v-if="activeTab === 'users'" label="消费订单数" min-width="120" prop="consumptionOrderCount" />
        <el-table-column v-if="activeTab === 'users'" label="消费金额" min-width="120" prop="consumptionAmount" />
        <el-table-column v-if="activeTab === 'users'" label="注册时间" min-width="160" prop="registeredAt" />
      </el-table>

      <el-empty v-if="activeTab !== 'basic' && currentRows.length === 0" description="暂无数据" />
    </el-card>
  </div>
</template>

<style scoped>
.distributor-detail-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.detail-header {
  display: flex;
  align-items: center;
  gap: 10px;
}

.detail-title {
  font-size: 18px;
  font-weight: 600;
}

.detail-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
