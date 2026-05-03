<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';

import {
  createActivity,
  deleteActivity,
  fetchActivities,
  updateActivity,
} from '@/api/activities';
import { fetchActivityCategories } from '@/api/activity-categories';
import { getBackendErrorMessage } from '@/api/http';
import type {
  ActivityAuditStatus,
  ActivityCategoryItem,
  ActivityItem,
  ActivityParticipationType,
  ActivityQuery,
  ActivityStatus,
  CreateActivityPayload,
} from '@/types/admin';

const loading = ref(false);
const submitting = ref(false);
const dialogVisible = ref(false);
const editingActivityId = ref('');
const rows = ref<ActivityItem[]>([]);
const categories = ref<ActivityCategoryItem[]>([]);

const filters = reactive<ActivityQuery>({
  title: '',
  categoryId: '',
  auditStatus: '',
});

const form = reactive<CreateActivityPayload>({
  title: '',
  categoryId: '',
  categoryName: '',
  photoUrl: '',
  status: 'not_started',
  location: '',
  participationType: 'unlimited',
  maleLimit: 0,
  femaleLimit: 0,
  totalLimit: 0,
  registeredTotal: 0,
  registeredFemale: 0,
  registeredMale: 0,
  auditStatus: 'pending',
  displayStatus: true,
  activityDate: '',
  startTime: '',
  endTime: '',
  refundPolicy: '活动开始前6小时',
  userName: '',
  userAvatar: '',
});

const auditTabs: Array<{ label: string; value: ActivityAuditStatus }> = [
  { label: '全部', value: '' },
  { label: '待审核', value: 'pending' },
  { label: '已通过', value: 'approved' },
  { label: '已驳回', value: 'rejected' },
];

const statusMap: Record<ActivityStatus, { label: string; type: 'success' | 'warning' | 'info' | 'danger' }> = {
  not_started: { label: '未开始', type: 'warning' },
  in_progress: { label: '进行中', type: 'success' },
  ended: { label: '已结束', type: 'danger' },
  cancelled: { label: '已取消', type: 'info' },
};

const auditStatusMap: Record<Exclude<ActivityAuditStatus, ''>, { label: string; type: 'success' | 'warning' | 'danger' }> = {
  pending: { label: '待审核', type: 'warning' },
  approved: { label: '已通过', type: 'success' },
  rejected: { label: '已驳回', type: 'danger' },
};

const participationMap: Record<ActivityParticipationType, string> = {
  unlimited: '不限',
  limited: '限制人数',
  none: '无',
};

const total = computed(() => rows.value.length);
const dialogTitle = computed(() => (editingActivityId.value ? '编辑活动' : '新增活动'));

async function load() {
  loading.value = true;
  try {
    const result = await fetchActivities({ ...filters });
    rows.value = result.activities;
  } catch (error) {
    ElMessage.error(getBackendErrorMessage(error, '加载活动列表失败'));
  } finally {
    loading.value = false;
  }
}

async function loadCategories() {
  try {
    const result = await fetchActivityCategories({ visible: 'true' });
    categories.value = result.categories;
  } catch {
    categories.value = [];
  }
}

function resetFilters() {
  filters.title = '';
  filters.categoryId = '';
  filters.auditStatus = '';
  void load();
}

function handleTabChange(name: string | number) {
  filters.auditStatus = String(name) as ActivityAuditStatus;
  void load();
}

function applyCategoryName() {
  const selected = categories.value.find((item) => item.categoryId === form.categoryId);
  form.categoryName = selected?.categoryName ?? '';
}

function resetForm() {
  Object.assign(form, {
    title: '',
    categoryId: '',
    categoryName: '',
    photoUrl: '',
    status: 'not_started',
    location: '',
    participationType: 'unlimited',
    maleLimit: 0,
    femaleLimit: 0,
    totalLimit: 0,
    registeredTotal: 0,
    registeredFemale: 0,
    registeredMale: 0,
    auditStatus: 'pending',
    displayStatus: true,
    activityDate: '',
    startTime: '',
    endTime: '',
    refundPolicy: '活动开始前6小时',
    userName: '',
    userAvatar: '',
  });
}

function openCreateDialog() {
  editingActivityId.value = '';
  resetForm();
  dialogVisible.value = true;
}

function openEditDialog(row: ActivityItem) {
  editingActivityId.value = row.activityId;
  Object.assign(form, {
    title: row.title,
    categoryId: row.categoryId,
    categoryName: row.categoryName,
    photoUrl: row.photoUrl,
    status: row.status,
    location: row.location,
    participationType: row.participationType,
    maleLimit: row.maleLimit,
    femaleLimit: row.femaleLimit,
    totalLimit: row.totalLimit,
    registeredTotal: row.registeredTotal,
    registeredFemale: row.registeredFemale,
    registeredMale: row.registeredMale,
    auditStatus: row.auditStatus,
    displayStatus: row.displayStatus,
    activityDate: row.activityDate,
    startTime: row.startTime,
    endTime: row.endTime,
    refundPolicy: row.refundPolicy,
    userName: row.userName,
    userAvatar: row.userAvatar,
  });
  dialogVisible.value = true;
}

async function submitActivity() {
  if (!form.title.trim()) {
    ElMessage.warning('请输入活动标题');
    return;
  }
  if (!form.categoryId) {
    ElMessage.warning('请选择活动分类');
    return;
  }
  applyCategoryName();
  submitting.value = true;
  try {
    if (editingActivityId.value) {
      await updateActivity(editingActivityId.value, { ...form });
      ElMessage.success('活动已更新');
    } else {
      await createActivity({ ...form });
      ElMessage.success('活动已新增');
    }
    dialogVisible.value = false;
    await load();
  } catch (error) {
    ElMessage.error(getBackendErrorMessage(error, editingActivityId.value ? '更新失败' : '创建失败'));
  } finally {
    submitting.value = false;
  }
}

async function removeActivity(row: ActivityItem) {
  try {
    await ElMessageBox.confirm(`确认删除活动 ${row.title}？`, '删除活动', {
      type: 'warning',
    });
    await deleteActivity(row.activityId);
    ElMessage.success('活动已删除');
    await load();
  } catch (error) {
    if (error === 'cancel') return;
    ElMessage.error(getBackendErrorMessage(error, '删除失败'));
  }
}

async function updateDisplayStatus(row: ActivityItem, displayStatus: boolean | string | number) {
  const nextStatus = Boolean(displayStatus);
  rows.value = rows.value.map((item) =>
    item.activityId === row.activityId ? { ...item, displayStatus: nextStatus } : item,
  );
  try {
    await updateActivity(row.activityId, { displayStatus: nextStatus });
  } catch (error) {
    ElMessage.error(getBackendErrorMessage(error, '更新显示状态失败'));
    await load();
  }
}

function shortText(value: string, fallback = '-') {
  return value || fallback;
}

onMounted(() => {
  void loadCategories();
  void load();
});
</script>

<template>
  <div class="activity-list-page">
    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="76px" class="filter-form">
        <el-row :gutter="18">
          <el-col :span="5">
            <el-form-item label="活动标题">
              <el-input v-model="filters.title" clearable placeholder="请输入活动标题" />
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="活动分类">
              <el-select v-model="filters.categoryId" clearable placeholder="请选择活动分类">
                <el-option
                  v-for="item in categories"
                  :key="item.categoryId"
                  :label="item.categoryName"
                  :value="item.categoryId"
                />
              </el-select>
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
        <el-button type="primary" @click="openCreateDialog">+ 新增</el-button>
      </div>

      <el-tabs :model-value="filters.auditStatus" @tab-change="handleTabChange">
        <el-tab-pane
          v-for="item in auditTabs"
          :key="item.value"
          :name="item.value"
          :label="item.label"
        />
      </el-tabs>

      <el-table :data="rows" v-loading="loading" class="activity-table">
        <el-table-column type="selection" width="46" />
        <el-table-column prop="numericId" label="ID" width="70" />
        <el-table-column label="用户" width="120">
          <template #default="{ row }: { row: ActivityItem }">
            <div class="user-cell">
              <el-avatar :size="28" :src="row.userAvatar">{{ row.userName.slice(0, 1) }}</el-avatar>
              <span>{{ shortText(row.userName) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="活动标题" min-width="140" />
        <el-table-column label="活动分类" min-width="120">
          <template #default="{ row }: { row: ActivityItem }">
            <el-tag type="info" effect="light">{{ row.categoryName }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="活动照片" width="110">
          <template #default="{ row }: { row: ActivityItem }">
            <el-image :src="row.photoUrl" fit="cover" class="activity-thumb">
              <template #error>
                <div class="image-fallback">活动</div>
              </template>
            </el-image>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }: { row: ActivityItem }">
            <el-tag :type="statusMap[row.status].type" effect="light">
              {{ statusMap[row.status].label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="location" label="位置信息" min-width="150" show-overflow-tooltip />
        <el-table-column label="参与形式" width="110">
          <template #default="{ row }: { row: ActivityItem }">
            {{ participationMap[row.participationType] }}
          </template>
        </el-table-column>
        <el-table-column prop="maleLimit" label="男方人数" width="96" />
        <el-table-column prop="femaleLimit" label="女方人数" width="96" />
        <el-table-column prop="totalLimit" label="总人数" width="90" />
        <el-table-column prop="registeredTotal" label="已报名总人数" width="118" />
        <el-table-column prop="registeredFemale" label="报名人数(女)" width="120" />
        <el-table-column prop="registeredMale" label="报名人数(男)" width="120" />
        <el-table-column label="审核状态" width="110">
          <template #default="{ row }: { row: ActivityItem }">
            <el-tag :type="auditStatusMap[row.auditStatus].type" effect="light">
              {{ auditStatusMap[row.auditStatus].label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="显示状态" width="110">
          <template #default="{ row }: { row: ActivityItem }">
            <el-switch
              :model-value="row.displayStatus"
              inline-prompt
              active-text="显"
              inactive-text="隐"
              @change="(value: boolean | string | number) => updateDisplayStatus(row, value)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="activityDate" label="活动日期" width="120" />
        <el-table-column prop="startTime" label="活动开始时间" min-width="150" show-overflow-tooltip />
        <el-table-column prop="endTime" label="活动结束时间" min-width="150" show-overflow-tooltip />
        <el-table-column prop="refundPolicy" label="退款策略" min-width="140" show-overflow-tooltip />
        <el-table-column label="操作" fixed="right" width="130">
          <template #default="{ row }: { row: ActivityItem }">
            <el-button link type="primary" @click="openEditDialog(row)">编辑</el-button>
            <el-button link type="danger" @click="removeActivity(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pager">
        <span>共 {{ total }} 条</span>
        <el-select model-value="15" class="page-size">
          <el-option label="15条/页" value="15" />
        </el-select>
        <el-pagination :total="total" :page-size="15" layout="prev, pager, next" />
        <span>前往</span>
        <el-input model-value="1" class="page-input" />
        <span>页</span>
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="760px">
      <el-form :model="form" label-width="112px" class="activity-form">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="活动标题">
              <el-input v-model="form.title" placeholder="请输入活动标题" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="活动分类">
              <el-select v-model="form.categoryId" placeholder="请选择活动分类" @change="applyCategoryName">
                <el-option
                  v-for="item in categories"
                  :key="item.categoryId"
                  :label="item.categoryName"
                  :value="item.categoryId"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="活动照片">
              <el-input v-model="form.photoUrl" placeholder="请输入图片地址" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="form.status">
                <el-option label="未开始" value="not_started" />
                <el-option label="进行中" value="in_progress" />
                <el-option label="已结束" value="ended" />
                <el-option label="已取消" value="cancelled" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="位置信息">
              <el-input v-model="form.location" placeholder="请输入位置信息" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="参与形式">
              <el-select v-model="form.participationType">
                <el-option label="不限" value="unlimited" />
                <el-option label="限制人数" value="limited" />
                <el-option label="无" value="none" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="审核状态">
              <el-select v-model="form.auditStatus">
                <el-option label="待审核" value="pending" />
                <el-option label="已通过" value="approved" />
                <el-option label="已驳回" value="rejected" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="男方人数">
              <el-input-number v-model="form.maleLimit" :min="0" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="女方人数">
              <el-input-number v-model="form.femaleLimit" :min="0" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="总人数">
              <el-input-number v-model="form.totalLimit" :min="0" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="已报名总人数">
              <el-input-number v-model="form.registeredTotal" :min="0" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="报名人数(女)">
              <el-input-number v-model="form.registeredFemale" :min="0" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="报名人数(男)">
              <el-input-number v-model="form.registeredMale" :min="0" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="活动日期">
              <el-date-picker
                v-model="form.activityDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择日期"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="开始时间">
              <el-input v-model="form.startTime" placeholder="YYYY-MM-DD HH:mm:ss" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="结束时间">
              <el-input v-model="form.endTime" placeholder="YYYY-MM-DD HH:mm:ss" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="退款策略">
              <el-input v-model="form.refundPolicy" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="发布用户">
              <el-input v-model="form.userName" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="显示">
              <el-switch v-model="form.displayStatus" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitActivity">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.activity-list-page {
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
  padding: 18px;
}

.toolbar {
  display: flex;
  gap: 10px;
  margin-bottom: 12px;
}

.activity-table {
  font-size: 13px;
}

.user-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.activity-thumb,
.image-fallback {
  width: 52px;
  height: 52px;
  border-radius: 4px;
}

.image-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #eef7ff;
  color: #2f9bff;
  font-size: 12px;
}

.pager {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 16px;
  color: #5c677a;
}

.page-size {
  width: 116px;
}

.page-input {
  width: 54px;
}

.activity-form :deep(.el-select),
.activity-form :deep(.el-date-editor),
.activity-form :deep(.el-input-number) {
  width: 100%;
}
</style>
