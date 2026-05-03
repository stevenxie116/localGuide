<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';

import { fetchRechargeRecords } from '@/api/recharge-records';
import type { RechargeRecordItem, RechargeRecordPaymentMethod, RechargeRecordPaymentStatus, RechargeRecordQuery } from '@/types/admin';

const loading = ref(false);
const submittedRange = ref<string[]>([]);
const rows = ref<RechargeRecordItem[]>([]);

const filters = reactive<RechargeRecordQuery>({
  paymentMethod: '',
  paymentStatus: '',
  rechargeNo: '',
  submittedFrom: '',
  submittedTo: '',
  userKeyword: '',
});

const tableRows = computed(() => rows.value);

function initials(name: string) {
  return name.trim().slice(0, 1).toUpperCase() || '?';
}

function money(value?: number) {
  return (value ?? 0).toFixed(2);
}

function paymentMethodLabel(method: RechargeRecordPaymentMethod) {
  if (method === 'wechat') return '微信支付';
  if (method === 'alipay') return '支付宝';
  if (method === 'balance') return '余额支付';
  return '未知方式';
}

function paymentStatusLabel(status: RechargeRecordPaymentStatus) {
  if (status === 'paid') return '已支付';
  if (status === 'closed') return '已关闭';
  if (status === 'unpaid') return '未支付';
  return '未知状态';
}

function timeLabel(value?: string) {
  return value?.trim() ? value : '无';
}

function textLabel(value?: string) {
  return value?.trim() ? value : '无';
}

function syncSubmittedRange() {
  filters.submittedFrom = submittedRange.value[0] ?? '';
  filters.submittedTo = submittedRange.value[1] ?? '';
}

async function load() {
  loading.value = true;
  try {
    rows.value = await fetchRechargeRecords({ ...filters });
  } finally {
    loading.value = false;
  }
}

function resetFilters() {
  filters.paymentMethod = '';
  filters.paymentStatus = '';
  filters.rechargeNo = '';
  filters.submittedFrom = '';
  filters.submittedTo = '';
  filters.userKeyword = '';
  submittedRange.value = [];
  void load();
}

function onSearch() {
  syncSubmittedRange();
  void load();
}

function exportRecords() {
  ElMessage.info('导出功能待接入');
}

function openDetail(row: RechargeRecordItem) {
  ElMessage.info(`充值详情待接入，当前记录：${row.rechargeRecordId}`);
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="recharge-record-page">
    <el-alert title="温馨提示：用户充值记录" type="warning" :closable="false" class="tips-banner" />

    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="76px" class="filter-form">
        <el-row :gutter="16">
          <el-col :span="4">
            <el-form-item label="充值单号">
              <el-input v-model="filters.rechargeNo" clearable placeholder="请输入充值单号" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="用户">
              <el-input v-model="filters.userKeyword" clearable placeholder="请输入用户昵称/手机号" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="支付方式">
              <el-select v-model="filters.paymentMethod" clearable placeholder="请选择">
                <el-option label="微信支付" value="wechat" />
                <el-option label="支付宝" value="alipay" />
                <el-option label="余额支付" value="balance" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="支付状态">
              <el-select v-model="filters.paymentStatus" clearable placeholder="请选择">
                <el-option label="未支付" value="unpaid" />
                <el-option label="已支付" value="paid" />
                <el-option label="已关闭" value="closed" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="下单时间">
              <el-date-picker
                v-model="submittedRange"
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
              <el-button type="success" @click="exportRecords">导出</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-card">
      <el-table :data="tableRows" v-loading="loading" class="recharge-table">
        <el-table-column label="用户信息" min-width="180">
          <template #default="{ row }: { row: RechargeRecordItem }">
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
        <el-table-column label="充值单号" min-width="190" prop="rechargeNo" />
        <el-table-column label="充值金额" min-width="100">
          <template #default="{ row }: { row: RechargeRecordItem }">{{ money(row.rechargeAmount) }}</template>
        </el-table-column>
        <el-table-column label="赠送金额" min-width="100">
          <template #default="{ row }: { row: RechargeRecordItem }">{{ money(row.giftAmount) }}</template>
        </el-table-column>
        <el-table-column label="支付方式" min-width="110">
          <template #default="{ row }: { row: RechargeRecordItem }">
            <el-tag type="success" effect="light">{{ paymentMethodLabel(row.paymentMethod) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="支付状态" min-width="110">
          <template #default="{ row }: { row: RechargeRecordItem }">
            <el-tag
              :type="
                row.paymentStatus === 'paid'
                  ? 'success'
                  : row.paymentStatus === 'closed'
                    ? 'info'
                    : 'danger'
              "
              effect="light"
            >
              {{ paymentStatusLabel(row.paymentStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="套餐" min-width="140" prop="packageName" />
        <el-table-column label="系统备注" min-width="260">
          <template #default="{ row }: { row: RechargeRecordItem }">{{ textLabel(row.systemRemark) }}</template>
        </el-table-column>
        <el-table-column label="提交时间" min-width="170">
          <template #default="{ row }: { row: RechargeRecordItem }">{{ timeLabel(row.submittedAt) }}</template>
        </el-table-column>
        <el-table-column label="支付时间" min-width="170">
          <template #default="{ row }: { row: RechargeRecordItem }">{{ timeLabel(row.paidAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="90">
          <template #default="{ row }: { row: RechargeRecordItem }">
            <el-button link type="primary" @click="openDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.recharge-record-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.tips-banner {
  margin-bottom: 0;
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
