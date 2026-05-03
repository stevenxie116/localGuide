<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';

import { fetchMerchantManagementOverview } from '@/api/merchants';
import { deleteMerchantLedgerRecord, fetchMerchantLedger } from '@/api/merchant-ledger';
import type {
  MerchantLedgerDirection,
  MerchantLedgerOverview,
  MerchantLedgerPaymentMethod,
  MerchantLedgerQuery,
  MerchantLedgerRecord,
  MerchantManagementOverview,
} from '@/types/admin';

const loading = ref(false);
const merchantLoading = ref(false);
const createdRange = ref<string[]>([]);
const merchantOptions = ref<MerchantManagementOverview['merchants']>([]);
const overview = ref<MerchantLedgerOverview>({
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

const filters = reactive<MerchantLedgerQuery>({
  merchantId: '',
  paymentMethod: '',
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

function directionLabel(direction: MerchantLedgerDirection) {
  if (direction === 'income') return '收入';
  if (direction === 'expense') return '支出';
  return '全部';
}

function paymentMethodLabel(method: MerchantLedgerPaymentMethod) {
  if (method === 'balance') return '余额支付';
  if (method === 'wechat') return '微信支付';
  if (method === 'alipay') return '支付宝支付';
  return '全部';
}

function sceneTypeLabel(sceneType: MerchantLedgerRecord['sceneType']) {
  if (sceneType === 'user_order') return '用户下单';
  if (sceneType === 'merchant_withdrawal') return '商家提现';
  return '未知场景';
}

function amountLabel(row: MerchantLedgerRecord) {
  const amount = money(row.amount);
  return row.direction === 'income' ? `+${amount}` : `-${amount}`;
}

function syncCreatedRange() {
  filters.createdFrom = createdRange.value[0] ?? '';
  filters.createdTo = createdRange.value[1] ?? '';
}

async function loadMerchants() {
  merchantLoading.value = true;
  try {
    const merchantOverview = await fetchMerchantManagementOverview();
    merchantOptions.value = merchantOverview.merchants;
  } finally {
    merchantLoading.value = false;
  }
}

async function load() {
  loading.value = true;
  try {
    overview.value = await fetchMerchantLedger({ ...filters });
  } finally {
    loading.value = false;
  }
}

function resetFilters() {
  filters.merchantId = '';
  filters.paymentMethod = '';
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

async function removeRecord(row: MerchantLedgerRecord) {
  await ElMessageBox.confirm(`确认删除商家明细 ${row.ledgerRecordId}？`, '删除商家明细', {
    type: 'warning',
  });
  await deleteMerchantLedgerRecord(row.ledgerRecordId);
  ElMessage.success('商家明细已删除');
  await load();
}

onMounted(() => {
  void Promise.all([loadMerchants(), load()]);
});
</script>

<template>
  <div class="merchant-ledger-page">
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
            <el-form-item label="商家筛选">
              <el-select
                v-model="filters.merchantId"
                clearable
                filterable
                :loading="merchantLoading"
                placeholder="点击选择"
              >
                <el-option
                  v-for="item in merchantOptions"
                  :key="item.merchantId"
                  :label="item.shopName"
                  :value="item.merchantId"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="支付方式">
              <el-select v-model="filters.paymentMethod" clearable placeholder="全部">
                <el-option label="余额支付" value="balance" />
                <el-option label="微信支付" value="wechat" />
                <el-option label="支付宝支付" value="alipay" />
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

      <el-table :data="rows" v-loading="loading" class="merchant-ledger-table">
        <el-table-column type="index" label="#" width="56" />
        <el-table-column label="商户" min-width="220">
          <template #default="{ row }: { row: MerchantLedgerRecord }">
            <div class="person-cell">
              <el-avatar :size="38" :src="row.merchant.avatar">
                {{ initials(row.merchant.shopName) }}
              </el-avatar>
              <div>
                <strong>{{ row.merchant.shopName }}</strong>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="手机号" min-width="130" prop="merchant.phone" />
        <el-table-column label="支付方式" min-width="110">
          <template #default="{ row }: { row: MerchantLedgerRecord }">
            <el-tag type="warning" effect="light">{{ paymentMethodLabel(row.paymentMethod) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="行为" min-width="90">
          <template #default="{ row }: { row: MerchantLedgerRecord }">
            <el-tag :type="row.direction === 'income' ? 'success' : 'danger'" effect="light">
              {{ directionLabel(row.direction) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="变动金额" min-width="110">
          <template #default="{ row }: { row: MerchantLedgerRecord }">
            <span :class="row.direction === 'income' ? 'income' : 'expense'">{{ amountLabel(row) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="剩余金额" min-width="110">
          <template #default="{ row }: { row: MerchantLedgerRecord }">{{ money(row.balanceAfter) }}</template>
        </el-table-column>
        <el-table-column label="变动场景类型" min-width="130">
          <template #default="{ row }: { row: MerchantLedgerRecord }">
            <el-tag type="info" effect="light">{{ sceneTypeLabel(row.sceneType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="备注描述" min-width="210" prop="remark" />
        <el-table-column label="创建时间" min-width="170" prop="createdAt" />
        <el-table-column label="操作" fixed="right" width="90">
          <template #default="{ row }: { row: MerchantLedgerRecord }">
            <el-button link type="danger" @click="removeRecord(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.merchant-ledger-page {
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

.income {
  color: #67c23a;
}

.expense {
  color: #f56c6c;
}
</style>
