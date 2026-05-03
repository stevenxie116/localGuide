<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';

import {
  createServiceReviewTag,
  deleteServiceReviewTag,
  fetchServiceReviewTags,
  updateServiceReviewTag,
} from '@/api/service-review-tags';
import type {
  CreateServiceReviewTagPayload,
  ServiceReviewTagItem,
  ServiceReviewTagQuery,
} from '@/types/admin';

const loading = ref(false);
const submitting = ref(false);
const dialogVisible = ref(false);
const editingTagId = ref('');
const selectedTags = ref<ServiceReviewTagItem[]>([]);
const rows = ref<ServiceReviewTagItem[]>([]);

const filters = reactive<ServiceReviewTagQuery>({
  tagName: '',
});

const form = reactive<CreateServiceReviewTagPayload>({
  enabled: true,
  reviewType: 'user_to_escort',
  sort: 5,
  tagName: '',
});

const total = computed(() => rows.value.length);
const dialogTitle = computed(() => (editingTagId.value ? '编辑评价标签' : '新增评价标签'));

async function load() {
  loading.value = true;
  try {
    const result = await fetchServiceReviewTags({ ...filters });
    rows.value = result.tags;
  } finally {
    loading.value = false;
  }
}

function resetFilters() {
  filters.tagName = '';
  void load();
}

function handleSelectionChange(selection: ServiceReviewTagItem[]) {
  selectedTags.value = selection;
}

function reviewTypeLabel(type: ServiceReviewTagItem['reviewType']) {
  return type === 'user_to_escort' ? '达人评价' : '用户评价';
}

function statusLabel(enabled: boolean) {
  return enabled ? '开启' : '关闭';
}

function displayTime(value: string) {
  return value || '无';
}

function openCreateDialog() {
  editingTagId.value = '';
  Object.assign(form, {
    enabled: true,
    reviewType: 'user_to_escort',
    sort: 5,
    tagName: '',
  });
  dialogVisible.value = true;
}

function openEditDialog(row: ServiceReviewTagItem) {
  editingTagId.value = row.tagId;
  Object.assign(form, {
    enabled: row.enabled,
    reviewType: row.reviewType,
    sort: row.sort,
    tagName: row.tagName,
  });
  dialogVisible.value = true;
}

async function submitTag() {
  submitting.value = true;
  try {
    if (editingTagId.value) {
      await updateServiceReviewTag(editingTagId.value, { ...form });
      ElMessage.success('标签已更新');
    } else {
      await createServiceReviewTag({ ...form });
      ElMessage.success('标签已新增');
    }
    dialogVisible.value = false;
    await load();
  } finally {
    submitting.value = false;
  }
}

async function removeTag(row: ServiceReviewTagItem) {
  await ElMessageBox.confirm(`确认删除标签 ${row.tagName}？`, '删除评价标签', { type: 'warning' });
  await deleteServiceReviewTag(row.tagId);
  ElMessage.success('标签已删除');
  await load();
}

async function removeSelectedTags() {
  if (!selectedTags.value.length) {
    ElMessage.warning('请先选择标签');
    return;
  }
  await ElMessageBox.confirm(`确认删除 ${selectedTags.value.length} 个标签？`, '批量删除', {
    type: 'warning',
  });
  await Promise.all(selectedTags.value.map((item) => deleteServiceReviewTag(item.tagId)));
  ElMessage.success('已删除选中标签');
  await load();
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="service-review-tag-page">
    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="50px" class="filter-form">
        <el-row :gutter="18">
          <el-col :span="5">
            <el-form-item label="标签名">
              <el-input v-model="filters.tagName" clearable placeholder="请输入标签名" />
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
        <el-button type="primary" @click="openCreateDialog">+ 新增</el-button>
        <el-button @click="removeSelectedTags">删除</el-button>
      </div>

      <el-table
        :data="rows"
        v-loading="loading"
        class="tag-table"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="46" />
        <el-table-column prop="tagId" label="Id" min-width="110" />
        <el-table-column prop="tagName" label="标签名" min-width="180" />
        <el-table-column prop="sort" label="排序" min-width="120" />
        <el-table-column label="是否开启" min-width="130">
          <template #default="{ row }: { row: ServiceReviewTagItem }">
            <el-tag :type="row.enabled ? 'success' : 'info'" effect="light">
              {{ statusLabel(row.enabled) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="评价类型" min-width="150">
          <template #default="{ row }: { row: ServiceReviewTagItem }">
            {{ reviewTypeLabel(row.reviewType) }}
          </template>
        </el-table-column>
        <el-table-column label="创建时间" min-width="180">
          <template #default="{ row }: { row: ServiceReviewTagItem }">
            {{ displayTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="修改时间" min-width="180">
          <template #default="{ row }: { row: ServiceReviewTagItem }">
            {{ displayTime(row.updatedAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="120">
          <template #default="{ row }: { row: ServiceReviewTagItem }">
            <el-button link type="primary" @click="openEditDialog(row)">编辑</el-button>
            <el-button link type="danger" @click="removeTag(row)">删除</el-button>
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

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="460px">
      <el-form :model="form" label-width="86px">
        <el-form-item label="标签名">
          <el-input v-model="form.tagName" placeholder="请输入标签名" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort" :min="0" />
        </el-form-item>
        <el-form-item label="是否开启">
          <el-switch v-model="form.enabled" />
        </el-form-item>
        <el-form-item label="评价类型">
          <el-select v-model="form.reviewType">
            <el-option label="达人评价" value="user_to_escort" />
            <el-option label="用户评价" value="escort_to_user" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitTag">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.service-review-tag-page {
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
  margin-bottom: 16px;
}

.tag-table {
  font-size: 13px;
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
</style>
