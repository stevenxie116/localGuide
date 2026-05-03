<script setup lang="ts">
import { onMounted, ref } from 'vue';

import { fetchAdminAccounts } from '@/api/system';
import type { AdminAccount } from '@/types/admin';

const loading = ref(false);
const rows = ref<AdminAccount[]>([]);

async function load() {
  loading.value = true;
  try {
    rows.value = await fetchAdminAccounts();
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
    <template #header>管理员账号</template>
    <el-table :data="rows" v-loading="loading">
      <el-table-column prop="username" label="用户名" />
      <el-table-column prop="role" label="角色" />
      <el-table-column prop="status" label="状态" />
    </el-table>
  </el-card>
</template>
