<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { fetchUserDetail } from '@/api/users';
import type { AdminUser } from '@/types/admin';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const detail = ref<AdminUser | null>(null);

const userId = computed(() => String(route.params.userId ?? ''));
const statusMap = {
  active: '启用',
  disabled: '禁用',
};

async function load() {
  loading.value = true;
  try {
    detail.value = await fetchUserDetail(userId.value);
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="page-stack" v-loading="loading">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>用户详情</span>
          <el-button @click="router.back()">返回</el-button>
        </div>
      </template>
      <el-descriptions v-if="detail" :column="3" border>
        <el-descriptions-item label="用户ID">{{ detail.userId }}</el-descriptions-item>
        <el-descriptions-item label="昵称">{{ detail.nickname }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ detail.phone }}</el-descriptions-item>
        <el-descriptions-item label="账号状态">{{ statusMap[detail.status] }}</el-descriptions-item>
        <el-descriptions-item label="注册时间">{{ detail.registeredAt }}</el-descriptions-item>
        <el-descriptions-item label="注册来源">{{ detail.registerSource }}</el-descriptions-item>
        <el-descriptions-item label="真实姓名">{{ detail.realName }}</el-descriptions-item>
        <el-descriptions-item label="所在区域">{{ detail.region }}</el-descriptions-item>
        <el-descriptions-item label="账户余额">¥{{ detail.balance.toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="下单次数">{{ detail.orderCount }}</el-descriptions-item>
        <el-descriptions-item label="紧急联系人" :span="2">{{ detail.emergencyContact }}</el-descriptions-item>
        <el-descriptions-item label="用户标签" :span="3">
          <el-tag v-for="tag in detail.tags" :key="tag" class="tag-item" effect="plain">{{ tag }}</el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card v-if="detail" shadow="never">
      <template #header>订单记录</template>
      <el-table :data="detail.orders" border>
        <el-table-column prop="orderId" label="订单ID" />
        <el-table-column prop="serviceType" label="服务类型" />
        <el-table-column prop="amount" label="金额" />
        <el-table-column prop="status" label="状态" />
        <el-table-column prop="createdAt" label="创建时间" />
      </el-table>
    </el-card>

    <el-card v-if="detail" shadow="never">
      <template #header>充值记录</template>
      <el-table :data="detail.recharges" border>
        <el-table-column prop="rechargeId" label="充值ID" />
        <el-table-column prop="amount" label="充值金额" />
        <el-table-column prop="channel" label="渠道" />
        <el-table-column prop="createdAt" label="充值时间" />
      </el-table>
    </el-card>

    <el-card v-if="detail" shadow="never">
      <template #header>投诉记录</template>
      <el-table :data="detail.complaints" border empty-text="暂无投诉记录">
        <el-table-column prop="complaintId" label="投诉ID" />
        <el-table-column prop="content" label="投诉内容" />
        <el-table-column prop="status" label="状态" />
        <el-table-column prop="createdAt" label="创建时间" />
      </el-table>
    </el-card>

    <el-card v-if="detail" shadow="never">
      <template #header>收藏的达人</template>
      <el-table :data="detail.favoriteTalents" border>
        <el-table-column prop="talentId" label="达人ID" />
        <el-table-column prop="nickname" label="达人昵称" />
        <el-table-column prop="category" label="收藏品类" />
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.page-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 600;
}

.tag-item {
  margin: 2px 4px 2px 0;
}
</style>
