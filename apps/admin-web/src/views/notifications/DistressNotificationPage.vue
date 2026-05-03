<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';

import {
  fetchDistressNotifications,
  markDistressNotificationRead,
} from '@/api/distress-notifications';
import type {
  DistressNotificationItem,
  DistressNotificationOverview,
  DistressNotificationQuery,
  DistressNotificationReadStatus,
} from '@/types/admin';

const loading = ref(false);
const overview = ref<DistressNotificationOverview>({
  records: [],
  statusTabs: [
    { status: 'unread', label: '未读', count: 0 },
    { status: 'read', label: '已读', count: 0 },
  ],
});

const filters = reactive<DistressNotificationQuery>({
  readStatus: 'unread',
});

const rows = computed(() => overview.value.records);
const tabs = computed(() => overview.value.statusTabs);

function initials(name: string) {
  return name.trim().slice(0, 1).toUpperCase() || '?';
}

function statusLabel(status: DistressNotificationReadStatus) {
  return status === 'read' ? '已读' : '未读';
}

function genderLabel(gender: DistressNotificationItem['escort']['gender']) {
  if (gender === 'male') return '男';
  if (gender === 'female') return '女';
  return '未知';
}

function coordinateLabel(row: DistressNotificationItem) {
  return `${row.longitude} / ${row.latitude}`;
}

async function load() {
  loading.value = true;
  try {
    overview.value = await fetchDistressNotifications({ ...filters });
  } finally {
    loading.value = false;
  }
}

function handleTabChange(name: string | number) {
  const value = String(name);
  filters.readStatus = value === 'read' ? 'read' : 'unread';
  void load();
}

async function readNotification(row: DistressNotificationItem) {
  if (row.readStatus === 'read') return;
  await markDistressNotificationRead(row.notificationId);
  await load();
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="distress-notification-page">
    <el-card shadow="never" class="table-card">
      <el-tabs :model-value="filters.readStatus" @tab-change="handleTabChange">
        <el-tab-pane
          v-for="item in tabs"
          :key="item.status"
          :name="item.status"
          :label="item.label"
        />
      </el-tabs>

      <el-table :data="rows" v-loading="loading" class="notification-table">
        <el-table-column type="selection" width="46" />
        <el-table-column type="index" label="#" width="68" />
        <el-table-column label="达人信息" min-width="200">
          <template #default="{ row }: { row: DistressNotificationItem }">
            <div class="person-cell">
              <el-avatar :size="38" :src="row.escort.avatar">{{ initials(row.escort.nickname) }}</el-avatar>
              <div>
                <strong>{{ row.escort.nickname }}</strong>
                <div class="meta-line">{{ genderLabel(row.escort.gender) }} {{ row.escort.age }}岁</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="达人姓名" min-width="120" prop="escort.realName" />
        <el-table-column label="达人电话" min-width="130" prop="escort.phone" />
        <el-table-column label="位置" min-width="240" prop="locationText" />
        <el-table-column label="经纬度" min-width="180">
          <template #default="{ row }: { row: DistressNotificationItem }">
            {{ coordinateLabel(row) }}
          </template>
        </el-table-column>
        <el-table-column label="求救信息" min-width="220" prop="distressMessage" />
        <el-table-column label="是否阅读" min-width="100">
          <template #default="{ row }: { row: DistressNotificationItem }">
            <el-tag :type="row.readStatus === 'read' ? 'success' : 'danger'" effect="light">
              {{ statusLabel(row.readStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="推送时间" min-width="170" prop="pushedAt" />
        <el-table-column label="操作" fixed="right" width="90">
          <template #default="{ row }: { row: DistressNotificationItem }">
            <el-button
              link
              :type="row.readStatus === 'read' ? 'info' : 'primary'"
              @click="readNotification(row)"
            >
              {{ row.readStatus === 'read' ? '已读' : '阅读' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.distress-notification-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.table-card :deep(.el-card__body) {
  padding: 18px;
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
