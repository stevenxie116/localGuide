<script setup lang="ts">
import { onMounted, ref } from 'vue';

import { fetchServiceConfigs } from '@/api/system';
import type { ServiceConfigItem } from '@/types/admin';

const loading = ref(false);
const rows = ref<ServiceConfigItem[]>([]);

async function load() {
  loading.value = true;
  try {
    rows.value = await fetchServiceConfigs();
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
    <template #header>服务配置</template>
    <el-table :data="rows" v-loading="loading">
      <el-table-column prop="key" label="键名" />
      <el-table-column prop="label" label="标签" />
      <el-table-column prop="value" label="值" />
    </el-table>
  </el-card>
</template>
