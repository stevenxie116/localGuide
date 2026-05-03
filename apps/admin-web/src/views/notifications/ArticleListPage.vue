<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

import { fetchArticleCategories } from '@/api/article-categories';
import { deleteArticle, fetchArticles } from '@/api/articles';
import type {
  ArticleCategoryItem,
  ArticleItem,
  ArticleQuery,
  ArticleVisibleStatus,
} from '@/types/admin';

const router = useRouter();
const loading = ref(false);
const rows = ref<ArticleItem[]>([]);
const categories = ref<ArticleCategoryItem[]>([]);

const filters = reactive<ArticleQuery>({
  title: '',
  categoryName: '',
  visible: undefined,
});

const tableRows = computed(() => rows.value);
const categoryOptions = computed(() => categories.value);

function statusLabel(status: ArticleVisibleStatus) {
  return status ? '显示' : '隐藏';
}

function previewUrl(row: ArticleItem) {
  return row.coverUrl;
}

function openCreate() {
  void router.push('/notifications/articles/create');
}

function openEdit(row: ArticleItem) {
  void router.push(`/notifications/articles/${row.articleId}/edit`);
}

async function load() {
  loading.value = true;
  try {
    const result = await fetchArticles({ ...filters });
    rows.value = result.articles;
  } finally {
    loading.value = false;
  }
}

async function loadCategories() {
  const result = await fetchArticleCategories();
  categories.value = result.categories;
}

function resetFilters() {
  filters.title = '';
  filters.categoryName = '';
  filters.visible = undefined;
  void load();
}

async function removeArticle(row: ArticleItem) {
  await ElMessageBox.confirm(`确认删除文章 ${row.title}？`, '删除文章', {
    type: 'warning',
  });
  await deleteArticle(row.articleId);
  ElMessage.success('文章已删除');
  await load();
}

onMounted(() => {
  void Promise.all([load(), loadCategories()]);
});
</script>

<template>
  <div class="article-list-page">
    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="74px" class="filter-form">
        <el-row :gutter="18">
          <el-col :span="4">
            <el-form-item label="文章标题">
              <el-input v-model="filters.title" clearable placeholder="请输入文章标题" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="栏目名称">
              <el-select v-model="filters.categoryName" clearable filterable placeholder="请选择">
                <el-option
                  v-for="item in categoryOptions"
                  :key="item.categoryId"
                  :label="item.categoryName"
                  :value="item.categoryName"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="文章状态">
              <el-select v-model="filters.visible" clearable placeholder="请选择">
                <el-option label="显示" :value="true" />
                <el-option label="隐藏" :value="false" />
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
        <el-button type="primary" @click="openCreate">+ 发布文章</el-button>
      </div>

      <el-table :data="tableRows" v-loading="loading" class="article-table">
        <el-table-column prop="articleId" label="ID" width="80" />
        <el-table-column label="封面" min-width="120">
          <template #default="{ row }: { row: ArticleItem }">
            <el-image :src="previewUrl(row)" fit="cover" class="cover-thumb">
              <template #error>
                <div class="image-fallback">加载失败</div>
              </template>
            </el-image>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" min-width="220" />
        <el-table-column prop="categoryName" label="栏目" min-width="140" />
        <el-table-column prop="author" label="作者" min-width="120" />
        <el-table-column prop="viewCount" label="浏览量" min-width="100" />
        <el-table-column label="状态" min-width="100">
          <template #default="{ row }: { row: ArticleItem }">
            <el-switch :model-value="row.visible" disabled />
          </template>
        </el-table-column>
        <el-table-column prop="sort" label="排序" min-width="80" />
        <el-table-column prop="publishedAt" label="发布时间" min-width="170" />
        <el-table-column label="操作" fixed="right" width="120">
          <template #default="{ row }: { row: ArticleItem }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="removeArticle(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.article-list-page {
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

.cover-thumb,
.image-fallback {
  width: 80px;
  height: 80px;
  border-radius: 4px;
}

.image-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #8a96aa;
  background: #f5f7fa;
}
</style>
