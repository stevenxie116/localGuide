<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';

import { fetchRefundRecords } from '@/api/refund-records';
import type {
  RefundRecordItem,
  RefundRecordOrderType,
  RefundRecordOverview,
  RefundRecordQuery,
  RefundRecordStatus,
} from '@/types/admin';

const loading = ref(false);
const recordedRange = ref<string[]>([]);
const overview = ref<RefundRecordOverview>({
  records: [],
  statusTabs: [
    { status: '', label: '全部', count: 0 },
    { status: 'processing', label: '退款中', count: 0 },
    { status: 'success', label: '退款成功', count: 0 },
    { status: 'failed', label: '退款失败', count: 0 },
  ],
  summary: {
    failedAmount: 0,
    processingAmount: 0,
    successAmount: 0,
    totalAmount: 0,
  },
});

const filters = reactive<RefundRecordQuery>({
  orderType: '',
  recordedFrom: '',
  recordedTo: '',
  refundNo: '',
  refundStatus: '',
  sourceOrderNo: '',
  userKeyword: '',
});

const rows = computed(() => overview.value.records);
const tabs = computed(() => overview.value.statusTabs);

function initials(name: string) {
  return name.trim().slice(0, 1).toUpperCase() || '?';
}

function money(value?: number) {
  return (value ?? 0).toFixed(2);
}

function orderTypeLabel(type: RefundRecordOrderType) {
  if (type === 'service_order') return '服务订单';
  if (type === 'activity_order') return '活动订单';
  if (type === 'merchant_order') return '商家订单';
  return '未知类型';
}

function refundTypeLabel(type: RefundRecordItem['refundType']) {
  if (type === 'user_cancel') return '用户取消退款';
  if (type === 'service_exception') return '服务异常退款';
  if (type === 'merchant_refund') return '商家分成';
  return '未知';
}

function refundStatusLabel(status: RefundRecordStatus) {
  if (status === 'processing') return '退款中';
  if (status === 'success') return '退款成功';
  if (status === 'failed') return '退款失败';
  return '全部';
}

function textLabel(value?: string) {
  return value?.trim() ? value : '无';
}

function syncRecordedRange() {
  filters.recordedFrom = recordedRange.value[0] ?? '';
  filters.recordedTo = recordedRange.value[1] ?? '';
}

async function load() {
  loading.value = true;
  try {
    overview.value = await fetchRefundRecords({ ...filters });
  } finally {
    loading.value = false;
  }
}

function resetFilters() {
  filters.orderType = '';
  filters.recordedFrom = '';
  filters.recordedTo = '';
  filters.refundNo = '';
  filters.refundStatus = '';
  filters.sourceOrderNo = '';
  filters.userKeyword = '';
  recordedRange.value = [];
  void load();
}

function onSearch() {
  syncRecordedRange();
  void load();
}

function handleTabChange(name: string | number) {
  const value = String(name);
  if (value === 'processing' || value === 'success' || value === 'failed') {
    filters.refundStatus = value;
  } else {
    filters.refundStatus = '';
  }
  void load();
}

function openLogs(row: RefundRecordItem) {
  const log = row.logs[0];
  if (!log) {
    ElMessage.info('暂无退款日志');
    return;
  }
  ElMessage.info(`退款日志：${log.flowNo} / ${refundStatusLabel(log.refundStatus)}`);
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="refund-record-page">
    <div class="summary-grid">
      <div class="summary-card">
        <span>累计退款金额(元)</span>
        <strong>{{ money(overview.summary.totalAmount) }}</strong>
      </div>
      <div class="summary-card">
        <span>退款中金额(元)</span>
        <strong>{{ money(overview.summary.processingAmount) }}</strong>
      </div>
      <div class="summary-card">
        <span>退款成功金额(元)</span>
        <strong>{{ money(overview.summary.successAmount) }}</strong>
      </div>
      <div class="summary-card">
        <span>退款失败金额(元)</span>
        <strong>{{ money(overview.summary.failedAmount) }}</strong>
      </div>
    </div>

    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="76px" class="filter-form">
        <el-row :gutter="16">
          <el-col :span="4">
            <el-form-item label="退款单号">
              <el-input v-model="filters.refundNo" clearable placeholder="请输入退款单号" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="来源单号">
              <el-input v-model="filters.sourceOrderNo" clearable placeholder="请输入来源单号" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="用户">
              <el-input v-model="filters.userKeyword" clearable placeholder="请输入用户昵称/手机号" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="订单类型">
              <el-select v-model="filters.orderType" clearable placeholder="请选择">
                <el-option label="服务订单" value="service_order" />
                <el-option label="活动订单" value="activity_order" />
                <el-option label="商家订单" value="merchant_order" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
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
          <el-col :span="2">
            <el-form-item label=" ">
              <el-button type="primary" @click="onSearch">查询</el-button>
              <el-button @click="resetFilters">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-card">
      <el-tabs :model-value="filters.refundStatus" @tab-change="handleTabChange">
        <el-tab-pane v-for="item in tabs" :key="item.status" :name="item.status" :label="`${item.label}(${item.count})`" />
      </el-tabs>

      <el-table :data="rows" v-loading="loading" class="refund-table">
        <el-table-column label="退款单号" min-width="190" prop="refundNo" />
        <el-table-column label="用户信息" min-width="180">
          <template #default="{ row }: { row: RefundRecordItem }">
            <div class="person-cell">
              <el-avatar :size="38" :src="row.user.avatar">{{ initials(row.user.nickname) }}</el-avatar>
              <div>
                <strong>{{ row.user.nickname }}</strong>
                <div class="meta-line">
                  {{ row.user.gender === 'male' ? '男' : row.user.gender === 'female' ? '女' : '未知' }}
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="来源单号" min-width="180" prop="sourceOrderNo" />
        <el-table-column label="退款金额" min-width="100">
          <template #default="{ row }: { row: RefundRecordItem }">¥ {{ money(row.refundAmount) }}</template>
        </el-table-column>
        <el-table-column label="订单类型" min-width="110">
          <template #default="{ row }: { row: RefundRecordItem }">
            <el-tag type="info" effect="light">{{ orderTypeLabel(row.orderType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="退款类型" min-width="130">
          <template #default="{ row }: { row: RefundRecordItem }">{{ refundTypeLabel(row.refundType) }}</template>
        </el-table-column>
        <el-table-column label="退款状态" min-width="120">
          <template #default="{ row }: { row: RefundRecordItem }">
            <el-tag
              :type="
                row.refundStatus === 'success'
                  ? 'success'
                  : row.refundStatus === 'failed'
                    ? 'danger'
                    : 'warning'
              "
              effect="light"
            >
              {{ refundStatusLabel(row.refundStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="退款原因" min-width="150">
          <template #default="{ row }: { row: RefundRecordItem }">{{ textLabel(row.refundReason) }}</template>
        </el-table-column>
        <el-table-column label="记录时间" min-width="170" prop="recordedAt" />
        <el-table-column label="操作" fixed="right" width="100">
          <template #default="{ row }: { row: RefundRecordItem }">
            <el-button link type="primary" @click="openLogs(row)">退款日志</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.refund-record-page {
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
</style>
