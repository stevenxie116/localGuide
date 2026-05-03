<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

import { fetchServiceCategories } from '@/api/service-categories';
import {
  deleteService,
  fetchServices,
  updateService,
} from '@/api/services';
import { getBackendErrorMessage } from '@/api/http';
import type { ServiceCategoryItem, ServiceItem, ServiceQuery } from '@/types/admin';

const router = useRouter();
const loading = ref(false);
const rows = ref<ServiceItem[]>([]);
const categories = ref<ServiceCategoryItem[]>([]);
const selectedRows = ref<ServiceItem[]>([]);

const filters = reactive<ServiceQuery>({
  serviceName: '',
  categoryId: '',
  visible: '',
});

const total = computed(() => rows.value.length);

function visibleLabel(visible: boolean) {
  return visible ? '显示' : '隐藏';
}

async function load() {
  loading.value = true;
  try {
    const result = await fetchServices({ ...filters });
    rows.value = result.services;
  } catch (error) {
    ElMessage.error(getBackendErrorMessage(error, '加载服务列表失败'));
  } finally {
    loading.value = false;
  }
}

async function loadCategories() {
  try {
    const result = await fetchServiceCategories({ visible: 'true' });
    categories.value = result.categories;
  } catch {
    categories.value = [];
  }
}

function resetFilters() {
  filters.serviceName = '';
  filters.categoryId = '';
  filters.visible = '';
  void load();
}

function handleSelectionChange(selection: ServiceItem[]) {
  selectedRows.value = selection;
}

function openCreatePage() {
  void router.push('/services/create');
}

function openEditPage(row: ServiceItem) {
  void router.push(`/services/${row.serviceId}/edit`);
}

async function removeService(row: ServiceItem) {
  try {
    await ElMessageBox.confirm(`确认删除服务 ${row.serviceName}？`, '删除服务', {
      type: 'warning',
    });
    await deleteService(row.serviceId);
    ElMessage.success('服务已删除');
    await load();
  } catch (error) {
    if (error === 'cancel') return;
    ElMessage.error(getBackendErrorMessage(error, '删除失败'));
  }
}

async function removeSelectedServices() {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先选择服务');
    return;
  }
  try {
    await ElMessageBox.confirm(`确认删除 ${selectedRows.value.length} 个服务？`, '批量删除', {
      type: 'warning',
    });
    await Promise.all(selectedRows.value.map((item) => deleteService(item.serviceId)));
    ElMessage.success('已删除选中的服务');
    await load();
  } catch (error) {
    if (error === 'cancel') return;
    ElMessage.error(getBackendErrorMessage(error, '删除失败'));
  }
}

async function updateSort(row: ServiceItem, sort: number | undefined) {
  const nextSort = sort ?? 0;
  rows.value = rows.value.map((item) =>
    item.serviceId === row.serviceId ? { ...item, sort: nextSort } : item,
  );
  try {
    await updateService(row.serviceId, { sort: nextSort });
  } catch (error) {
    ElMessage.error(getBackendErrorMessage(error, '更新排序失败'));
    await load();
  }
}

onMounted(() => {
  void loadCategories();
  void load();
});
</script>

<template>
  <div class="service-list-page">
    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="76px" class="filter-form">
        <el-row :gutter="18">
          <el-col :span="5">
            <el-form-item label="服务名称">
              <el-input v-model="filters.serviceName" clearable placeholder="请输入服务名称" />
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="服务分类">
              <el-select v-model="filters.categoryId" clearable placeholder="请选择服务分类">
                <el-option
                  v-for="item in categories"
                  :key="item.categoryId"
                  :label="item.categoryName"
                  :value="item.categoryId"
                />
              </el-select>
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
        <el-button type="primary" @click="openCreatePage">+ 新增</el-button>
        <el-button @click="removeSelectedServices">删除</el-button>
      </div>

      <el-table
        :data="rows"
        v-loading="loading"
        class="service-table"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="46" />
        <el-table-column prop="numericId" label="#" width="70" />
        <el-table-column label="封面图" width="118">
          <template #default="{ row }: { row: ServiceItem }">
            <el-image :src="row.coverImage" fit="cover" class="service-thumb">
              <template #error>
                <div class="image-fallback">服务</div>
              </template>
            </el-image>
          </template>
        </el-table-column>
        <el-table-column prop="serviceName" label="服务名称" min-width="140" />
        <el-table-column prop="subtitle" label="副标题" min-width="160" show-overflow-tooltip />
        <el-table-column label="父级分类" min-width="130">
          <template #default="{ row }: { row: ServiceItem }">
            <el-tag type="info" effect="light">{{ row.categoryName || '无' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="服务价格" width="120">
          <template #default="{ row }: { row: ServiceItem }">
            {{ row.price.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="originalPrice" label="原价" width="100" />
        <el-table-column prop="virtualOrderCount" label="虚拟订单量" width="120" />
        <el-table-column prop="serviceDurationMinutes" label="服务时长" width="110" />
        <el-table-column label="排序" width="130">
          <template #default="{ row }: { row: ServiceItem }">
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
        <el-table-column label="是否显示" width="110">
          <template #default="{ row }: { row: ServiceItem }">
            <el-tag :type="row.visible ? 'success' : 'danger'" effect="light">
              {{ visibleLabel(row.visible) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="130">
          <template #default="{ row }: { row: ServiceItem }">
            <el-button link type="primary" @click="openEditPage(row)">编辑</el-button>
            <el-button link type="danger" @click="removeService(row)">删除</el-button>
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
  </div>
</template>

<style scoped>
.service-list-page {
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

.service-table {
  font-size: 13px;
}

.service-thumb,
.image-fallback {
  width: 48px;
  height: 48px;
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
