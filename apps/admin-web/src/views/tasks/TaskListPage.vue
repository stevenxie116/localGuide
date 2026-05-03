<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

import { fetchTaskListings } from '@/api/task-listings';
import type { TaskListingItem, TaskListingQuery, TaskListingTaskType } from '@/types/admin';

const loading = ref(false);
const rows = ref<TaskListingItem[]>([]);
const publishedRange = ref<string[]>([]);
const router = useRouter();

const filters = reactive<TaskListingQuery>({
  publishedFrom: '',
  publishedTo: '',
  taskType: '',
  title: '',
  userKeyword: '',
});

const tableRows = computed(() => rows.value);

function initials(name: string) {
  return name.trim().slice(0, 1).toUpperCase() || '?';
}

function genderLabel(gender: TaskListingItem['publisher']['gender']) {
  if (gender === 'male') return '男';
  if (gender === 'female') return '女';
  return '不限';
}

function taskTypeLabel(type: TaskListingTaskType) {
  if (type === 'grab') return '抢单';
  if (type === 'bid') return '竞选';
  return '未知';
}

function statusLabel(status: TaskListingItem['status']) {
  if (status === 'pending_grab') return '待抢单';
  if (status === 'paid') return '已付尾款';
  if (status === 'bidding') return '竞选中';
  return '未知';
}

function money(value?: number) {
  return (value ?? 0).toFixed(2);
}

function syncPublishedRange() {
  filters.publishedFrom = publishedRange.value[0] ?? '';
  filters.publishedTo = publishedRange.value[1] ?? '';
}

function previewUrl(row: TaskListingItem) {
  return row.photos[0] ?? '';
}

function openCandidates(row: TaskListingItem) {
  ElMessage.info(`竞选详情待接入，当前任务：${row.taskId}`);
}

async function load() {
  loading.value = true;
  try {
    rows.value = await fetchTaskListings({ ...filters });
  } finally {
    loading.value = false;
  }
}

function resetFilters() {
  filters.publishedFrom = '';
  filters.publishedTo = '';
  filters.taskType = '';
  filters.title = '';
  filters.userKeyword = '';
  publishedRange.value = [];
  void load();
}

function handleTabChange(name: string | number) {
  const value = String(name);
  if (value === 'grab' || value === 'bid') {
    filters.taskType = value;
  } else {
    filters.taskType = '';
  }
  void load();
}

function onSearch() {
  syncPublishedRange();
  void load();
}

function openBidList(row: TaskListingItem) {
  void router.push({ path: '/tasks/bids', query: { taskId: row.taskId } });
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="task-list-page">
    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="76px" class="filter-form">
        <el-row :gutter="16">
          <el-col :span="4">
            <el-form-item label="标题">
              <el-input v-model="filters.title" clearable placeholder="请输入标题" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="用户">
              <el-input v-model="filters.userKeyword" clearable placeholder="请输入用户昵称/手机号" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="发布时间">
              <el-date-picker
                v-model="publishedRange"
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
      <el-tabs :model-value="filters.taskType" @tab-change="handleTabChange">
        <el-tab-pane label="全部" name="" />
        <el-tab-pane label="竞选" name="bid" />
        <el-tab-pane label="抢单" name="grab" />
      </el-tabs>

      <el-table :data="tableRows" v-loading="loading" class="task-table">
        <el-table-column label="用户" min-width="150">
          <template #default="{ row }: { row: TaskListingItem }">
            <div class="person-cell">
              <el-avatar :size="38" :src="row.publisher.avatar">{{ initials(row.publisher.nickname) }}</el-avatar>
              <div>
                <strong>{{ row.publisher.nickname }}</strong>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="性别" width="80">
          <template #default="{ row }: { row: TaskListingItem }">
            {{ genderLabel(row.publisher.gender) }}
          </template>
        </el-table-column>

        <el-table-column label="类型" width="90">
          <template #default="{ row }: { row: TaskListingItem }">
            <el-tag
              :type="row.taskType === 'bid' ? 'info' : 'primary'"
              effect="plain"
            >
              {{ taskTypeLabel(row.taskType) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="标题" min-width="140" prop="title" />
        <el-table-column label="内容" min-width="240" prop="content" show-overflow-tooltip />
        <el-table-column label="预约时间" min-width="170" prop="appointmentAt" />
        <el-table-column label="预约电话" min-width="140" prop="contactPhone" />
        <el-table-column label="预约位置" min-width="220" prop="location" />

        <el-table-column label="照片" min-width="120">
          <template #default="{ row }: { row: TaskListingItem }">
            <el-image v-if="previewUrl(row)" :src="previewUrl(row)" class="photo-image" fit="cover">
              <template #error>
                <div class="photo-fallback">图片</div>
              </template>
            </el-image>
            <div v-else class="photo-fallback">图片</div>
          </template>
        </el-table-column>

        <el-table-column label="价格" min-width="100">
          <template #default="{ row }: { row: TaskListingItem }">
            {{ money(row.price) }}
          </template>
        </el-table-column>

        <el-table-column label="达人信息" min-width="180">
          <template #default="{ row }: { row: TaskListingItem }">
            <div v-if="row.assignedEscort" class="person-cell">
              <el-avatar :size="38" :src="row.assignedEscort.avatar">
                {{ initials(row.assignedEscort.nickname) }}
              </el-avatar>
              <div>
                <strong>{{ row.assignedEscort.nickname }}</strong>
                <div class="escort-meta">{{ genderLabel(row.assignedEscort.gender) }}</div>
              </div>
            </div>
            <span v-else class="empty-text">暂无</span>
          </template>
        </el-table-column>

        <el-table-column label="状态" min-width="110">
          <template #default="{ row }: { row: TaskListingItem }">
            <el-tag
              :type="
                row.status === 'paid'
                  ? 'success'
                  : row.status === 'bidding'
                    ? 'primary'
                    : 'danger'
              "
              effect="light"
            >
              {{ statusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="创建时间" min-width="170" prop="createdAt" />

        <el-table-column label="操作" fixed="right" width="120">
          <template #default="{ row }: { row: TaskListingItem }">
            <el-button
              v-if="row.taskType === 'bid'"
              link
              type="warning"
              @click="openBidList(row)"
            >
              查看竞选
            </el-button>
            <span v-else class="empty-text">-</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.task-list-page {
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

.escort-meta,
.empty-text {
  color: #8a96aa;
  font-size: 12px;
}
</style>
