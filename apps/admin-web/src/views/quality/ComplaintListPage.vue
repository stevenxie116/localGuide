<script setup lang="ts">
import { onMounted, ref } from 'vue';

import { fetchComplaints } from '@/api/quality';
import type { AdminComplaint } from '@/types/admin';

const loading = ref(false);
const rows = ref<AdminComplaint[]>([]);

async function load() {
  loading.value = true;
  try {
    rows.value = await fetchComplaints();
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
    <template #header>投诉管理</template>
    <el-table :data="rows" v-loading="loading">
      <el-table-column prop="complaintId" label="投诉ID" />
      <el-table-column prop="status" label="状态" />
      <el-table-column prop="content" label="内容" />
      <el-table-column prop="createdAt" label="创建时间" />
    </el-table>
  </el-card>
</template>
