<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';

import { fetchActivityOrderOverview } from '@/api/activity-orders';
import type { ActivityOrderOverview } from '@/types/admin';

type ActivityOrder = ActivityOrderOverview['orders'][number];

const loading = ref(false);
const overview = ref<ActivityOrderOverview>({
  statusTabs: [],
  orders: [],
});

const filters = reactive({
  orderNo: '',
  userKeyword: '',
  status: '',
});

const statusMap: Record<ActivityOrder['orderStatus'], { label: string; type: 'primary' | 'success' | 'warning' | 'info' | 'danger' }> = {
  pending_pay: { label: '待支付', type: 'warning' },
  pending_start: { label: '待开始', type: 'primary' },
  in_progress: { label: '进行中', type: 'success' },
  ended: { label: '已结束', type: 'info' },
  cancelled: { label: '已取消', type: 'danger' },
};

const paymentStatusMap: Record<ActivityOrder['paymentStatus'], { label: string; type: 'success' | 'warning' | 'info' }> = {
  paid: { label: '已支付', type: 'success' },
  offline_paid: { label: '线下支付', type: 'success' },
  unpaid: { label: '未支付', type: 'warning' },
};

const verificationStatusMap: Record<ActivityOrder['verificationStatus'], { label: string; type: 'success' | 'info' }> = {
  verified: { label: '已核销', type: 'success' },
  unverified: { label: '未核销', type: 'info' },
};

const filteredRows = computed(() => {
  return overview.value.orders.filter((row) => {
    const matchesStatus = !filters.status || row.orderStatus === filters.status;
    const matchesOrderNo = !filters.orderNo || row.orderNo.includes(filters.orderNo.trim());
    const keyword = filters.userKeyword.trim().toLowerCase();
    const matchesUser =
      !keyword ||
      row.userName.toLowerCase().includes(keyword) ||
      row.wechatNo.toLowerCase().includes(keyword);
    return matchesStatus && matchesOrderNo && matchesUser;
  });
});

const tabItems = computed(() => {
  return overview.value.statusTabs.map((tab) => ({
    ...tab,
    count: tab.status
      ? overview.value.orders.filter((row) => row.orderStatus === tab.status).length
      : overview.value.orders.length,
  }));
});

async function load() {
  loading.value = true;
  try {
    overview.value = await fetchActivityOrderOverview();
  } finally {
    loading.value = false;
  }
}

function resetFilters() {
  Object.assign(filters, {
    orderNo: '',
    userKeyword: '',
    status: '',
  });
}

function handleTabChange(name: string | number) {
  filters.status = String(name);
}

function money(value: number) {
  return value.toFixed(2);
}

function genderLabel(gender: ActivityOrder['userGender']) {
  return gender === 'male' ? '男' : '女';
}

function initials(name: string) {
  return name.slice(0, 1) || '用';
}

async function deleteOrder(row: ActivityOrder) {
  await ElMessageBox.confirm(`确认删除活动订单 ${row.orderNo}？`, '删除活动订单', {
    type: 'warning',
  });
  ElMessage.success('删除操作已记录');
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="activity-order-page">
    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="76px" class="filter-form">
        <el-row :gutter="16">
          <el-col :span="7">
            <el-form-item label="订单编号">
              <el-input v-model="filters.orderNo" clearable placeholder="请输入订单编号" />
            </el-form-item>
          </el-col>
          <el-col :span="7">
            <el-form-item label="用户">
              <el-input v-model="filters.userKeyword" clearable placeholder="请输入昵称/微信号" />
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label=" ">
              <el-button type="primary" @click="load">查询</el-button>
              <el-button @click="resetFilters">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-card">
      <el-tabs :model-value="filters.status" @tab-change="handleTabChange">
        <el-tab-pane
          v-for="item in tabItems"
          :key="item.status"
          :name="item.status"
          :label="`${item.label}(${item.count})`"
        />
      </el-tabs>

      <el-table :data="filteredRows" v-loading="loading" class="activity-table">
        <el-table-column label="订单信息" min-width="330">
          <template #default="{ row }: { row: ActivityOrder }">
            <div class="order-no">订单编号：{{ row.orderNo }}</div>
            <div class="activity-info">
              <el-image :src="row.activityImage" class="activity-image" fit="cover">
                <template #error>
                  <div class="image-fallback">活动</div>
                </template>
              </el-image>
              <div class="activity-copy">
                <strong>{{ row.activityTitle }}</strong>
                <div class="muted">报名人数：{{ row.participantCount }}</div>
                <div class="muted">活动时间：{{ row.activityTime }}</div>
                <div class="price">￥{{ money(row.unitPrice) }} <span>/ 人</span></div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="支付信息" min-width="210">
          <template #default="{ row }: { row: ActivityOrder }">
            <div>支付编号：{{ row.paymentNo }}</div>
            <div>订单金额：￥{{ money(row.orderAmount) }}</div>
            <div>实付金额：<span class="amount">￥{{ money(row.paidAmount) }}</span></div>
            <div class="muted">支付方式：{{ row.paymentMethod }}</div>
          </template>
        </el-table-column>

        <el-table-column label="申请信息" min-width="150">
          <template #default="{ row }: { row: ActivityOrder }">
            <div class="user-cell">
              <el-avatar :size="36" :src="row.userAvatar">{{ initials(row.userName) }}</el-avatar>
              <div>
                <strong>{{ row.userName }}</strong>
                <div class="muted">{{ genderLabel(row.userGender) }}</div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="微信号" min-width="130" prop="wechatNo" />

        <el-table-column label="订单状态" min-width="110">
          <template #default="{ row }: { row: ActivityOrder }">
            <el-tag :type="statusMap[row.orderStatus].type" effect="light">
              {{ statusMap[row.orderStatus].label }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="支付状态" min-width="120">
          <template #default="{ row }: { row: ActivityOrder }">
            <el-tag :type="paymentStatusMap[row.paymentStatus].type" effect="light">
              {{ paymentStatusMap[row.paymentStatus].label }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="核销信息" min-width="160">
          <template #default="{ row }: { row: ActivityOrder }">
            <div>核销码：{{ row.verificationCode }}</div>
            <el-tag
              class="verify-tag"
              :type="verificationStatusMap[row.verificationStatus].type"
              effect="plain"
            >
              {{ verificationStatusMap[row.verificationStatus].label }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="创建时间" min-width="170" prop="createdAt" />

        <el-table-column label="操作" fixed="right" width="92">
          <template #default="{ row }: { row: ActivityOrder }">
            <el-button link type="danger" @click="deleteOrder(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.activity-order-page {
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
  padding-top: 12px;
}

.activity-table {
  font-size: 13px;
}

.order-no {
  color: #5c677a;
  margin-bottom: 10px;
}

.activity-info,
.user-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.activity-image,
.image-fallback {
  width: 86px;
  height: 86px;
  border-radius: 4px;
  flex: 0 0 auto;
}

.image-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #eaf5ff, #d7ebff);
  color: #2f7edb;
  font-weight: 700;
}

.activity-copy {
  min-width: 0;
}

.activity-copy strong {
  display: block;
  max-width: 190px;
  margin-bottom: 8px;
  overflow: hidden;
  color: #26364d;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.muted {
  color: #8a96aa;
  line-height: 1.8;
}

.price,
.amount {
  color: #2f9bff;
  font-weight: 700;
}

.price {
  margin-top: 6px;
}

.price span {
  color: #8a96aa;
  font-weight: 400;
}

.verify-tag {
  margin-top: 6px;
}
</style>
