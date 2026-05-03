<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';

import { fetchEscortLedger } from '@/api/escort-ledger';
import type {
  EscortLedgerChangeType,
  EscortLedgerDirection,
  EscortLedgerOverview,
  EscortLedgerQuery,
  EscortLedgerRecord,
} from '@/types/admin';

const loading = ref(false);
const recordedRange = ref<string[]>([]);
const overview = ref<EscortLedgerOverview>({
  records: [],
  statusTabs: [
    { status: '', label: '全部', count: 0 },
    { status: 'income', label: '收入', count: 0 },
    { status: 'expense', label: '支出', count: 0 },
  ],
  summary: {
    netIncome: 0,
    recordCount: 0,
    totalExpense: 0,
    totalIncome: 0,
  },
});

const filters = reactive<EscortLedgerQuery>({
  changeType: '',
  direction: '',
  escortKeyword: '',
  recordedFrom: '',
  recordedTo: '',
  sourceOrderNo: '',
});

const rows = computed(() => overview.value.records);
const tabs = computed(() => overview.value.statusTabs);

function initials(name: string) {
  return name.trim().slice(0, 1).toUpperCase() || '?';
}

function money(value?: number) {
  return (value ?? 0).toFixed(2);
}

function directionLabel(direction: EscortLedgerDirection) {
  if (direction === 'income') return '收入';
  if (direction === 'expense') return '支出';
  return '全部';
}

function changeTypeLabel(changeType: EscortLedgerChangeType) {
  if (changeType === 'commission') return '佣金收入';
  if (changeType === 'reward') return '打赏收入';
  if (changeType === 'withdrawal') return '提现扣减';
  if (changeType === 'penalty') return '处罚扣减';
  if (changeType === 'adjustment') return '人工调账';
  if (changeType === 'refund') return '退款返还';
  return '未知类型';
}

function genderLabel(gender: EscortLedgerRecord['escort']['gender']) {
  if (gender === 'male') return '男';
  if (gender === 'female') return '女';
  return '未知';
}

function amountLabel(row: EscortLedgerRecord) {
  const amount = money(row.changeAmount);
  return row.direction === 'income' ? `+${amount}` : `-${amount}`;
}

function sourceOrderLabel(value?: string) {
  return value?.trim() ? value : '无';
}

function syncRecordedRange() {
  filters.recordedFrom = recordedRange.value[0] ?? '';
  filters.recordedTo = recordedRange.value[1] ?? '';
}

async function load() {
  loading.value = true;
  try {
    overview.value = await fetchEscortLedger({ ...filters });
  } finally {
    loading.value = false;
  }
}

function resetFilters() {
  filters.changeType = '';
  filters.direction = '';
  filters.escortKeyword = '';
  filters.recordedFrom = '';
  filters.recordedTo = '';
  filters.sourceOrderNo = '';
  recordedRange.value = [];
  void load();
}

function onSearch() {
  syncRecordedRange();
  void load();
}

function handleTabChange(name: string | number) {
  const value = String(name);
  filters.direction = value === 'income' || value === 'expense' ? value : '';
  void load();
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="escort-ledger-page">
    <el-alert title="温馨提示：达人账户收支变动记录" type="warning" :closable="false" class="tips-banner" />

    <div class="summary-grid">
      <div class="summary-card">
        <span>累计收入(元)</span>
        <strong class="income">+{{ money(overview.summary.totalIncome) }}</strong>
      </div>
      <div class="summary-card">
        <span>累计支出(元)</span>
        <strong class="expense">-{{ money(overview.summary.totalExpense) }}</strong>
      </div>
      <div class="summary-card">
        <span>净收支(元)</span>
        <strong :class="overview.summary.netIncome >= 0 ? 'income' : 'expense'">
          {{ overview.summary.netIncome >= 0 ? '+' : '-' }}{{ money(Math.abs(overview.summary.netIncome)) }}
        </strong>
      </div>
      <div class="summary-card">
        <span>变动笔数</span>
        <strong>{{ overview.summary.recordCount }}</strong>
      </div>
    </div>

    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="88px" class="filter-form">
        <el-row :gutter="16">
          <el-col :span="5">
            <el-form-item label="达人筛选">
              <el-input v-model="filters.escortKeyword" clearable placeholder="请输入昵称/手机号" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="变动类型">
              <el-select v-model="filters.changeType" clearable placeholder="请选择">
                <el-option label="佣金收入" value="commission" />
                <el-option label="打赏收入" value="reward" />
                <el-option label="提现扣减" value="withdrawal" />
                <el-option label="处罚扣减" value="penalty" />
                <el-option label="人工调账" value="adjustment" />
                <el-option label="退款返还" value="refund" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="来源单号">
              <el-input v-model="filters.sourceOrderNo" clearable placeholder="请输入来源单号" />
            </el-form-item>
          </el-col>
          <el-col :span="7">
            <el-form-item label="记录时间">
              <el-date-picker
                v-model="recordedRange"
                type="datetimerange"
                value-format="YYYY-MM-DD HH:mm:ss"
                range-separator="-"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
              />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label=" ">
              <el-button type="primary" @click="onSearch">查询</el-button>
              <el-button @click="resetFilters">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-card">
      <el-tabs :model-value="filters.direction" @tab-change="handleTabChange">
        <el-tab-pane
          v-for="item in tabs"
          :key="item.status"
          :name="item.status"
          :label="`${item.label}(${item.count})`"
        />
      </el-tabs>

      <el-table :data="rows" v-loading="loading" class="escort-ledger-table">
        <el-table-column type="index" label="#" width="56" />
        <el-table-column label="达人信息" min-width="220">
          <template #default="{ row }: { row: EscortLedgerRecord }">
            <div class="person-cell">
              <el-avatar :size="40" :src="row.escort.avatar">{{ initials(row.escort.nickname) }}</el-avatar>
              <div>
                <strong>{{ row.escort.nickname }}</strong>
                <div class="meta-line">
                  {{ genderLabel(row.escort.gender) }} / {{ row.escort.level }}
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="手机号码" min-width="128" prop="escort.phone" />
        <el-table-column label="变动方向" min-width="100">
          <template #default="{ row }: { row: EscortLedgerRecord }">
            <el-tag :type="row.direction === 'income' ? 'success' : 'danger'" effect="light">
              {{ directionLabel(row.direction) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="变动类型" min-width="120">
          <template #default="{ row }: { row: EscortLedgerRecord }">
            {{ changeTypeLabel(row.changeType) }}
          </template>
        </el-table-column>
        <el-table-column label="变动金额" min-width="120">
          <template #default="{ row }: { row: EscortLedgerRecord }">
            <span :class="row.direction === 'income' ? 'income' : 'expense'">{{ amountLabel(row) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="余额结余" min-width="120">
          <template #default="{ row }: { row: EscortLedgerRecord }">{{ money(row.balanceAfter) }}</template>
        </el-table-column>
        <el-table-column label="来源单号" min-width="170">
          <template #default="{ row }: { row: EscortLedgerRecord }">{{ sourceOrderLabel(row.sourceOrderNo) }}</template>
        </el-table-column>
        <el-table-column label="变动说明" min-width="220" prop="description" />
        <el-table-column label="记录时间" min-width="170" prop="recordedAt" />
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.escort-ledger-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.tips-banner {
  margin-bottom: 0;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.summary-card {
  padding: 18px;
  background: #fff;
  border: 1px solid var(--hp-border, #e8ecf2);
  border-radius: 8px;
}

.summary-card span {
  color: #5c677a;
}

.summary-card strong {
  display: block;
  margin-top: 12px;
  font-size: 24px;
  color: #26364d;
}

.filter-card :deep(.el-card__body) {
  padding: 18px 18px 0;
}

.filter-form :deep(.el-form-item) {
  margin-bottom: 18px;
}

.table-card :deep(.el-card__body) {
  padding: 18px 18px 0;
}

.person-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.meta-line {
  color: #8a96aa;
  font-size: 12px;
}

.income {
  color: #67c23a;
}

.expense {
  color: #f56c6c;
}
</style>
