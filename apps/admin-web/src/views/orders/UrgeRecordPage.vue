<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';

import { fetchUrgeRecords } from '@/api/urge-records';
import type { UrgeRecordItem, UrgeRecordQuery } from '@/types/admin';

const loading = ref(false);
const rows = ref<UrgeRecordItem[]>([]);
const page = ref(1);
const pageSize = ref(15);

const filters = reactive<UrgeRecordQuery>({
  orderNo: '',
});

const pagedRows = computed(() => {
  const start = (page.value - 1) * pageSize.value;
  return rows.value.slice(start, start + pageSize.value);
});

function initials(name: string) {
  return name.trim().slice(0, 1).toUpperCase() || '?';
}

function genderLabel(gender: UrgeRecordItem['user']['gender']) {
  if (gender === 'male') return '男';
  if (gender === 'female') return '女';
  return '未知';
}

function resetFilters() {
  filters.orderNo = '';
  page.value = 1;
  void load();
}

function onSearch() {
  page.value = 1;
  void load();
}

async function load() {
  loading.value = true;
  try {
    rows.value = await fetchUrgeRecords({ ...filters });
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="urge-record-page">
    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="76px" class="filter-form">
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="订单编号">
              <el-input v-model="filters.orderNo" clearable placeholder="请输入订单编号" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label=" ">
              <el-button type="primary" @click="onSearch">查询</el-button>
              <el-button @click="resetFilters">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-card">
      <el-table :data="pagedRows" v-loading="loading" class="urge-table">
        <el-table-column label="订单ID" min-width="110" prop="orderId" />
        <el-table-column label="订单编号" min-width="220" prop="orderNo" />

        <el-table-column label="用户信息" min-width="220">
          <template #default="{ row }: { row: UrgeRecordItem }">
            <div class="person-cell">
              <el-avatar :size="38" :src="row.user.avatar">
                {{ initials(row.user.nickname) }}
              </el-avatar>
              <div class="person-copy">
                <strong>{{ row.user.nickname }}</strong>
                <div class="gender-line user">{{ genderLabel(row.user.gender) }}</div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="接单人员" min-width="220">
          <template #default="{ row }: { row: UrgeRecordItem }">
            <div class="person-cell">
              <el-avatar :size="38" :src="row.escort.avatar">
                {{ initials(row.escort.nickname) }}
              </el-avatar>
              <div class="person-copy">
                <strong>{{ row.escort.nickname }}</strong>
                <div class="gender-line escort">
                  <span>{{ genderLabel(row.escort.gender) }}</span>
                  <span v-if="row.escort.age">{{ row.escort.age }}岁</span>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="预约时间" min-width="180" prop="scheduledAt" />
        <el-table-column label="催单时间" min-width="180" prop="urgedAt" />
      </el-table>

      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          background
          layout="total, sizes, prev, pager, next, jumper"
          :page-sizes="[15, 30, 50]"
          :total="rows.length"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.urge-record-page {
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
  padding: 18px 18px 16px;
}

.urge-table {
  font-size: 13px;
}

.person-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.person-copy strong {
  color: #26364d;
}

.gender-line {
  display: flex;
  gap: 6px;
  margin-top: 4px;
  font-size: 12px;
}

.gender-line.user {
  color: #2f9bff;
}

.gender-line.escort {
  color: #7d889a;
}

.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
