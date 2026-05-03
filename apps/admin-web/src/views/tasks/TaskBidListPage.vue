<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute } from 'vue-router';

import { auditTaskBid, fetchTaskBids } from '@/api/task-bids';
import type { TaskBidAuditStatus, TaskBidItem, TaskBidQuery } from '@/types/admin';

const route = useRoute();
const loading = ref(false);
const rows = ref<TaskBidItem[]>([]);
const bidRange = ref<string[]>([]);

const filters = reactive<TaskBidQuery>({
  auditStatus: '',
  bidFrom: '',
  bidTo: '',
  taskId: '',
});

const tableRows = computed(() => rows.value);

function initials(name: string) {
  return name.trim().slice(0, 1).toUpperCase() || '?';
}

function genderLabel(gender: TaskBidItem['escort']['gender']) {
  if (gender === 'male') return '男';
  if (gender === 'female') return '女';
  return '未知';
}

function auditStatusLabel(status: TaskBidAuditStatus) {
  if (status === 'approved') return '已通过';
  if (status === 'rejected') return '已驳回';
  if (status === 'pending') return '待审核';
  return '全部';
}

function timeLabel(value?: string) {
  return value?.trim() ? value : '无';
}

function textLabel(value?: string) {
  return value?.trim() ? value : '无';
}

function syncBidRange() {
  filters.bidFrom = bidRange.value[0] ?? '';
  filters.bidTo = bidRange.value[1] ?? '';
}

function previewUrl(row: TaskBidItem) {
  return row.photos[0] ?? '';
}

async function load() {
  loading.value = true;
  try {
    rows.value = await fetchTaskBids({ ...filters });
  } finally {
    loading.value = false;
  }
}

function resetFilters() {
  filters.auditStatus = '';
  filters.bidFrom = '';
  filters.bidTo = '';
  bidRange.value = [];
  if (typeof route.query.taskId === 'string') {
    filters.taskId = route.query.taskId;
  } else {
    filters.taskId = '';
  }
  void load();
}

function onSearch() {
  syncBidRange();
  void load();
}

async function approveBid(row: TaskBidItem) {
  await auditTaskBid(row.bidId, { auditStatus: 'approved' });
  ElMessage.success('竞选已审核通过');
  await load();
}

async function rejectBid(row: TaskBidItem) {
  await ElMessageBox.confirm(`确认驳回竞选 ${row.bidId}？`, '驳回竞选', {
    type: 'warning',
  });
  await auditTaskBid(row.bidId, {
    auditStatus: 'rejected',
    rejectReason: '不符合当前任务要求',
  });
  ElMessage.success('竞选已驳回');
  await load();
}

onMounted(() => {
  if (typeof route.query.taskId === 'string') {
    filters.taskId = route.query.taskId;
  }
  void load();
});
</script>

<template>
  <div class="task-bid-page">
    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="76px" class="filter-form">
        <el-row :gutter="16">
          <el-col :span="4">
            <el-form-item label="审核状态">
              <el-select v-model="filters.auditStatus" clearable placeholder="请选择审核状态">
                <el-option label="待审核" value="pending" />
                <el-option label="已通过" value="approved" />
                <el-option label="已驳回" value="rejected" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="7">
            <el-form-item label="竞选时间">
              <el-date-picker
                v-model="bidRange"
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
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-card">
      <el-table :data="tableRows" v-loading="loading" class="task-bid-table">
        <el-table-column type="selection" width="46" />
        <el-table-column label="任务需求" min-width="180">
          <template #default="{ row }: { row: TaskBidItem }">
            {{ row.task.title }}
          </template>
        </el-table-column>

        <el-table-column label="达人信息" min-width="170">
          <template #default="{ row }: { row: TaskBidItem }">
            <div class="person-cell">
              <el-avatar :size="38" :src="row.escort.avatar">{{ initials(row.escort.nickname) }}</el-avatar>
              <div>
                <strong>{{ row.escort.nickname }}</strong>
                <div class="meta-line">{{ genderLabel(row.escort.gender) }}</div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="用户" min-width="170">
          <template #default="{ row }: { row: TaskBidItem }">
            <div class="person-cell">
              <el-avatar :size="38" :src="row.publisher.avatar">
                {{ initials(row.publisher.nickname) }}
              </el-avatar>
              <div>
                <strong>{{ row.publisher.nickname }}</strong>
                <div class="meta-line">{{ genderLabel(row.publisher.gender) }}</div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="达人自述" min-width="420" prop="introduction" show-overflow-tooltip />

        <el-table-column label="照片" min-width="120">
          <template #default="{ row }: { row: TaskBidItem }">
            <el-image v-if="previewUrl(row)" :src="previewUrl(row)" class="photo-image" fit="cover">
              <template #error>
                <div class="photo-fallback">图片</div>
              </template>
            </el-image>
            <div v-else class="photo-fallback">图片</div>
          </template>
        </el-table-column>

        <el-table-column label="竞选时间" min-width="170">
          <template #default="{ row }: { row: TaskBidItem }">
            {{ timeLabel(row.bidAt) }}
          </template>
        </el-table-column>

        <el-table-column label="审核状态" min-width="120">
          <template #default="{ row }: { row: TaskBidItem }">
            <el-tag
              :type="
                row.auditStatus === 'approved'
                  ? 'success'
                  : row.auditStatus === 'rejected'
                    ? 'danger'
                    : 'warning'
              "
              effect="light"
            >
              {{ auditStatusLabel(row.auditStatus) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="审核时间" min-width="170">
          <template #default="{ row }: { row: TaskBidItem }">
            {{ timeLabel(row.auditedAt) }}
          </template>
        </el-table-column>

        <el-table-column label="驳回原因" min-width="180">
          <template #default="{ row }: { row: TaskBidItem }">
            {{ textLabel(row.rejectReason) }}
          </template>
        </el-table-column>

        <el-table-column label="操作" fixed="right" width="140">
          <template #default="{ row }: { row: TaskBidItem }">
            <template v-if="row.auditStatus === 'pending'">
              <el-button link type="warning" @click="approveBid(row)">审核</el-button>
              <el-button link type="danger" @click="rejectBid(row)">驳回</el-button>
            </template>
            <span v-else class="done-text">已审核</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.task-bid-page {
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

.person-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.meta-line,
.done-text {
  color: #8a96aa;
  font-size: 12px;
}

.photo-image,
.photo-fallback {
  width: 82px;
  height: 82px;
  border-radius: 6px;
}

.photo-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #eaf5ff, #d7ebff);
  color: #2f7edb;
  font-weight: 700;
}
</style>
