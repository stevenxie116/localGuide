<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';

import {
  auditDynamicPost,
  createVirtualDynamicPost,
  deleteDynamicPost,
  fetchDynamicPostOverview,
  toggleDynamicPostRecommend,
} from '@/api/dynamic-posts';
import type {
  CreateVirtualDynamicPostPayload,
  DynamicPostAuditStatus,
  DynamicPostDataType,
  DynamicPostItem,
  DynamicPostOverview,
  DynamicPostQuery,
  DynamicPostType,
} from '@/types/admin';

const loading = ref(false);
const saving = ref(false);
const dialogVisible = ref(false);
const selectedPosts = ref<DynamicPostItem[]>([]);

const overview = ref<DynamicPostOverview>({
  statusTabs: [
    { status: '', label: '全部', count: 0 },
    { status: 'pending', label: '待审核', count: 0 },
    { status: 'approved', label: '已通过', count: 0 },
    { status: 'rejected', label: '已驳回', count: 0 },
  ],
  posts: [],
});

const filters = reactive<DynamicPostQuery>({
  auditStatus: '',
  dataType: '',
  dynamicType: '',
});

const virtualForm = reactive<CreateVirtualDynamicPostPayload>({
  address: '',
  authorName: '',
  content: '',
  coverUrl: '',
  dataType: 'live',
  dynamicType: 'video',
  latitude: 24.88554,
  longitude: 102.82147,
  mediaUrl: '',
  viewCount: 0,
});

const rows = computed(() => overview.value.posts);
const tabItems = computed(() => overview.value.statusTabs);

function initials(name: string) {
  return name.trim().slice(0, 1).toUpperCase() || '?';
}

function genderLabel(gender: DynamicPostItem['author']['gender']) {
  if (gender === 'male') return '男';
  if (gender === 'female') return '女';
  return '未知';
}

function dynamicTypeLabel(type: DynamicPostType) {
  if (type === 'video') return '视频';
  if (type === 'image_text') return '图文';
  return '未知类型';
}

function dataTypeLabel(type: DynamicPostDataType) {
  if (type === 'live') return '实况类';
  if (type === 'daily') return '日常类';
  return '未知类型';
}

function auditStatusLabel(status: DynamicPostAuditStatus) {
  if (status === 'approved') return '已通过';
  if (status === 'rejected') return '已驳回';
  if (status === 'pending') return '待审核';
  return '全部';
}

async function load() {
  loading.value = true;
  try {
    overview.value = await fetchDynamicPostOverview({ ...filters });
  } finally {
    loading.value = false;
  }
}

function resetFilters() {
  filters.auditStatus = '';
  filters.dataType = '';
  filters.dynamicType = '';
  void load();
}

function handleTabChange(name: string | number) {
  const value = String(name);
  if (value === 'pending' || value === 'approved' || value === 'rejected') {
    filters.auditStatus = value;
  } else {
    filters.auditStatus = '';
  }
  void load();
}

function handleSelectionChange(selection: DynamicPostItem[]) {
  selectedPosts.value = selection;
}

function openVirtualDialog() {
  Object.assign(virtualForm, {
    address: '',
    authorName: '',
    content: '',
    coverUrl: '',
    dataType: 'live',
    dynamicType: 'video',
    latitude: 24.88554,
    longitude: 102.82147,
    mediaUrl: '',
    viewCount: 0,
  });
  dialogVisible.value = true;
}

async function submitVirtualPost() {
  saving.value = true;
  try {
    await createVirtualDynamicPost({ ...virtualForm });
    ElMessage.success('虚拟动态已添加');
    dialogVisible.value = false;
    await load();
  } finally {
    saving.value = false;
  }
}

async function approvePost(row: DynamicPostItem) {
  await auditDynamicPost(row.postId, { auditStatus: 'approved' });
  ElMessage.success('动态已审核通过');
  await load();
}

async function rejectPost(row: DynamicPostItem) {
  await auditDynamicPost(row.postId, { auditStatus: 'rejected', rejectReason: '内容不符合规范' });
  ElMessage.success('动态已驳回');
  await load();
}

async function removePost(row: DynamicPostItem) {
  await ElMessageBox.confirm(`确认删除动态 ${row.postId}？`, '删除动态', {
    type: 'warning',
  });
  await deleteDynamicPost(row.postId);
  ElMessage.success('动态已删除');
  await load();
}

async function removeSelectedPosts() {
  if (!selectedPosts.value.length) {
    ElMessage.warning('请先选择动态');
    return;
  }
  await ElMessageBox.confirm(`确认删除 ${selectedPosts.value.length} 条动态？`, '批量删除', {
    type: 'warning',
  });
  await Promise.all(selectedPosts.value.map((item) => deleteDynamicPost(item.postId)));
  ElMessage.success('已删除选中动态');
  await load();
}

async function toggleRecommend(row: DynamicPostItem, value: boolean) {
  await toggleDynamicPostRecommend(row.postId, { recommended: value });
  row.recommended = value;
  ElMessage.success(value ? '已设为推荐' : '已取消推荐');
}

function openComments(row: DynamicPostItem) {
  ElMessage.info(`评论管理待接入，当前动态：${row.postId}`);
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="dynamic-post-page">
    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="76px" class="filter-form">
        <el-row :gutter="16">
          <el-col :span="4">
            <el-form-item label="动态类型">
              <el-select v-model="filters.dynamicType" clearable placeholder="请选择动态类型">
                <el-option label="视频" value="video" />
                <el-option label="图文" value="image_text" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="数据类型">
              <el-select v-model="filters.dataType" clearable placeholder="请选择数据类型">
                <el-option label="实况类" value="live" />
                <el-option label="日常类" value="daily" />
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
        <el-button type="primary" @click="openVirtualDialog">+ 添加虚拟动态</el-button>
        <el-button @click="removeSelectedPosts">删除</el-button>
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
        class="dynamic-table"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="48" />
        <el-table-column label="#" width="72" prop="postId" />

        <el-table-column label="达人" min-width="160">
          <template #default="{ row }: { row: DynamicPostItem }">
            <div class="person-cell">
              <el-avatar :size="38" :src="row.author.avatar">{{ initials(row.author.nickname) }}</el-avatar>
              <div>
                <strong>{{ row.author.nickname }}</strong>
                <div class="gender-line">
                  <span>{{ genderLabel(row.author.gender) }}</span>
                  <span v-if="row.author.age">{{ row.author.age }}岁</span>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="内容" min-width="320">
          <template #default="{ row }: { row: DynamicPostItem }">
            <div class="content-cell">
              <div class="content-text">{{ row.content }}</div>
              <el-image
                v-if="row.coverUrl || row.mediaUrl"
                :src="row.coverUrl || row.mediaUrl"
                class="content-media"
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

        <el-table-column label="纬度" min-width="130" prop="latitude" />
        <el-table-column label="经度" min-width="130" prop="longitude" />
        <el-table-column label="地址" min-width="220" prop="address" />
        <el-table-column label="浏览数" min-width="90" prop="viewCount" />
        <el-table-column label="点赞数" min-width="120">
          <template #default="{ row }: { row: DynamicPostItem }">
            <el-input-number :model-value="row.likeCount" :min="0" controls-position="right" disabled />
          </template>
        </el-table-column>
        <el-table-column label="是否推荐" min-width="110">
          <template #default="{ row }: { row: DynamicPostItem }">
            <el-switch
              :model-value="row.recommended"
              @change="(value: string | number | boolean) => toggleRecommend(row, Boolean(value))"
            />
          </template>
        </el-table-column>
        <el-table-column label="动态数据类型" min-width="130">
          <template #default="{ row }: { row: DynamicPostItem }">
            <el-tag type="warning" effect="light">{{ dataTypeLabel(row.dataType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="审核状态" min-width="120">
          <template #default="{ row }: { row: DynamicPostItem }">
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
        <el-table-column label="动态类型" min-width="110">
          <template #default="{ row }: { row: DynamicPostItem }">
            <el-tag type="danger" effect="plain">{{ dynamicTypeLabel(row.dynamicType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="150">
          <template #default="{ row }: { row: DynamicPostItem }">
            <el-button
              v-if="row.auditStatus === 'pending'"
              link
              type="warning"
              @click="approvePost(row)"
            >
              审核
            </el-button>
            <el-button
              v-if="row.auditStatus === 'pending'"
              link
              type="danger"
              @click="rejectPost(row)"
            >
              驳回
            </el-button>
            <el-button link type="primary" @click="openComments(row)">评论</el-button>
            <el-button link type="danger" @click="removePost(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" title="添加虚拟动态" width="560px">
      <el-form :model="virtualForm" label-width="96px">
        <el-form-item label="达人昵称">
          <el-input v-model="virtualForm.authorName" placeholder="请输入达人昵称" />
        </el-form-item>
        <el-form-item label="动态内容">
          <el-input v-model="virtualForm.content" type="textarea" :rows="4" />
        </el-form-item>
        <el-form-item label="动态类型">
          <el-select v-model="virtualForm.dynamicType">
            <el-option label="视频" value="video" />
            <el-option label="图文" value="image_text" />
          </el-select>
        </el-form-item>
        <el-form-item label="数据类型">
          <el-select v-model="virtualForm.dataType">
            <el-option label="实况类" value="live" />
            <el-option label="日常类" value="daily" />
          </el-select>
        </el-form-item>
        <el-form-item label="媒体地址">
          <el-input v-model="virtualForm.mediaUrl" placeholder="请输入媒体地址" />
        </el-form-item>
        <el-form-item label="封面地址">
          <el-input v-model="virtualForm.coverUrl" placeholder="请输入封面地址" />
        </el-form-item>
        <el-form-item label="地址">
          <el-input v-model="virtualForm.address" placeholder="请输入地址" />
        </el-form-item>
        <el-form-item label="经纬度">
          <div class="coordinate-grid">
            <el-input-number v-model="virtualForm.longitude" :step="0.000001" />
            <el-input-number v-model="virtualForm.latitude" :step="0.000001" />
          </div>
        </el-form-item>
        <el-form-item label="浏览数">
          <el-input-number v-model="virtualForm.viewCount" :min="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitVirtualPost">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.dynamic-post-page {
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

.dynamic-table {
  font-size: 13px;
}

.person-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.gender-line {
  display: flex;
  gap: 6px;
  margin-top: 3px;
  color: #7d889a;
  font-size: 12px;
}

.content-cell {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.content-text {
  color: #26364d;
  line-height: 1.7;
}

.content-media,
.media-fallback {
  width: 106px;
  height: 140px;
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

.coordinate-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  width: 100%;
}
</style>
