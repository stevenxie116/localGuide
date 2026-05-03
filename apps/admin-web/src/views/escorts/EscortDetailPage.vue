<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { fetchEscortDetail } from '@/api/escorts';
import type { AdminEscort } from '@/types/admin';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const detail = ref<AdminEscort | null>(null);
const escortId = computed(() => String(route.params.escortId ?? ''));

const reviewStatusMap = {
  pending: '待审核',
  approved: '已通过',
  rejected: '已驳回',
};

const receivingStatusMap = {
  open: '可接单',
  closed: '不可接单',
  paused: '暂停接单',
};

async function load() {
  loading.value = true;
  try {
    detail.value = await fetchEscortDetail(escortId.value);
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
          <span>达人详情</span>
          <el-button @click="router.back()">返回</el-button>
        </div>
      </template>
      <el-descriptions v-if="detail" :column="3" border>
        <el-descriptions-item label="达人ID">{{ detail.escortId }}</el-descriptions-item>
        <el-descriptions-item label="昵称">{{ detail.nickname }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ detail.phone }}</el-descriptions-item>
        <el-descriptions-item label="性别">{{ detail.gender === 'male' ? '男' : '女' }}</el-descriptions-item>
        <el-descriptions-item label="年龄">{{ detail.age }}</el-descriptions-item>
        <el-descriptions-item label="达人等级">{{ detail.level }}</el-descriptions-item>
        <el-descriptions-item label="审核状态">{{ reviewStatusMap[detail.reviewStatus] }}</el-descriptions-item>
        <el-descriptions-item label="接单状态">{{ receivingStatusMap[detail.receivingStatus] }}</el-descriptions-item>
        <el-descriptions-item label="账号状态">{{ detail.accountStatus === 'active' ? '启用' : '禁用' }}</el-descriptions-item>
        <el-descriptions-item label="评分">{{ detail.rating }}</el-descriptions-item>
        <el-descriptions-item label="佣金余额">¥{{ detail.commissionBalance.toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="入驻时间">{{ detail.joinedAt }}</el-descriptions-item>
        <el-descriptions-item label="擅长品类" :span="3">
          <el-tag v-for="item in detail.categories" :key="item" class="tag-item" effect="plain">{{ item }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="技能标签" :span="3">
          <el-tag v-for="item in detail.skillTags" :key="item" class="tag-item" type="success" effect="plain">{{ item }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="接单权限" :span="3">
          <el-tag v-for="item in detail.permission" :key="item" class="tag-item" type="warning" effect="plain">{{ item }}</el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card v-if="detail" shadow="never">
      <template #header>入驻资料</template>
      <el-descriptions :column="1" border>
        <el-descriptions-item label="身份证材料">{{ detail.identityMaterial }}</el-descriptions-item>
        <el-descriptions-item label="技能证明">{{ detail.skillMaterial }}</el-descriptions-item>
        <el-descriptions-item label="真人认证材料">{{ detail.liveMaterial }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card v-if="detail" shadow="never">
      <template #header>接单记录</template>
      <el-table :data="detail.orders" border>
        <el-table-column prop="orderId" label="订单ID" />
        <el-table-column prop="userId" label="用户ID" />
        <el-table-column prop="amount" label="金额" />
        <el-table-column prop="status" label="状态" />
        <el-table-column prop="createdAt" label="创建时间" />
      </el-table>
    </el-card>

    <el-card v-if="detail" shadow="never">
      <template #header>评价记录</template>
      <el-table :data="detail.reviews" border>
        <el-table-column prop="reviewId" label="评价ID" />
        <el-table-column prop="score" label="评分" />
        <el-table-column prop="content" label="内容" />
        <el-table-column prop="createdAt" label="创建时间" />
      </el-table>
    </el-card>

    <el-card v-if="detail" shadow="never">
      <template #header>投诉记录</template>
      <el-table :data="detail.complaints" border empty-text="暂无投诉记录">
        <el-table-column prop="complaintId" label="投诉ID" />
        <el-table-column prop="content" label="内容" />
        <el-table-column prop="status" label="状态" />
        <el-table-column prop="createdAt" label="创建时间" />
      </el-table>
    </el-card>

    <el-card v-if="detail" shadow="never">
      <template #header>提现记录</template>
      <el-table :data="detail.withdrawals" border>
        <el-table-column prop="withdrawalId" label="提现ID" />
        <el-table-column prop="amount" label="金额" />
        <el-table-column prop="status" label="状态" />
        <el-table-column prop="createdAt" label="申请时间" />
      </el-table>
    </el-card>

    <el-card v-if="detail" shadow="never">
      <template #header>处罚记录</template>
      <el-table :data="detail.penalties" border empty-text="暂无处罚记录">
        <el-table-column prop="penaltyId" label="处罚ID" />
        <el-table-column prop="type" label="处罚类型" />
        <el-table-column prop="reason" label="原因" />
        <el-table-column prop="period" label="期限" />
        <el-table-column prop="createdAt" label="记录时间" />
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
