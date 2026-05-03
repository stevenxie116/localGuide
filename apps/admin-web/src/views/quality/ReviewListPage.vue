<script setup lang="ts">
import { onMounted, ref } from 'vue';

import { fetchReviews } from '@/api/quality';
import type { AdminReview } from '@/types/admin';

const loading = ref(false);
const rows = ref<AdminReview[]>([]);

async function load() {
  loading.value = true;
  try {
    rows.value = await fetchReviews();
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  void load();
});
</script>

<template>
  <el-card shadow="never">
    <template #header>评价管理</template>
    <el-table :data="rows" v-loading="loading">
      <el-table-column prop="reviewId" label="评价ID" />
      <el-table-column prop="score" label="评分" />
      <el-table-column prop="content" label="内容" />
      <el-table-column prop="createdAt" label="创建时间" />
    </el-table>
  </el-card>
</template>
