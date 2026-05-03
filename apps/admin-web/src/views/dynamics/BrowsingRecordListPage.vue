<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';

import { deleteBrowsingRecord, fetchBrowsingRecords } from '@/api/browsing-records';
import type { BrowsingRecordItem, BrowsingRecordQuery } from '@/types/admin';

const loading = ref(false);
const rows = ref<BrowsingRecordItem[]>([]);
const selectedRows = ref<BrowsingRecordItem[]>([]);

const filters = reactive<BrowsingRecordQuery>({
  userKeyword: '',
});

const tableRows = computed(() => rows.value);

function initials(name: string) {
  return name.trim().slice(0, 1).toUpperCase() || '?';
}

function previewUrl(row: BrowsingRecordItem) {
  return row.post.coverUrl || row.post.mediaUrl;
}

function contentLabel(content?: string) {
  return content?.trim() ? content : '无内容';
}

function timeLabel(value?: string) {
  return value?.trim() ? value : '无';
}

async function load() {
  loading.value = true;
  try {
    rows.value = await fetchBrowsingRecords({ ...filters });
  } finally {
    loading.value = false;
  }
}

function resetFilters() {
  filters.userKeyword = '';
  void load();
}

function handleSelectionChange(selection: BrowsingRecordItem[]) {
  selectedRows.value = selection;
}

async function removeRecord(row: BrowsingRecordItem) {
  await ElMessageBox.confirm(`确认删除浏览记录 ${row.browseRecordId}？`, '删除浏览记录', {
    type: 'warning',
  });
  await deleteBrowsingRecord(row.browseRecordId);
  ElMessage.success('浏览记录已删除');
  await load();
}

async function removeSelectedRecords() {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先选择浏览记录');
    return;
  }
  await ElMessageBox.confirm(`确认删除 ${selectedRows.value.length} 条浏览记录？`, '批量删除', {
    type: 'warning',
  });
  await Promise.all(selectedRows.value.map((item) => deleteBrowsingRecord(item.browseRecordId)));
  ElMessage.success('已删除选中浏览记录');
  await load();
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="browsing-record-page">
    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="56px" class="filter-form">
        <el-row :gutter="16">
          <el-col :span="5">
            <el-form-item label="用户">
              <el-input
                v-model="filters.userKeyword"
                clearable
                placeholder="请输入用户昵称/手机号"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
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
        <el-button @click="removeSelectedRecords">删除</el-button>
      </div>

      <el-table
        :data="tableRows"
        v-loading="loading"
        class="browsing-table"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="46" />
        <el-table-column label="#" width="88" prop="browseRecordId" />

        <el-table-column label="用户" min-width="180">
          <template #default="{ row }: { row: BrowsingRecordItem }">
            <div class="person-cell">
              <el-avatar :size="38" :src="row.user.avatar">{{ initials(row.user.nickname) }}</el-avatar>
              <div class="person-copy">
                <strong>{{ row.user.nickname }}</strong>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="动态" min-width="320">
          <template #default="{ row }: { row: BrowsingRecordItem }">
            <div class="post-cell">
              <div class="post-text">{{ contentLabel(row.post.content) }}</div>
              <el-image
                v-if="previewUrl(row)"
                :src="previewUrl(row)"
                class="post-media"
                fit="cover"
              >
                <template #error>
                  <div class="media-fallback">媒体</div>
                </template>
              </el-image>
              <div v-else class="media-fallback">媒体</div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="浏览时间（最新）" min-width="180">
          <template #default="{ row }: { row: BrowsingRecordItem }">
            {{ timeLabel(row.latestViewedAt) }}
          </template>
        </el-table-column>

        <el-table-column label="首次查看" min-width="180">
          <template #default="{ row }: { row: BrowsingRecordItem }">
            {{ timeLabel(row.firstViewedAt) }}
          </template>
        </el-table-column>

        <el-table-column label="操作" fixed="right" width="90">
          <template #default="{ row }: { row: BrowsingRecordItem }">
            <el-button link type="danger" @click="removeRecord(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.browsing-record-page {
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

.person-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.post-cell {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.post-text {
  color: #26364d;
  line-height: 1.6;
}

.post-media,
.media-fallback {
  width: 118px;
  height: 86px;
  border-radius: 6px;
}

.media-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #eaf5ff, #d7ebff);
  color: #2f7edb;
  font-weight: 700;
}
</style>
