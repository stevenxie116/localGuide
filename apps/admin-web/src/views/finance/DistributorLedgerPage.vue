<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';

import {
  deleteDistributorLedgerRecord,
  fetchDistributorLedger,
} from '@/api/distributor-ledger';
import { fetchDistributors } from '@/api/distributors';
import type {
  DistributorItem,
  DistributorLedgerDirection,
  DistributorLedgerOverview,
  DistributorLedgerQuery,
  DistributorLedgerRecord,
} from '@/types/admin';

const loading = ref(false);
const distributorLoading = ref(false);
const createdRange = ref<string[]>([]);
const distributorOptions = ref<DistributorItem[]>([]);
const overview = ref<DistributorLedgerOverview>({
  records: [],
  statusTabs: [
    { status: '', label: '全部', count: 0 },
    { status: 'income', label: '收入', count: 0 },
    { status: 'expense', label: '支出', count: 0 },
  ],
  summary: {
    totalIncome: 0,
    totalExpense: 0,
    netIncome: 0,
    recordCount: 0,
  },
});

const filters = reactive<DistributorLedgerQuery>({
  distributorId: '',
  direction: '',
  createdFrom: '',
  createdTo: '',
});

const rows = computed(() => overview.value.records);
const tabs = computed(() => overview.value.statusTabs);

function initials(name: string) {
  return name.trim().slice(0, 1).toUpperCase() || '?';
}

function money(value?: number) {
  return (value ?? 0).toFixed(2);
}

function directionLabel(direction: DistributorLedgerDirection) {
  if (direction === 'income') return '收入';
  if (direction === 'expense') return '支出';
  return '全部';
}

function genderLabel(gender: DistributorLedgerRecord['distributor']['gender']) {
  if (gender === 'male') return '男';
  if (gender === 'female') return '女';
  return '未知';
}

function amountLabel(row: DistributorLedgerRecord) {
  const amount = money(row.amount);
  return row.direction === 'income' ? `+ ${amount}` : `- ${amount}`;
}

function textLabel(value?: string) {
  return value?.trim() ? value : '无';
}

function syncCreatedRange() {
  filters.createdFrom = createdRange.value[0] ?? '';
  filters.createdTo = createdRange.value[1] ?? '';
}

async function loadDistributors() {
  distributorLoading.value = true;
  try {
    distributorOptions.value = await fetchDistributors();
  } finally {
    distributorLoading.value = false;
  }
}

async function load() {
  loading.value = true;
  try {
    overview.value = await fetchDistributorLedger({ ...filters });
  } finally {
    loading.value = false;
  }
}

function resetFilters() {
  filters.distributorId = '';
  filters.direction = '';
  filters.createdFrom = '';
  filters.createdTo = '';
  createdRange.value = [];
  void load();
}

function onSearch() {
  syncCreatedRange();
  void load();
}

function handleTabChange(name: string | number) {
  const value = String(name);
  filters.direction = value === 'income' || value === 'expense' ? value : '';
  void load();
}

function exportRecords() {
  ElMessage.info('导出功能待接入');
}

async function removeRecord(row: DistributorLedgerRecord) {
  await ElMessageBox.confirm(
    `确认删除分销商明细 ${row.ledgerRecordId}？`,
    '删除分销商明细',
    { type: 'warning' },
  );
  await deleteDistributorLedgerRecord(row.ledgerRecordId);
  ElMessage.success('分销商明细已删除');
  await load();
}

onMounted(() => {
  void Promise.all([loadDistributors(), load()]);
});
</script>

<template>
  <div class="distributor-ledger-page">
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
        <span>记录数</span>
        <strong>{{ overview.summary.recordCount }}</strong>
      </div>
    </div>

    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="76px" class="filter-form">
        <el-row :gutter="16">
          <el-col :span="5">
            <el-form-item label="分销筛选">
              <el-select
                v-model="filters.distributorId"
                clearable
                filterable
                :loading="distributorLoading"
                placeholder="点击选择"
              >
                <el-option
                  v-for="item in distributorOptions"
                  :key="item.distributorId"
                  :label="item.displayName"
                  :value="item.distributorId"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="7">
            <el-form-item label="创建时间">
              <el-date-picker
                v-model="createdRange"
                type="datetimerange"
                value-format="YYYY-MM-DD HH:mm:ss"
                range-separator="-"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label=" ">
              <el-button type="primary" @click="onSearch">查询</el-button>
              <el-button @click="resetFilters">重置</el-button>
              <el-button type="success" @click="exportRecords">导出</el-button>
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

      <el-table :data="rows" v-loading="loading" class="distributor-ledger-table">
        <el-table-column type="index" label="#" width="56" />
        <el-table-column label="基本信息" min-width="220">
          <template #default="{ row }: { row: DistributorLedgerRecord }">
            <div class="person-cell">
              <el-avatar :size="38" :src="row.distributor.avatar">
                {{ initials(row.distributor.nickname) }}
              </el-avatar>
              <div>
                <strong>{{ row.distributor.nickname }}</strong>
                <div class="meta-line">{{ genderLabel(row.distributor.gender) }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="手机号" min-width="130" prop="distributor.phone" />
        <el-table-column label="金额" min-width="110">
          <template #default="{ row }: { row: DistributorLedgerRecord }">
            <span :class="row.direction === 'income' ? 'income' : 'expense'">{{ amountLabel(row) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="类型" min-width="90">
          <template #default="{ row }: { row: DistributorLedgerRecord }">
            <el-tag :type="row.direction === 'income' ? 'success' : 'danger'" effect="light">
              {{ directionLabel(row.direction) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="收支描述" min-width="260" prop="description" />
        <el-table-column label="其他信息" min-width="260">
          <template #default="{ row }: { row: DistributorLedgerRecord }">
            <div class="info-block">
              <div>订单编号：{{ textLabel(row.sourceOrderNo) }}</div>
              <div>订单金额：{{ money(row.sourceOrderAmount) }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" min-width="170" prop="createdAt" />
        <el-table-column label="操作" fixed="right" width="90">
          <template #default="{ row }: { row: DistributorLedgerRecord }">
            <el-button link type="danger" @click="removeRecord(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.distributor-ledger-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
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

.info-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
  color: #5c677a;
}

.income {
  color: #67c23a;
}

.expense {
  color: #f56c6c;
}
</style>
