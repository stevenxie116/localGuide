<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { fetchArticleCategories } from '@/api/article-categories';
import {
  createArticle,
  fetchArticleDetail,
  updateArticle,
} from '@/api/articles';
import type { ArticleCategoryItem, CreateArticlePayload } from '@/types/admin';

const route = useRoute();
const router = useRouter();
const saving = ref(false);
const loading = ref(false);

const form = reactive<CreateArticlePayload>({
  title: '',
  categoryName: '',
  introduction: '',
  summary: '',
  coverUrl: '',
  author: '',
  sort: 0,
  initialViewCount: 0,
  visible: true,
  content: '',
});

const categoryOptions = ref<ArticleCategoryItem[]>([]);
const isEdit = computed(() => Boolean(route.params.articleId));
const pageTitle = computed(() => '文章添加/编辑');

async function loadCategoryOptions() {
  const result = await fetchArticleCategories();
  categoryOptions.value = result.categories;
}

async function loadDetail() {
  if (!isEdit.value) return;
  loading.value = true;
  try {
    const detail = await fetchArticleDetail(String(route.params.articleId));
    Object.assign(form, {
      title: detail.title,
      categoryName: detail.categoryName,
      introduction: detail.introduction,
      summary: detail.summary,
      coverUrl: detail.coverUrl,
      author: detail.author,
      sort: detail.sort,
      initialViewCount: detail.initialViewCount,
      visible: detail.visible,
      content: detail.content,
    });
  } finally {
    loading.value = false;
  }
}

function back() {
  void router.push('/notifications/articles');
}

async function submit() {
  saving.value = true;
  try {
    if (isEdit.value) {
      await updateArticle(String(route.params.articleId), { ...form });
      ElMessage.success('文章已更新');
    } else {
      await createArticle({ ...form });
      ElMessage.success('文章已发布');
    }
    back();
  } finally {
    saving.value = false;
  }
}

onMounted(() => {
  void Promise.all([loadCategoryOptions(), loadDetail()]);
});
</script>

<template>
  <div class="article-editor-page" v-loading="loading">
    <div class="page-head">
      <el-button link @click="back">返回</el-button>
      <span>/</span>
      <strong>{{ pageTitle }}</strong>
    </div>

    <el-card shadow="never" class="editor-card">
      <div class="editor-grid">
        <div class="editor-side">
          <el-form :model="form" label-width="88px">
            <el-form-item label="文章标题" required>
              <el-input v-model="form.title" maxlength="64" show-word-limit />
            </el-form-item>
            <el-form-item label="文章栏目" required>
              <el-select
                v-model="form.categoryName"
                filterable
                allow-create
                default-first-option
                placeholder="请选择文章栏目"
              >
                <el-option
                  v-for="item in categoryOptions"
                  :key="item.categoryId"
                  :label="item.categoryName"
                  :value="item.categoryName"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="文章简介">
              <el-input v-model="form.introduction" type="textarea" maxlength="200" show-word-limit />
            </el-form-item>
            <el-form-item label="摘要">
              <el-input v-model="form.summary" type="textarea" maxlength="200" show-word-limit />
            </el-form-item>
            <el-form-item label="文章封面">
              <el-input v-model="form.coverUrl" placeholder="请输入封面地址" />
              <el-image v-if="form.coverUrl" :src="form.coverUrl" fit="cover" class="cover-preview" />
            </el-form-item>
            <el-form-item label="作者">
              <el-input v-model="form.author" placeholder="请输入作者名称" />
            </el-form-item>
            <el-form-item label="排序">
              <el-input-number v-model="form.sort" :min="0" />
            </el-form-item>
            <el-form-item label="初始浏览量">
              <el-input-number v-model="form.initialViewCount" :min="0" />
            </el-form-item>
            <el-form-item label="文章状态" required>
              <el-radio-group v-model="form.visible">
                <el-radio :label="true">显示</el-radio>
                <el-radio :label="false">隐藏</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-form>
        </div>

        <div class="editor-main">
          <div class="editor-toolbar">
            <span>正文</span>
            <div class="toolbar-actions">
              <el-button size="small">B</el-button>
              <el-button size="small">U</el-button>
              <el-button size="small">I</el-button>
              <el-button size="small">列表</el-button>
            </div>
          </div>
          <el-input
            v-model="form.content"
            type="textarea"
            :rows="22"
            resize="none"
            class="content-editor"
          />
        </div>
      </div>

      <div class="editor-footer">
        <el-button @click="back">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submit">确定</el-button>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.article-editor-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.page-head {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #4a5568;
}

.editor-card :deep(.el-card__body) {
  padding: 18px;
}

.editor-grid {
  display: grid;
  grid-template-columns: 420px minmax(0, 1fr);
  gap: 24px;
  align-items: start;
}

.cover-preview {
  margin-top: 12px;
  width: 120px;
  height: 90px;
  border-radius: 6px;
}

.editor-main {
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  overflow: hidden;
}

.editor-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  border-bottom: 1px solid #ebeef5;
  background: #fff;
}

.toolbar-actions {
  display: flex;
  gap: 8px;
}

.content-editor :deep(textarea) {
  border: 0;
  border-radius: 0;
}

.editor-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}
</style>
