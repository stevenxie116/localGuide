<script setup lang="ts">
import { onMounted, ref } from 'vue';

import { fetchMessageTemplates } from '@/api/system';
import type { MessageTemplateItem } from '@/types/admin';

const loading = ref(false);
const rows = ref<MessageTemplateItem[]>([]);

async function load() {
  loading.value = true;
  try {
    rows.value = await fetchMessageTemplates();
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
    <template #header>消息模板</template>
    <el-table :data="rows" v-loading="loading">
      <el-table-column prop="key" label="键名" />
      <el-table-column prop="label" label="标签" />
      <el-table-column prop="content" label="内容" />
    </el-table>
  </el-card>
</template>
