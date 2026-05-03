<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';

import { fetchRewardRecords } from '@/api/reward-records';
import type { RewardRecordItem, RewardRecordQuery } from '@/types/admin';

const loading = ref(false);
const rows = ref<RewardRecordItem[]>([]);
const page = ref(1);
const pageSize = ref(15);
const rewardedRange = ref<string[]>([]);

const filters = reactive<RewardRecordQuery>({
  escortKeyword: '',
  rewardedFrom: '',
  rewardedTo: '',
  sourceOrderNo: '',
  userKeyword: '',
});

const pagedRows = computed(() => {
  const start = (page.value - 1) * pageSize.value;
  return rows.value.slice(start, start + pageSize.value);
});

function initials(name: string) {
  return name.trim().slice(0, 1).toUpperCase() || '?';
}

function genderLabel(gender: RewardRecordItem['user']['gender']) {
  if (gender === 'male') return '男';
  if (gender === 'female') return '女';
  return '未知';
}

function money(value?: number) {
  return (value ?? 0).toFixed(2);
}

function ratio(value?: number) {
  return `${(value ?? 0).toFixed(0)}%`;
}

function rewardTypeLabel(type: RewardRecordItem['rewardType']) {
  if (type === 'order_reward') return '订单打赏';
  return '未知类型';
}

function paymentMethodLabel(method: RewardRecordItem['paymentMethod']) {
  if (method === 'balance') return '余额支付';
  if (method === 'wechat') return '微信支付';
  if (method === 'alipay') return '支付宝';
  return '未知方式';
}

function syncRewardedRange() {
  filters.rewardedFrom = rewardedRange.value[0] ?? '';
  filters.rewardedTo = rewardedRange.value[1] ?? '';
}

function resetFilters() {
  filters.escortKeyword = '';
  filters.rewardedFrom = '';
  filters.rewardedTo = '';
  filters.sourceOrderNo = '';
  filters.userKeyword = '';
  rewardedRange.value = [];
  page.value = 1;
  void load();
}

function onSearch() {
  syncRewardedRange();
  page.value = 1;
  void load();
}

async function load() {
  loading.value = true;
  try {
    rows.value = await fetchRewardRecords({ ...filters });
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="reward-record-page">
    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="84px" class="filter-form">
        <el-row :gutter="16">
          <el-col :span="4">
            <el-form-item label="原始订单号">
              <el-input
                v-model="filters.sourceOrderNo"
                clearable
                placeholder="请输入原始订单号"
              />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="打赏用户">
              <el-input
                v-model="filters.userKeyword"
                clearable
                placeholder="请输入用户昵称/手机号"
              />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="被打赏达人">
              <el-input
                v-model="filters.escortKeyword"
                clearable
                placeholder="请输入达人昵称"
              />
            </el-form-item>
          </el-col>
          <el-col :span="7">
            <el-form-item label="打赏时间">
              <el-date-picker
                v-model="rewardedRange"
                type="datetimerange"
                value-format="YYYY-MM-DD HH:mm:ss"
                range-separator="-"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
              />
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label=" ">
              <el-button type="primary" @click="onSearch">查询</el-button>
              <el-button @click="resetFilters">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-card">
      <el-table :data="pagedRows" v-loading="loading" class="reward-table">
        <el-table-column label="打赏单号" min-width="210" prop="rewardRecordId" />
        <el-table-column label="打赏类型" min-width="110">
          <template #default="{ row }: { row: RewardRecordItem }">
            <el-tag type="success" effect="light">{{ rewardTypeLabel(row.rewardType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="原始订单号" min-width="180" prop="sourceOrderNo" />
        <el-table-column label="用户" min-width="190">
          <template #default="{ row }: { row: RewardRecordItem }">
            <div class="person-cell">
              <el-avatar :size="38" :src="row.user.avatar">{{ initials(row.user.nickname) }}</el-avatar>
              <div class="person-copy">
                <strong>{{ row.user.nickname }}</strong>
                <div class="gender-line user">{{ genderLabel(row.user.gender) }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="达人信息" min-width="210">
          <template #default="{ row }: { row: RewardRecordItem }">
            <div class="person-cell">
              <el-avatar :size="38" :src="row.escort.avatar">
                {{ initials(row.escort.nickname) }}
              </el-avatar>
              <div class="person-copy">
                <strong>{{ row.escort.nickname }}</strong>
                <div class="gender-line escort">
                  <span>{{ genderLabel(row.escort.gender) }}</span>
                  <span v-if="row.escort.age">{{ row.escort.age }}岁</span>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="打赏金额" min-width="100">
          <template #default="{ row }: { row: RewardRecordItem }">
            <span class="amount">{{ money(row.rewardAmount) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="打赏方式" min-width="120">
          <template #default="{ row }: { row: RewardRecordItem }">
            <el-tag type="info" effect="plain">{{ paymentMethodLabel(row.paymentMethod) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="达人收益" min-width="100">
          <template #default="{ row }: { row: RewardRecordItem }">
            <span class="amount">{{ money(row.escortIncome) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="达人代理商收益" min-width="150">
          <template #default="{ row }: { row: RewardRecordItem }">
            <div class="benefit-cell">
              <div>比例: {{ ratio(row.escortAgentRate) }}</div>
              <div>收益: {{ money(row.escortAgentIncome) }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="用户代理商收益" min-width="150">
          <template #default="{ row }: { row: RewardRecordItem }">
            <div class="benefit-cell">
              <div>比例: {{ ratio(row.userAgentRate) }}</div>
              <div>收益: {{ money(row.userAgentIncome) }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="平台收益" min-width="140">
          <template #default="{ row }: { row: RewardRecordItem }">
            <div class="benefit-cell">
              <div>比例: {{ ratio(row.platformRate) }}</div>
              <div>收益: {{ money(row.platformIncome) }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="打赏时间" min-width="180" prop="rewardedAt" />
        <el-table-column label="第三方交易流水号" min-width="160">
          <template #default="{ row }: { row: RewardRecordItem }">
            {{ row.thirdPartyTradeNo || '无' }}
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          background
          layout="total, sizes, prev, pager, next, jumper"
          :page-sizes="[15, 30, 50]"
          :total="rows.length"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.reward-record-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.filter-card :deep(.el-card__body) {
  padding: 18px 18px 0;
}

.filter-form :deep(.el-form-item) {
  margin-bottom: 18px;
}

.table-card :deep(.el-card__body) {
  padding: 18px 18px 16px;
}

.reward-table {
  font-size: 13px;
}

.person-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.person-copy strong {
  color: #26364d;
}

.gender-line {
  display: flex;
  gap: 6px;
  margin-top: 4px;
  font-size: 12px;
}

.gender-line.user {
  color: #2f9bff;
}

.gender-line.escort {
  color: #7d889a;
}

.amount {
  color: #2f9bff;
  font-weight: 700;
}

.benefit-cell {
  color: #5c677a;
  line-height: 1.7;
}

.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
