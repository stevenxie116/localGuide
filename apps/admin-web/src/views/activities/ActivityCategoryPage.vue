<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';

import {
  createActivityCategory,
  deleteActivityCategory,
  fetchActivityCategories,
  updateActivityCategory,
} from '@/api/activity-categories';
import { getBackendErrorMessage } from '@/api/http';
import type {
  ActivityCategoryItem,
  ActivityCategoryQuery,
  CreateActivityCategoryPayload,
} from '@/types/admin';

const loading = ref(false);
const submitting = ref(false);
const dialogVisible = ref(false);
const editingCategoryId = ref('');
const selectedRows = ref<ActivityCategoryItem[]>([]);
const rows = ref<ActivityCategoryItem[]>([]);

const filters = reactive<ActivityCategoryQuery>({
  categoryName: '',
  subtitle: '',
  visible: '',
});

const form = reactive<CreateActivityCategoryPayload>({
  categoryName: '',
  subtitle: '',
  sort: 0,
  visible: true,
});

const total = computed(() => rows.value.length);
const dialogTitle = computed(() => (editingCategoryId.value ? '编辑活动分类' : '新增活动分类'));

function statusLabel(visible: boolean) {
  return visible ? '显示' : '隐藏';
}

async function load() {
  loading.value = true;
  try {
    const result = await fetchActivityCategories({ ...filters });
    rows.value = result.categories;
  } catch (error) {
    ElMessage.error(getBackendErrorMessage(error, '加载活动分类失败'));
  } finally {
    loading.value = false;
  }
}

function resetFilters() {
  filters.categoryName = '';
  filters.subtitle = '';
  filters.visible = '';
  void load();
}

function handleSelectionChange(selection: ActivityCategoryItem[]) {
  selectedRows.value = selection;
}

function openCreateDialog() {
  editingCategoryId.value = '';
  Object.assign(form, {
    categoryName: '',
    subtitle: '',
    sort: 0,
    visible: true,
  });
  dialogVisible.value = true;
}

function openEditDialog(row: ActivityCategoryItem) {
  editingCategoryId.value = row.categoryId;
  Object.assign(form, {
    categoryName: row.categoryName,
    subtitle: row.subtitle,
    sort: row.sort,
    visible: row.visible,
  });
  dialogVisible.value = true;
}

async function submitCategory() {
  if (!form.categoryName.trim()) {
    ElMessage.warning('请输入分类名称');
    return;
  }
  submitting.value = true;
  try {
    if (editingCategoryId.value) {
      await updateActivityCategory(editingCategoryId.value, { ...form });
      ElMessage.success('活动分类已更新');
    } else {
      await createActivityCategory({ ...form });
      ElMessage.success('活动分类已新增');
    }
    dialogVisible.value = false;
    await load();
  } catch (error) {
    ElMessage.error(getBackendErrorMessage(error, editingCategoryId.value ? '更新失败' : '创建失败'));
  } finally {
    submitting.value = false;
  }
}

async function removeCategory(row: ActivityCategoryItem) {
  try {
    await ElMessageBox.confirm(`确认删除活动分类 ${row.categoryName}？`, '删除活动分类', {
      type: 'warning',
    });
    await deleteActivityCategory(row.categoryId);
    ElMessage.success('活动分类已删除');
    await load();
  } catch (error) {
    if (error === 'cancel') return;
    ElMessage.error(getBackendErrorMessage(error, '删除失败'));
  }
}

async function removeSelectedCategories() {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先选择活动分类');
    return;
  }
  try {
    await ElMessageBox.confirm(`确认删除 ${selectedRows.value.length} 个活动分类？`, '批量删除', {
      type: 'warning',
    });
    await Promise.all(selectedRows.value.map((item) => deleteActivityCategory(item.categoryId)));
    ElMessage.success('已删除选中的活动分类');
    await load();
  } catch (error) {
    if (error === 'cancel') return;
    ElMessage.error(getBackendErrorMessage(error, '删除失败'));
  }
}

async function updateSort(row: ActivityCategoryItem, sort: number | undefined) {
  const nextSort = sort ?? 0;
  rows.value = rows.value.map((item) =>
    item.categoryId === row.categoryId ? { ...item, sort: nextSort } : item,
  );
  try {
    await updateActivityCategory(row.categoryId, { sort: nextSort });
  } catch (error) {
    ElMessage.error(getBackendErrorMessage(error, '更新排序失败'));
    await load();
  }
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="activity-category-page">
    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="76px" class="filter-form">
        <el-row :gutter="18">
          <el-col :span="5">
            <el-form-item label="分类名称">
              <el-input v-model="filters.categoryName" clearable placeholder="请输入分类名称" />
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="副标题">
              <el-input v-model="filters.subtitle" clearable placeholder="请输入副标题" />
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="是否显示">
              <el-select v-model="filters.visible" clearable placeholder="请选择是否显示">
                <el-option label="显示" value="true" />
                <el-option label="隐藏" value="false" />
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
        <el-button @click="removeSelectedCategories">删除</el-button>
      </div>

      <el-table
        :data="rows"
        v-loading="loading"
        class="category-table"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="46" />
        <el-table-column prop="categoryName" label="分类名称" min-width="240" />
        <el-table-column prop="subtitle" label="副标题" min-width="240">
          <template #default="{ row }: { row: ActivityCategoryItem }">
            <span>{{ row.subtitle || '无' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="排序" min-width="160">
          <template #default="{ row }: { row: ActivityCategoryItem }">
            <el-input-number
              :model-value="row.sort"
              :min="0"
              :controls="true"
              controls-position="right"
              size="small"
              class="sort-input"
              @change="(value: number | undefined) => updateSort(row, value)"
            />
          </template>
        </el-table-column>
        <el-table-column label="是否显示" min-width="150">
          <template #default="{ row }: { row: ActivityCategoryItem }">
            <el-tag :type="row.visible ? 'success' : 'info'" effect="light">
              {{ statusLabel(row.visible) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="120">
          <template #default="{ row }: { row: ActivityCategoryItem }">
            <el-button link type="primary" @click="openEditDialog(row)">编辑</el-button>
            <el-button link type="danger" @click="removeCategory(row)">删除</el-button>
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

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="480px">
      <el-form :model="form" label-width="88px">
        <el-form-item label="分类名称">
          <el-input v-model="form.categoryName" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="副标题">
          <el-input v-model="form.subtitle" placeholder="请输入副标题" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort" :min="0" controls-position="right" />
        </el-form-item>
        <el-form-item label="是否显示">
          <el-switch v-model="form.visible" active-text="显示" inactive-text="隐藏" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitCategory">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.activity-category-page {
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

.sort-input {
  width: 86px;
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
