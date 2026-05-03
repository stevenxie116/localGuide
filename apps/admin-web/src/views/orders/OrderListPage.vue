<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

import { fetchOrders, fetchServiceOrderOverview, type OrderQuery } from '@/api/orders';
import type { AdminOrder, ServiceOrderOverview } from '@/types/admin';

const router = useRouter();
const loading = ref(false);
const rows = ref<AdminOrder[]>([]);
const overview = ref<ServiceOrderOverview | null>(null);

const filters = reactive<OrderQuery>({
  userKeyword: '',
  escortKeyword: '',
  region: '',
  keyword: '',
  paymentNo: '',
  paymentStatus: '',
  createdFrom: '',
  createdTo: '',
  status: '',
});

const statusMap: Record<AdminOrder['status'], string> = {
  pending_assignment: '待接单',
  pending_start: '待开始',
  pending_departure: '待出发',
  pending_arrival: '待到达',
  pending_service: '待服务',
  in_progress: '进行中',
  accepted: '已加单',
  completed: '已完成',
  cancelled: '已取消',
  refused: '达人拒绝',
  dispute: '纠纷',
  exception: '异常',
};

async function load() {
  loading.value = true;
  try {
    const [orderRows, overviewData] = await Promise.all([
      fetchOrders({ ...filters }),
      fetchServiceOrderOverview(),
    ]);
    rows.value = orderRows;
    overview.value = overviewData;
  } finally {
    loading.value = false;
  }
}

function resetFilters() {
  Object.assign(filters, {
    userKeyword: '',
    escortKeyword: '',
    region: '',
    keyword: '',
    paymentNo: '',
    paymentStatus: '',
    createdFrom: '',
    createdTo: '',
    status: '',
  });
  void load();
}

function filterByStatus(status: string) {
  filters.status = status;
  void load();
}

function handleTabChange(name: string | number) {
  filterByStatus(String(name));
}

function orderStatusLabel(status: AdminOrder['status']) {
  return statusMap[status];
}

function openDetail(orderId: string) {
  void router.push(`/orders/${orderId}`);
}

async function confirmAction(name: string) {
  await ElMessageBox.confirm(`确认执行${name}操作？`, name, { type: 'warning' });
  ElMessage.success(`${name}操作已记录`);
}

function money(value?: number) {
  return (value ?? 0).toFixed(2);
}

function paymentStatusLabel(status?: AdminOrder['paymentStatus']) {
  return status === 'paid' ? '已支付' : '待支付';
}

function cancellationLabel(status?: AdminOrder['cancellationStatus']) {
  return status === 'cancelled' ? '已取消' : '未取消';
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="page-stack">
    <div class="summary-grid">
      <div v-for="item in overview?.summaryCards ?? []" :key="item.key" class="summary-card" :class="`tone-${item.tone}`">
        <div class="summary-icon">▣</div>
        <div>
          <span>{{ item.label }}</span>
          <strong>{{ item.value }}</strong>
          <small>{{ item.description }}</small>
        </div>
      </div>
    </div>

    <el-card shadow="never">
      <el-form :model="filters" label-width="74px" class="filter-form">
        <el-row :gutter="16">
          <el-col :span="4"><el-form-item label="用户筛选"><el-input v-model="filters.userKeyword" clearable placeholder="请输入用户昵称/手机号" /></el-form-item></el-col>
          <el-col :span="4"><el-form-item label="代理筛选"><el-input clearable placeholder="点击选择" /></el-form-item></el-col>
          <el-col :span="4"><el-form-item label="分销筛选"><el-input clearable placeholder="点击选择" /></el-form-item></el-col>
          <el-col :span="4"><el-form-item label="达人筛选"><el-input v-model="filters.escortKeyword" clearable placeholder="点击选择" /></el-form-item></el-col>
          <el-col :span="4"><el-form-item label="城市筛选"><el-input v-model="filters.region" clearable placeholder="点击选择" /></el-form-item></el-col>
          <el-col :span="4"><el-form-item label="订单编号"><el-input v-model="filters.keyword" clearable placeholder="请输入订单编号" /></el-form-item></el-col>
          <el-col :span="4"><el-form-item label="支付编号"><el-input v-model="filters.paymentNo" clearable placeholder="请输入支付编号" /></el-form-item></el-col>
          <el-col :span="4">
            <el-form-item label="支付状态">
              <el-radio-group v-model="filters.paymentStatus">
                <el-radio-button label="" value="">全部</el-radio-button>
                <el-radio-button label="未支付" value="unpaid" />
                <el-radio-button label="已支付" value="paid" />
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="5"><el-form-item label="下单时间"><el-date-picker v-model="filters.createdFrom" value-format="YYYY-MM-DD" type="date" placeholder="开始时间" /></el-form-item></el-col>
          <el-col :span="11"><el-form-item label=" "><el-button type="primary" @click="load">查询</el-button><el-button @click="resetFilters">重置</el-button><el-button type="success" @click="ElMessage.success('服务订单已导出')">导出</el-button></el-form-item></el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-card shadow="never" class="order-card">
      <el-tabs :model-value="filters.status ?? ''" @tab-change="handleTabChange">
        <el-tab-pane v-for="item in overview?.statusTabs ?? []" :key="item.status" :name="item.status" :label="`${item.label}(${item.count})`" />
      </el-tabs>

      <el-table :data="rows" v-loading="loading" class="service-table">
        <el-table-column label="订单信息" min-width="290">
          <template #default="{ row }">
            <div class="order-id">订单ID：{{ row.orderId }}　订单号：{{ row.paymentNo || row.orderId }}</div>
            <div class="product-cell">
              <el-image :src="row.productImage" class="product-image" fit="cover" />
              <div>
                <strong>{{ row.merchantName || row.serviceType }}</strong>
                <div class="price">￥ {{ money(row.serviceFee || row.amount) }} <span>/ {{ row.durationMinutes ?? 60 }}分钟</span></div>
                <div class="muted">数量：{{ row.quantity ?? 1 }} / 项</div>
                <div class="muted">下单时间：{{ row.createdAt }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="费用信息" min-width="220">
          <template #default="{ row }">
            <div>支付编号：{{ row.paymentNo || '无' }}</div>
            <div>订单金额：{{ money(row.amount) }}</div>
            <div>实付金额：{{ money(row.actualAmount ?? row.amount) }} 含车费 <span class="danger">({{ money(row.vehicleFee) }})</span></div>
            <div>达人服务费：{{ money(row.serviceFee ?? row.amount) }}</div>
          </template>
        </el-table-column>
        <el-table-column label="接单人员" min-width="140">
          <template #default="{ row }">
            <div class="person-cell"><el-avatar :size="34">{{ row.escortName.slice(0, 1) }}</el-avatar><div>{{ row.escortName }}<br /><small>男 31岁</small></div></div>
          </template>
        </el-table-column>
        <el-table-column label="所属用户" min-width="170">
          <template #default="{ row }">
            <div class="person-cell"><el-avatar :size="34">{{ row.userName.slice(0, 1) }}</el-avatar><div>{{ row.userName }}<br /><small>男</small></div></div>
          </template>
        </el-table-column>
        <el-table-column label="订单状态" min-width="150">
          <template #default="{ row }">
            <div>订单状态：{{ orderStatusLabel(row.status) }}</div>
            <div>取消状态：<span :class="{ danger: row.cancellationStatus === 'cancelled' }">{{ cancellationLabel(row.cancellationStatus) }}</span></div>
            <div>异常状态：<span class="success">{{ row.abnormalStatus === 'abnormal' ? '异常' : '正常' }}</span></div>
          </template>
        </el-table-column>
        <el-table-column label="支付信息" min-width="190">
          <template #default="{ row }">
            <div>支付方式：{{ row.paymentMethod ?? '余额支付' }}</div>
            <div>支付状态：<span class="success">{{ paymentStatusLabel(row.paymentStatus) }}</span></div>
            <div>支付时间：{{ row.paidAt || '无' }}</div>
          </template>
        </el-table-column>
        <el-table-column label="预约信息" min-width="150">
          <template #default="{ row }">
            <div>预约日期：{{ row.appointmentDate ?? row.scheduledAt.slice(0, 10) }}</div>
            <div>预约时间：{{ row.appointmentTime ?? row.scheduledAt.slice(11, 16) }}</div>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="170">
          <template #default="{ row }">
            <el-button link type="primary" @click="confirmAction('出发')">出发</el-button>
            <el-button link type="danger" @click="confirmAction('取消')">取消</el-button>
            <el-button link type="warning" @click="confirmAction('转单')">转单</el-button>
            <el-button link type="primary" @click="openDetail(row.orderId)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.page-stack {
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
  display: flex;
  align-items: center;
  gap: 20px;
  min-height: 110px;
  padding: 18px;
  border-radius: 6px;
  background: #fff;
  border: 1px solid var(--hp-border);
}

.summary-icon {
  width: 88px;
  height: 88px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 18px;
  font-size: 32px;
}

.tone-violet .summary-icon { color: #7c7af2; background: #f0efff; }
.tone-green .summary-icon { color: #32ca8f; background: #e9fbf3; }
.tone-orange .summary-icon { color: #ff9822; background: #fff3e5; }
.tone-blue .summary-icon { color: #5a9bec; background: #eef7ff; }

.summary-card span,
.muted {
  color: #8a96aa;
}

.summary-card strong {
  display: block;
  margin: 8px 0;
  font-size: 26px;
  font-weight: 500;
}

.summary-card small {
  color: #7d889a;
}

.filter-form {
  padding-top: 12px;
}

.order-card :deep(.el-card__body) {
  padding-top: 12px;
}

.order-id {
  margin-bottom: 10px;
  color: #5c677a;
}

.product-cell,
.person-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.product-image {
  width: 86px;
  height: 86px;
  border-radius: 4px;
}

.price {
  margin: 7px 0;
  color: #35bdf4;
  font-weight: 700;
}

.price span {
  color: #8a96aa;
  font-weight: 400;
}

.danger {
  color: #ff5d62;
}

.success {
  color: #42b45c;
}

.service-table :deep(.el-table__row) {
  vertical-align: top;
}
</style>
