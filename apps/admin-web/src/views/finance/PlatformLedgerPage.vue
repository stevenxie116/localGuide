<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';

import { fetchPlatformLedger } from '@/api/platform-ledger';
import type {
  PlatformLedgerDirection,
  PlatformLedgerOverview,
  PlatformLedgerQuery,
  PlatformLedgerRecord,
  PlatformLedgerRole,
} from '@/types/admin';

const loading = ref(false);
const recordedRange = ref<string[]>([]);
const overview = ref<PlatformLedgerOverview>({
  records: [],
  summary: {
    profitAmount: 0,
    profitStatus: 'profit',
    totalExpense: 0,
    totalIncome: 0,
  },
});

const filters = reactive<PlatformLedgerQuery>({
  direction: '',
  orderNo: '',
  recordedFrom: '',
  recordedTo: '',
  role: '',
});

const rows = computed(() => overview.value.records);

function initials(name: string) {
  return name.trim().slice(0, 1).toUpperCase() || '?';
}

function money(value?: number) {
  return (value ?? 0).toFixed(2);
}

function roleLabel(role: PlatformLedgerRole) {
  if (role === 'user') return '用户';
  if (role === 'escort') return '达人';
  if (role === 'merchant') return '商家';
  if (role === 'distributor') return '分销商';
  return '未知';
}

function directionLabel(direction: PlatformLedgerDirection) {
  if (direction === 'income') return '收入';
  if (direction === 'expense') return '支出';
  return '未知';
}

function amountLabel(row: PlatformLedgerRecord) {
  const amount = money(row.amount);
  return row.direction === 'income' ? `+${amount}` : `-${amount}`;
}

function syncRecordedRange() {
  filters.recordedFrom = recordedRange.value[0] ?? '';
  filters.recordedTo = recordedRange.value[1] ?? '';
}

async function load() {
  loading.value = true;
  try {
    overview.value = await fetchPlatformLedger({ ...filters });
  } finally {
    loading.value = false;
  }
}

function resetFilters() {
  filters.direction = '';
  filters.orderNo = '';
  filters.recordedFrom = '';
  filters.recordedTo = '';
  filters.role = '';
  recordedRange.value = [];
  void load();
}

function onSearch() {
  syncRecordedRange();
  void load();
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="platform-ledger-page">
    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="76px" class="filter-form">
        <el-row :gutter="16">
          <el-col :span="3">
            <el-form-item label="提现角色">
              <el-select v-model="filters.role" clearable placeholder="请选择提现角色">
                <el-option label="用户" value="user" />
                <el-option label="达人" value="escort" />
                <el-option label="商家" value="merchant" />
                <el-option label="分销商" value="distributor" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="类型">
              <el-select v-model="filters.direction" clearable placeholder="请选择类型">
                <el-option label="收入" value="income" />
                <el-option label="支出" value="expense" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="单号">
              <el-input v-model="filters.orderNo" clearable placeholder="请输入单号" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="时间">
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

    <div class="summary-grid">
      <div class="summary-card">
        <span>总收入</span>
        <strong class="income">+{{ money(overview.summary.totalIncome) }}</strong>
      </div>
      <div class="summary-card">
        <span>总支出</span>
        <strong class="expense">-{{ money(overview.summary.totalExpense) }}</strong>
      </div>
      <div class="summary-card">
        <span>盈亏状态</span>
        <strong class="status">{{ overview.summary.profitStatus === 'profit' ? '盈利' : '亏损' }}</strong>
      </div>
      <div class="summary-card">
        <span>盈利额</span>
        <strong class="income">{{ money(overview.summary.profitAmount) }}</strong>
      </div>
    </div>

    <el-card shadow="never" class="table-card">
      <el-table :data="rows" v-loading="loading" class="ledger-table">
        <el-table-column label="角色" min-width="90">
          <template #default="{ row }: { row: PlatformLedgerRecord }">{{ roleLabel(row.role) }}</template>
        </el-table-column>
        <el-table-column label="信息" min-width="200">
          <template #default="{ row }: { row: PlatformLedgerRecord }">
            <div class="person-cell">
              <el-avatar :size="38" :src="row.owner.avatar">{{ initials(row.owner.nickname) }}</el-avatar>
              <div>
                <strong>{{ row.owner.nickname }}</strong>
                <div class="meta-line">
                  {{ row.owner.gender === 'male' ? '男' : row.owner.gender === 'female' ? '女' : '未知' }}
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="类型" min-width="100">
          <template #default="{ row }: { row: PlatformLedgerRecord }">
            <el-tag :type="row.direction === 'income' ? 'success' : 'danger'" effect="light">
              {{ directionLabel(row.direction) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="金额" min-width="120">
          <template #default="{ row }: { row: PlatformLedgerRecord }">
            <span :class="row.direction === 'income' ? 'income' : 'expense'">{{ amountLabel(row) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="备注" min-width="200" prop="remark" />
        <el-table-column label="单号" min-width="180" prop="orderNo" />
        <el-table-column label="时间" min-width="170" prop="recordedAt" />
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.platform-ledger-page {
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
  margin-top: 10px;
  font-size: 24px;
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

.status {
  color: #f56c6c;
}
</style>
