<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';

import { fetchAdCategories } from '@/api/ad-categories';
import {
  createAdBanner,
  deleteAdBanner,
  fetchAdBanners,
  updateAdBanner,
} from '@/api/ad-banners';
import type {
  AdBannerAdType,
  AdBannerItem,
  AdBannerQuery,
  AdCategoryItem,
  CreateAdBannerPayload,
} from '@/types/admin';

const loading = ref(false);
const submitting = ref(false);
const dialogVisible = ref(false);
const editingBannerId = ref('');
const selectedRows = ref<AdBannerItem[]>([]);
const rows = ref<AdBannerItem[]>([]);
const categories = ref<AdCategoryItem[]>([]);

const filters = reactive<AdBannerQuery>({
  title: '',
});

const form = reactive<CreateAdBannerPayload>({
  title: '',
  imageUrl: '',
  visible: true,
  adType: 'internal_page',
  categoryId: '',
  categoryName: '',
  boundTopicName: '',
  jumpUrl: '',
});

const total = computed(() => rows.value.length);
const dialogTitle = computed(() => (editingBannerId.value ? '编辑轮播列表' : '新增轮播列表'));
const topicOptions = computed(() => {
  const options = new Set<string>();
  rows.value.forEach((item) => {
    if (item.boundTopicName?.trim()) options.add(item.boundTopicName.trim());
  });
  return Array.from(options);
});

function syncCategoryName() {
  const matched = categories.value.find((item) => item.categoryId === form.categoryId);
  form.categoryName = matched?.categoryName ?? '';
}

async function loadCategories() {
  const result = await fetchAdCategories();
  categories.value = result.categories;
}

async function load() {
  loading.value = true;
  try {
    const result = await fetchAdBanners({ ...filters });
    rows.value = result.banners;
  } finally {
    loading.value = false;
  }
}

function resetFilters() {
  filters.title = '';
  void load();
}

function handleSelectionChange(selection: AdBannerItem[]) {
  selectedRows.value = selection;
}

function statusLabel(visible: boolean) {
  return visible ? '显示' : '隐藏';
}

function adTypeLabel(type: AdBannerAdType) {
  if (type === 'internal_page') return '页内跳转';
  if (type === 'external_mini_program') return '外部小程序跳转';
  return '页内tab跳转';
}

function openCreateDialog() {
  editingBannerId.value = '';
  Object.assign(form, {
    title: '',
    imageUrl: '',
    visible: true,
    adType: 'internal_page',
    categoryId: categories.value[0]?.categoryId ?? '',
    categoryName: categories.value[0]?.categoryName ?? '',
    boundTopicName: '',
    jumpUrl: '',
  });
  dialogVisible.value = true;
}

function openEditDialog(row: AdBannerItem) {
  editingBannerId.value = row.bannerId;
  Object.assign(form, {
    title: row.title,
    imageUrl: row.imageUrl,
    visible: row.visible,
    adType: row.adType,
    categoryId: row.category.categoryId,
    categoryName: row.category.categoryName,
    boundTopicName: row.boundTopicName,
    jumpUrl: row.jumpUrl,
  });
  dialogVisible.value = true;
}

async function submitBanner() {
  syncCategoryName();
  submitting.value = true;
  try {
    if (editingBannerId.value) {
      await updateAdBanner(editingBannerId.value, { ...form });
      ElMessage.success('广告列表已更新');
    } else {
      await createAdBanner({ ...form });
      ElMessage.success('广告列表已新增');
    }
    dialogVisible.value = false;
    await load();
  } finally {
    submitting.value = false;
  }
}

async function removeBanner(row: AdBannerItem) {
  await ElMessageBox.confirm(`确认删除广告 ${row.title}？`, '删除广告列表', {
    type: 'warning',
  });
  await deleteAdBanner(row.bannerId);
  ElMessage.success('广告列表已删除');
  await load();
}

async function removeSelectedBanners() {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先选择广告列表');
    return;
  }
  await ElMessageBox.confirm(`确认删除 ${selectedRows.value.length} 条广告？`, '批量删除', {
    type: 'warning',
  });
  await Promise.all(selectedRows.value.map((item) => deleteAdBanner(item.bannerId)));
  ElMessage.success('已删除选中的广告列表');
  await load();
}

onMounted(() => {
  void Promise.all([loadCategories(), load()]);
});
</script>

<template>
  <div class="ad-banner-page">
    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="74px" class="filter-form">
        <el-row :gutter="18">
          <el-col :span="5">
            <el-form-item label="轮播标题">
              <el-input v-model="filters.title" clearable placeholder="请输入轮播标题" />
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
        <el-button @click="removeSelectedBanners">删除</el-button>
      </div>

      <el-table
        :data="rows"
        v-loading="loading"
        class="banner-table"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="46" />
        <el-table-column prop="title" label="轮播标题" min-width="220" />
        <el-table-column label="轮播图地址" min-width="240">
          <template #default="{ row }: { row: AdBannerItem }">
            <el-image :src="row.imageUrl" fit="cover" class="banner-thumb">
              <template #error>
                <div class="image-fallback">图片</div>
              </template>
            </el-image>
          </template>
        </el-table-column>
        <el-table-column label="是否显示" min-width="130">
          <template #default="{ row }: { row: AdBannerItem }">
            <el-tag :type="row.visible ? 'success' : 'info'" effect="light">
              {{ statusLabel(row.visible) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="轮播分类" min-width="180">
          <template #default="{ row }: { row: AdBannerItem }">
            {{ row.category.categoryName }}
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="120">
          <template #default="{ row }: { row: AdBannerItem }">
            <el-button link type="primary" @click="openEditDialog(row)">编辑</el-button>
            <el-button link type="danger" @click="removeBanner(row)">删除</el-button>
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

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="520px">
      <el-form :model="form" label-width="94px">
        <el-form-item label="轮播标题">
          <el-input v-model="form.title" />
        </el-form-item>
        <el-form-item label="轮播图地址">
          <el-input v-model="form.imageUrl" placeholder="请输入图片地址" />
          <el-image v-if="form.imageUrl" :src="form.imageUrl" fit="cover" class="dialog-thumb" />
        </el-form-item>
        <el-form-item label="是否显示">
          <el-radio-group v-model="form.visible">
            <el-radio :label="false">隐藏</el-radio>
            <el-radio :label="true">显示</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="广告类型">
          <el-radio-group v-model="form.adType">
            <el-radio label="internal_page">页内跳转</el-radio>
            <el-radio label="external_mini_program">外部小程序跳转</el-radio>
            <el-radio label="internal_tab">页内tab跳转</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="轮播分类">
          <el-select v-model="form.categoryId" @change="syncCategoryName">
            <el-option
              v-for="item in categories"
              :key="item.categoryId"
              :label="item.categoryName"
              :value="item.categoryId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="绑定主题">
          <el-select
            v-model="form.boundTopicName"
            filterable
            allow-create
            default-first-option
            placeholder="请输入或选择主题"
          >
            <el-option
              v-for="item in topicOptions"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="跳转页地址">
          <el-input v-model="form.jumpUrl" placeholder="请输入跳转地址" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitBanner">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.ad-banner-page {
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

.banner-thumb,
.image-fallback {
  width: 92px;
  height: 44px;
  border-radius: 6px;
}

.dialog-thumb {
  margin-top: 12px;
  width: 120px;
  height: 60px;
  border-radius: 6px;
}

.image-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #eaf5ff, #d7ebff);
  color: #2f7edb;
  font-weight: 700;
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
