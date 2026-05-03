<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';

import {
  createAdCategory,
  deleteAdCategory,
  fetchAdCategories,
  updateAdCategory,
} from '@/api/ad-categories';
import type {
  AdCategoryItem,
  AdCategoryQuery,
  CreateAdCategoryPayload,
} from '@/types/admin';

const loading = ref(false);
const submitting = ref(false);
const dialogVisible = ref(false);
const editingCategoryId = ref('');
const selectedRows = ref<AdCategoryItem[]>([]);
const rows = ref<AdCategoryItem[]>([]);

const filters = reactive<AdCategoryQuery>({
  categoryName: '',
});

const form = reactive<CreateAdCategoryPayload>({
  categoryName: '',
  positionName: '',
  visible: true,
});

const total = computed(() => rows.value.length);
const dialogTitle = computed(() => (editingCategoryId.value ? '编辑广告分类' : '新增广告分类'));

async function load() {
  loading.value = true;
  try {
    const result = await fetchAdCategories({ ...filters });
    rows.value = result.categories;
  } finally {
    loading.value = false;
  }
}

function resetFilters() {
  filters.categoryName = '';
  void load();
}

function handleSelectionChange(selection: AdCategoryItem[]) {
  selectedRows.value = selection;
}

function statusLabel(visible: boolean) {
  return visible ? '显示' : '隐藏';
}

function openCreateDialog() {
  editingCategoryId.value = '';
  Object.assign(form, {
    categoryName: '',
    positionName: '',
    visible: true,
  });
  dialogVisible.value = true;
}

function openEditDialog(row: AdCategoryItem) {
  editingCategoryId.value = row.categoryId;
  Object.assign(form, {
    categoryName: row.categoryName,
    positionName: row.positionName,
    visible: row.visible,
  });
  dialogVisible.value = true;
}

async function submitCategory() {
  submitting.value = true;
  try {
    if (editingCategoryId.value) {
      await updateAdCategory(editingCategoryId.value, { ...form });
      ElMessage.success('广告分类已更新');
    } else {
      await createAdCategory({ ...form });
      ElMessage.success('广告分类已新增');
    }
    dialogVisible.value = false;
    await load();
  } finally {
    submitting.value = false;
  }
}

async function removeCategory(row: AdCategoryItem) {
  await ElMessageBox.confirm(`确认删除广告分类 ${row.categoryName}？`, '删除广告分类', {
    type: 'warning',
  });
  await deleteAdCategory(row.categoryId);
  ElMessage.success('广告分类已删除');
  await load();
}

async function removeSelectedCategories() {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先选择广告分类');
    return;
  }
  await ElMessageBox.confirm(`确认删除 ${selectedRows.value.length} 个广告分类？`, '批量删除', {
    type: 'warning',
  });
  await Promise.all(selectedRows.value.map((item) => deleteAdCategory(item.categoryId)));
  ElMessage.success('已删除选中的广告分类');
  await load();
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="ad-category-page">
    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="74px" class="filter-form">
        <el-row :gutter="18">
          <el-col :span="5">
            <el-form-item label="轮播分类">
              <el-input v-model="filters.categoryName" clearable placeholder="请输入轮播分类" />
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
        <el-button @click="removeSelectedCategories">删除</el-button>
      </div>

      <el-table
        :data="rows"
        v-loading="loading"
        class="category-table"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="46" />
        <el-table-column prop="categoryName" label="轮播分类" min-width="220" />
        <el-table-column prop="positionName" label="轮播位置" min-width="240" />
        <el-table-column label="是否显示" min-width="130">
          <template #default="{ row }: { row: AdCategoryItem }">
            <el-tag :type="row.visible ? 'success' : 'info'" effect="light">
              {{ statusLabel(row.visible) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="120">
          <template #default="{ row }: { row: AdCategoryItem }">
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

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="460px">
      <el-form :model="form" label-width="86px">
        <el-form-item label="轮播分类">
          <el-input v-model="form.categoryName" placeholder="请输入轮播分类" />
        </el-form-item>
        <el-form-item label="轮播位置">
          <el-input v-model="form.positionName" placeholder="请输入轮播位置" />
        </el-form-item>
        <el-form-item label="是否显示">
          <el-switch v-model="form.visible" />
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
.ad-category-page {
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
