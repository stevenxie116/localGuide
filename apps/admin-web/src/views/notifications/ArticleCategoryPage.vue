<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';

import {
  createArticleCategory,
  deleteArticleCategory,
  fetchArticleCategories,
  updateArticleCategory,
} from '@/api/article-categories';
import type {
  ArticleCategoryItem,
  CreateArticleCategoryPayload,
} from '@/types/admin';

const loading = ref(false);
const submitting = ref(false);
const dialogVisible = ref(false);
const editingCategoryId = ref('');
const rows = ref<ArticleCategoryItem[]>([]);

const form = reactive<CreateArticleCategoryPayload>({
  categoryName: '',
  visible: true,
  sort: 0,
});

const total = computed(() => rows.value.length);
const dialogTitle = computed(() => (editingCategoryId.value ? '编辑文章栏目' : '新增文章栏目'));

async function load() {
  loading.value = true;
  try {
    const result = await fetchArticleCategories();
    rows.value = result.categories;
  } finally {
    loading.value = false;
  }
}

function openCreateDialog() {
  editingCategoryId.value = '';
  Object.assign(form, {
    categoryName: '',
    visible: true,
    sort: 0,
  });
  dialogVisible.value = true;
}

function openEditDialog(row: ArticleCategoryItem) {
  editingCategoryId.value = row.categoryId;
  Object.assign(form, {
    categoryName: row.categoryName,
    visible: row.visible,
    sort: row.sort,
  });
  dialogVisible.value = true;
}

async function submitCategory() {
  submitting.value = true;
  try {
    if (editingCategoryId.value) {
      await updateArticleCategory(editingCategoryId.value, { ...form });
      ElMessage.success('文章栏目已更新');
    } else {
      await createArticleCategory({ ...form });
      ElMessage.success('文章栏目已新增');
    }
    dialogVisible.value = false;
    await load();
  } finally {
    submitting.value = false;
  }
}

async function removeCategory(row: ArticleCategoryItem) {
  await ElMessageBox.confirm(`确认删除栏目 ${row.categoryName}？`, '删除文章栏目', {
    type: 'warning',
  });
  await deleteArticleCategory(row.categoryId);
  ElMessage.success('文章栏目已删除');
  await load();
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="article-category-page">
    <el-alert
      title="温馨提示：用于管理网站的分类，只可添加一级"
      type="warning"
      :closable="false"
      class="tips-banner"
    />

    <el-card shadow="never" class="table-card">
      <div class="toolbar">
        <el-button type="primary" @click="openCreateDialog">+ 新增</el-button>
      </div>

      <el-table :data="rows" v-loading="loading" class="category-table">
        <el-table-column prop="categoryName" label="栏目名称" min-width="280" />
        <el-table-column prop="articleCount" label="文章数" min-width="120" />
        <el-table-column label="状态" min-width="140">
          <template #default="{ row }: { row: ArticleCategoryItem }">
            <el-switch :model-value="row.visible" disabled />
          </template>
        </el-table-column>
        <el-table-column prop="sort" label="排序" min-width="100" />
        <el-table-column label="操作" fixed="right" width="120">
          <template #default="{ row }: { row: ArticleCategoryItem }">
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

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="420px">
      <el-form :model="form" label-width="86px">
        <el-form-item label="栏目名称">
          <el-input v-model="form.categoryName" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="form.visible" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort" :min="0" />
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
.article-category-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.tips-banner {
  margin-bottom: 0;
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
