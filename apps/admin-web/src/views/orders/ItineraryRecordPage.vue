<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';

import { fetchItineraryRecords } from '@/api/itinerary-records';
import type { ItineraryRecordItem, ItineraryRecordQuery } from '@/types/admin';

const loading = ref(false);
const rows = ref<ItineraryRecordItem[]>([]);
const page = ref(1);
const pageSize = ref(15);

const filters = reactive<ItineraryRecordQuery>({
  escortKeyword: '',
  orderNo: '',
});

const pagedRows = computed(() => {
  const start = (page.value - 1) * pageSize.value;
  return rows.value.slice(start, start + pageSize.value);
});

function initials(name: string) {
  return name.trim().slice(0, 1).toUpperCase() || '?';
}

function genderLabel(gender: ItineraryRecordItem['user']['gender']) {
  if (gender === 'male') return '男';
  if (gender === 'female') return '女';
  return '未知';
}

function money(value?: number) {
  return (value ?? 0).toFixed(2);
}

function distanceLabel(value?: number) {
  const distance = value ?? 0;
  if (Number.isInteger(distance)) return `${distance}km`;
  return `${distance.toFixed(1)}km`;
}

function timeLabel(value?: string) {
  return value?.trim() ? value : '无';
}

function phoneLabel(value?: string) {
  return value?.trim() ? value : '无';
}

function textLabel(value?: string) {
  return value?.trim() ? value : '无';
}

function locationLabel(longitude?: number, latitude?: number) {
  if (longitude === undefined || latitude === undefined) return '无';
  return `${longitude} / ${latitude}`;
}

function resetFilters() {
  filters.escortKeyword = '';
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
    rows.value = await fetchItineraryRecords({ ...filters });
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="itinerary-record-page">
    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="76px" class="filter-form">
        <el-row :gutter="16">
          <el-col :span="4">
            <el-form-item label="订单编号">
              <el-input v-model="filters.orderNo" clearable placeholder="请输入订单编号" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="达人筛选">
              <el-input v-model="filters.escortKeyword" clearable placeholder="请输入达人昵称" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label=" ">
              <el-button type="primary" @click="onSearch">查询</el-button>
              <el-button @click="resetFilters">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-card">
      <el-table :data="pagedRows" v-loading="loading" class="itinerary-table">
        <el-table-column label="#" min-width="70" prop="orderId" />
        <el-table-column label="订单编号" min-width="180" prop="orderNo" />

        <el-table-column label="用户" min-width="160">
          <template #default="{ row }: { row: ItineraryRecordItem }">
            <div class="person-cell">
              <el-avatar :size="38" :src="row.user.avatar">{{ initials(row.user.nickname) }}</el-avatar>
              <div class="person-copy">
                <strong>{{ row.user.nickname }}</strong>
                <div class="gender-line user">{{ genderLabel(row.user.gender) }}</div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="订单目的地" min-width="420">
          <template #default="{ row }: { row: ItineraryRecordItem }">
            <div class="address-cell">
              <div>电话: {{ phoneLabel(row.destination.phone) }}</div>
              <div>地址: {{ textLabel(row.destination.address) }}</div>
              <div>入口: {{ textLabel(row.destination.entrance) }}</div>
              <div>经纬度: {{ locationLabel(row.destination.longitude, row.destination.latitude) }}</div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="达人" min-width="170">
          <template #default="{ row }: { row: ItineraryRecordItem }">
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

        <el-table-column label="达人地址" min-width="350">
          <template #default="{ row }: { row: ItineraryRecordItem }">
            <div class="address-cell">
              <div>电话: {{ phoneLabel(row.escortAddress.phone) }}</div>
              <div>地址: {{ textLabel(row.escortAddress.address) }}</div>
              <div>经纬度: {{ locationLabel(row.escortAddress.longitude, row.escortAddress.latitude) }}</div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="车费" min-width="90">
          <template #default="{ row }: { row: ItineraryRecordItem }">
            {{ money(row.vehicleFee) }}
          </template>
        </el-table-column>

        <el-table-column label="里程" min-width="90">
          <template #default="{ row }: { row: ItineraryRecordItem }">
            {{ distanceLabel(row.distanceKm) }}
          </template>
        </el-table-column>

        <el-table-column label="接单时间" min-width="170">
          <template #default="{ row }: { row: ItineraryRecordItem }">
            {{ timeLabel(row.acceptedAt) }}
          </template>
        </el-table-column>

        <el-table-column label="出发时间" min-width="170">
          <template #default="{ row }: { row: ItineraryRecordItem }">
            {{ timeLabel(row.departedAt) }}
          </template>
        </el-table-column>

        <el-table-column label="到达时间" min-width="170">
          <template #default="{ row }: { row: ItineraryRecordItem }">
            {{ timeLabel(row.arrivedAt) }}
          </template>
        </el-table-column>

        <el-table-column label="开始服务时间" min-width="180">
          <template #default="{ row }: { row: ItineraryRecordItem }">
            {{ timeLabel(row.serviceStartedAt) }}
          </template>
        </el-table-column>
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
.itinerary-record-page {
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

.itinerary-table {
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
  color: #ff6f91;
}

.gender-line.escort {
  color: #2f9bff;
}

.address-cell {
  color: #5c677a;
  line-height: 1.7;
}

.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
