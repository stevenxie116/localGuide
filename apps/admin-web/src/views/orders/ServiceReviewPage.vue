<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';

import {
  auditServiceReview,
  createVirtualServiceReview,
  deleteServiceReview,
  fetchServiceReviewOverview,
} from '@/api/service-reviews';
import type {
  CreateVirtualServiceReviewPayload,
  ServiceReviewAuditStatus,
  ServiceReviewItem,
  ServiceReviewQuery,
} from '@/types/admin';

const loading = ref(false);
const submitting = ref(false);
const dialogVisible = ref(false);
const selectedReviews = ref<ServiceReviewItem[]>([]);
const overview = ref({
  statusTabs: [
    { status: '', label: '全部', count: 0 },
    { status: 'pending', label: '待审核', count: 0 },
    { status: 'approved', label: '已通过', count: 0 },
    { status: 'rejected', label: '已驳回', count: 0 },
  ],
  reviews: [] as ServiceReviewItem[],
});

const filters = reactive<ServiceReviewQuery>({
  auditStatus: '',
  escortKeyword: '',
  reviewType: '',
  userKeyword: '',
});

const virtualForm = reactive<CreateVirtualServiceReviewPayload>({
  content: '',
  escortName: '',
  orderNo: '',
  reviewType: 'user_to_escort',
  score: 5,
  serviceName: '',
  tags: [],
  userName: '',
});

const tagInput = ref('');
const rows = computed(() => overview.value.reviews);
const tabItems = computed(() => overview.value.statusTabs);

async function load() {
  loading.value = true;
  try {
    overview.value = await fetchServiceReviewOverview({ ...filters });
  } finally {
    loading.value = false;
  }
}

function resetFilters() {
  Object.assign(filters, {
    auditStatus: '',
    escortKeyword: '',
    reviewType: '',
    userKeyword: '',
  });
  void load();
}

function handleTabChange(name: string | number) {
  filters.auditStatus = toAuditStatus(name);
  void load();
}

function toAuditStatus(name: string | number): ServiceReviewAuditStatus {
  const value = String(name);
  if (value === 'pending' || value === 'approved' || value === 'rejected') return value;
  return '';
}

function handleSelectionChange(selection: ServiceReviewItem[]) {
  selectedReviews.value = selection;
}

function money(value: number) {
  return value.toFixed(2);
}

function genderLabel(gender: ServiceReviewItem['user']['gender']) {
  return gender === 'male' ? '男' : '女';
}

function reviewTypeLabel(type: ServiceReviewItem['reviewType']) {
  return type === 'user_to_escort' ? '用户评价达人' : '达人评价用户';
}

function auditStatusLabel(status: ServiceReviewItem['auditStatus']) {
  if (status === 'approved') return '已通过';
  if (status === 'rejected') return '已驳回';
  return '待审核';
}

function initials(name: string) {
  return name.slice(0, 1) || '评';
}

function openVirtualDialog() {
  Object.assign(virtualForm, {
    content: '',
    escortName: '',
    orderNo: '',
    reviewType: 'user_to_escort',
    score: 5,
    serviceName: '',
    tags: [],
    userName: '',
  });
  tagInput.value = '';
  dialogVisible.value = true;
}

async function submitVirtualReview() {
  submitting.value = true;
  try {
    virtualForm.tags = tagInput.value
      .split(/[，,]/)
      .map((item) => item.trim())
      .filter(Boolean);
    await createVirtualServiceReview({ ...virtualForm });
    ElMessage.success('虚拟评论已添加');
    dialogVisible.value = false;
    await load();
  } finally {
    submitting.value = false;
  }
}

async function approveReview(row: ServiceReviewItem) {
  await auditServiceReview(row.reviewId, { auditStatus: 'approved' });
  ElMessage.success('评价已通过审核');
  await load();
}

async function removeReview(row: ServiceReviewItem) {
  await ElMessageBox.confirm(`确认删除评价 ${row.reviewId}？`, '删除评价', { type: 'warning' });
  await deleteServiceReview(row.reviewId);
  ElMessage.success('评价已删除');
  await load();
}

async function removeSelectedReviews() {
  if (!selectedReviews.value.length) {
    ElMessage.warning('请先选择评价');
    return;
  }
  await ElMessageBox.confirm(`确认删除 ${selectedReviews.value.length} 条评价？`, '批量删除', {
    type: 'warning',
  });
  await Promise.all(selectedReviews.value.map((item) => deleteServiceReview(item.reviewId)));
  ElMessage.success('已删除选中评价');
  await load();
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="service-review-page">
    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="76px" class="filter-form">
        <el-row :gutter="18">
          <el-col :span="4">
            <el-form-item label="用户筛选">
              <el-input v-model="filters.userKeyword" clearable placeholder="请输入用户昵称/手机号" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="达人筛选">
              <el-input v-model="filters.escortKeyword" clearable placeholder="点击选择" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="评论类型">
              <el-select v-model="filters.reviewType" clearable placeholder="请选择评论类型">
                <el-option label="用户评价达人" value="user_to_escort" />
                <el-option label="达人评价用户" value="escort_to_user" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label=" ">
              <el-button type="primary" @click="load">查询</el-button>
              <el-button @click="resetFilters">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-card">
      <div class="toolbar">
        <el-button type="primary" @click="openVirtualDialog">+ 添加虚拟评论</el-button>
        <el-button @click="removeSelectedReviews">删除</el-button>
      </div>

      <el-tabs :model-value="filters.auditStatus" @tab-change="handleTabChange">
        <el-tab-pane
          v-for="item in tabItems"
          :key="item.status"
          :name="item.status"
          :label="item.label"
        />
      </el-tabs>

      <el-table
        :data="rows"
        v-loading="loading"
        class="review-table"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="46" />
        <el-table-column label="订单" min-width="310">
          <template #default="{ row }: { row: ServiceReviewItem }">
            <div class="order-cell">
              <el-image :src="row.order.serviceImage" class="service-image" fit="cover">
                <template #error>
                  <div class="image-fallback">{{ initials(row.order.serviceName) }}</div>
                </template>
              </el-image>
              <div class="order-copy">
                <strong>{{ row.order.serviceName }}</strong>
                <div class="price">
                  ￥ {{ money(row.order.servicePrice) }}
                  <span>/ {{ row.order.durationMinutes }}分钟</span>
                </div>
                <div class="muted">数量：{{ row.order.quantity }} / 项</div>
                <div class="muted">下单时间：{{ row.order.orderedAt }}</div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="达人" min-width="200">
          <template #default="{ row }: { row: ServiceReviewItem }">
            <div class="person-cell">
              <el-avatar :size="38" :src="row.escort.avatar">
                {{ initials(row.escort.nickname) }}
              </el-avatar>
              <div>
                <strong>{{ row.escort.nickname }}</strong>
                <div class="gender-line">
                  <span :class="row.escort.gender">{{ genderLabel(row.escort.gender) }}</span>
                  <span v-if="row.escort.age">{{ row.escort.age }}岁</span>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="用户" min-width="220">
          <template #default="{ row }: { row: ServiceReviewItem }">
            <div class="person-cell">
              <el-avatar :size="38" :src="row.user.avatar">{{ initials(row.user.nickname) }}</el-avatar>
              <div>
                <strong>{{ row.user.nickname }}</strong>
                <div class="gender-line">
                  <span :class="row.user.gender">{{ genderLabel(row.user.gender) }}</span>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="评价标签" min-width="230">
          <template #default="{ row }: { row: ServiceReviewItem }">
            <span v-if="!row.tags.length" class="muted">无</span>
            <el-tag v-for="tag in row.tags" v-else :key="tag" effect="plain" class="review-tag">
              {{ tag }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="评价内容" min-width="260" prop="content" />
        <el-table-column label="评价星级" width="110" prop="score" />
        <el-table-column label="评价类型" min-width="140">
          <template #default="{ row }: { row: ServiceReviewItem }">
            {{ reviewTypeLabel(row.reviewType) }}
          </template>
        </el-table-column>
        <el-table-column label="审核状态" width="120">
          <template #default="{ row }: { row: ServiceReviewItem }">
            <el-tag
              :type="
                row.auditStatus === 'approved'
                  ? 'success'
                  : row.auditStatus === 'rejected'
                    ? 'danger'
                    : 'info'
              "
              effect="light"
            >
              {{ auditStatusLabel(row.auditStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="112">
          <template #default="{ row }: { row: ServiceReviewItem }">
            <el-button link type="primary" @click="approveReview(row)">审核</el-button>
            <el-button link type="danger" @click="removeReview(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" title="添加虚拟评论" width="520px">
      <el-form :model="virtualForm" label-width="92px">
        <el-form-item label="订单编号">
          <el-input v-model="virtualForm.orderNo" placeholder="请输入订单编号" />
        </el-form-item>
        <el-form-item label="订单名称">
          <el-input v-model="virtualForm.serviceName" placeholder="请输入服务名称" />
        </el-form-item>
        <el-form-item label="达人">
          <el-input v-model="virtualForm.escortName" placeholder="请输入达人昵称" />
        </el-form-item>
        <el-form-item label="用户">
          <el-input v-model="virtualForm.userName" placeholder="请输入用户昵称" />
        </el-form-item>
        <el-form-item label="评论类型">
          <el-select v-model="virtualForm.reviewType">
            <el-option label="用户评价达人" value="user_to_escort" />
            <el-option label="达人评价用户" value="escort_to_user" />
          </el-select>
        </el-form-item>
        <el-form-item label="评分">
          <el-input-number v-model="virtualForm.score" :min="1" :max="5" />
        </el-form-item>
        <el-form-item label="标签">
          <el-input v-model="tagInput" placeholder="多个标签用逗号分隔" />
        </el-form-item>
        <el-form-item label="内容">
          <el-input v-model="virtualForm.content" type="textarea" :rows="4" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitVirtualReview">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.service-review-page {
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
  padding: 18px 18px 0;
}

.toolbar {
  display: flex;
  gap: 10px;
  margin-bottom: 14px;
}

.review-table {
  font-size: 13px;
}

.order-cell,
.person-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.service-image,
.image-fallback {
  width: 86px;
  height: 86px;
  border-radius: 5px;
  flex: 0 0 auto;
}

.image-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #eef7ff;
  color: #2f9bff;
  font-weight: 700;
}

.order-copy strong,
.person-cell strong {
  color: #26364d;
}

.price {
  margin: 6px 0 2px;
  color: #2f9bff;
  font-weight: 700;
}

.price span,
.muted {
  color: #8a96aa;
  font-weight: 400;
}

.gender-line {
  display: flex;
  gap: 4px;
  margin-top: 3px;
  color: #7d889a;
  font-size: 12px;
}

.male {
  color: #2f9bff;
}

.female {
  color: #ff6f91;
}

.review-tag {
  margin: 0 6px 6px 0;
  color: #35bdf4;
  border-color: #b7ecff;
}
</style>
