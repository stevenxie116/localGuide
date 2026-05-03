<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';

import {
  createServiceCategory,
  deleteServiceCategory,
  fetchServiceCategories,
  updateServiceCategory,
} from '@/api/service-categories';
import { getBackendErrorMessage } from '@/api/http';
import type {
  CreateServiceCategoryPayload,
  ServiceCategoryItem,
  ServiceCategoryQuery,
} from '@/types/admin';

const loading = ref(false);
const submitting = ref(false);
const dialogVisible = ref(false);
const editingCategoryId = ref('');
const selectedRows = ref<ServiceCategoryItem[]>([]);
const rows = ref<ServiceCategoryItem[]>([]);

const filters = reactive<ServiceCategoryQuery>({
  categoryName: '',
  subtitle: '',
  visible: '',
});

const form = reactive<CreateServiceCategoryPayload>({
  categoryName: '',
  subtitle: '',
  sort: 0,
  visible: true,
});

const total = computed(() => rows.value.length);
const dialogTitle = computed(() => (editingCategoryId.value ? '编辑服务类别' : '新增服务类别'));

function statusLabel(visible: boolean) {
  return visible ? '显示' : '隐藏';
}

function displayTime(value: string) {
  return value || '无';
}

async function load() {
  loading.value = true;
  try {
    const result = await fetchServiceCategories({ ...filters });
    rows.value = result.categories;
  } catch (error) {
    ElMessage.error(getBackendErrorMessage(error, '加载服务类别失败'));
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

function handleSelectionChange(selection: ServiceCategoryItem[]) {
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

function openEditDialog(row: ServiceCategoryItem) {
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
      await updateServiceCategory(editingCategoryId.value, { ...form });
      ElMessage.success('服务类别已更新');
    } else {
      await createServiceCategory({ ...form });
      ElMessage.success('服务类别已新增');
    }
    dialogVisible.value = false;
    await load();
  } catch (error) {
    ElMessage.error(getBackendErrorMessage(error, editingCategoryId.value ? '更新失败' : '创建失败'));
  } finally {
    submitting.value = false;
  }
}

async function removeCategory(row: ServiceCategoryItem) {
  try {
    await ElMessageBox.confirm(`确认删除服务类别 ${row.categoryName}？`, '删除服务类别', {
      type: 'warning',
    });
    await deleteServiceCategory(row.categoryId);
    ElMessage.success('服务类别已删除');
    await load();
  } catch (error) {
    if (error === 'cancel') return;
    ElMessage.error(getBackendErrorMessage(error, '删除失败'));
  }
}

async function removeSelectedCategories() {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先选择服务类别');
    return;
  }
  try {
    await ElMessageBox.confirm(`确认删除 ${selectedRows.value.length} 个服务类别？`, '批量删除', {
      type: 'warning',
    });
    await Promise.all(selectedRows.value.map((item) => deleteServiceCategory(item.categoryId)));
    ElMessage.success('已删除选中的服务类别');
    await load();
  } catch (error) {
    if (error === 'cancel') return;
    ElMessage.error(getBackendErrorMessage(error, '删除失败'));
  }
}

async function updateSort(row: ServiceCategoryItem, sort: number | undefined) {
  const nextSort = sort ?? 0;
  rows.value = rows.value.map((item) =>
    item.categoryId === row.categoryId ? { ...item, sort: nextSort } : item,
  );
  try {
    await updateServiceCategory(row.categoryId, { sort: nextSort });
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
  <div class="service-category-page">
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
        <el-table-column prop="categoryName" label="分类名称" min-width="220" />
        <el-table-column prop="subtitle" label="副标题" min-width="220">
          <template #default="{ row }: { row: ServiceCategoryItem }">
            <span>{{ row.subtitle || '无' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="排序" min-width="140">
          <template #default="{ row }: { row: ServiceCategoryItem }">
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
        <el-table-column label="是否显示" min-width="130">
          <template #default="{ row }: { row: ServiceCategoryItem }">
            <el-tag :type="row.visible ? 'success' : 'info'" effect="light">
              {{ statusLabel(row.visible) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" min-width="180">
          <template #default="{ row }: { row: ServiceCategoryItem }">
            {{ displayTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="修改时间" min-width="180">
          <template #default="{ row }: { row: ServiceCategoryItem }">
            {{ displayTime(row.updatedAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="120">
          <template #default="{ row }: { row: ServiceCategoryItem }">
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
.service-category-page {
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

.category-table {
  font-size: 13px;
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
