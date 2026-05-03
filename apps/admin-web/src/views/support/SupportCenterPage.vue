<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { computed, onMounted, ref } from 'vue';

import { fetchSupportOverview } from '@/api/support';
import type { SupportOverview } from '@/types/admin';

const loading = ref(false);
const activeTab = ref('tickets');
const keyword = ref('');
const overview = ref<SupportOverview | null>(null);

const ticketStats = computed(() => {
  const tickets = overview.value?.tickets ?? [];
  return [
    { label: '待分配工单', value: tickets.filter((item) => item.status === 'unassigned').length },
    { label: '处理中工单', value: tickets.filter((item) => item.status === 'processing').length },
    { label: '高优先级', value: tickets.filter((item) => ['high', 'urgent'].includes(item.priority)).length },
    { label: '在线会话', value: overview.value?.onlineChats.filter((item) => item.status !== 'ended').length ?? 0 },
  ];
});

const filteredSessions = computed(() => {
  const rows = overview.value?.sessions ?? [];
  const value = keyword.value.trim();
  if (!value) return rows;
  return rows.filter((item) => {
    return (
      item.userName.includes(value) ||
      item.agentName.includes(value) ||
      item.summary.includes(value) ||
      item.keywordTags.some((tag) => tag.includes(value))
    );
  });
});

const ticketCategoryLabels = {
  order: '订单问题',
  payment: '支付问题',
  complaint: '投诉纠纷',
  account: '账号问题',
  other: '其他',
};

const priorityLabels = {
  low: '低',
  medium: '中',
  high: '高',
  urgent: '紧急',
};

const ticketStatusLabels = {
  unassigned: '待分配',
  processing: '处理中',
  pending_user: '待用户补充',
  resolved: '已解决',
  closed: '已关闭',
};

const chatStatusLabels = {
  waiting: '等待接入',
  serving: '服务中',
  ended: '已结束',
};

const qualityStatusLabels = {
  unchecked: '未抽检',
  passed: '质检通过',
  flagged: '需复核',
};

function priorityType(priority: SupportOverview['tickets'][number]['priority']) {
  if (priority === 'urgent') return 'danger';
  if (priority === 'high') return 'warning';
  if (priority === 'medium') return 'primary';
  return 'info';
}

function ticketCategoryLabel(category: SupportOverview['tickets'][number]['category']) {
  return ticketCategoryLabels[category];
}

function priorityLabel(priority: SupportOverview['tickets'][number]['priority']) {
  return priorityLabels[priority];
}

function ticketStatusLabel(status: SupportOverview['tickets'][number]['status']) {
  return ticketStatusLabels[status];
}

function ticketStatusType(status: SupportOverview['tickets'][number]['status']) {
  if (status === 'processing') return 'warning';
  if (status === 'resolved' || status === 'closed') return 'success';
  if (status === 'unassigned') return 'danger';
  return 'info';
}

function chatStatusLabel(status: SupportOverview['onlineChats'][number]['status']) {
  return chatStatusLabels[status];
}

function chatStatusType(status: SupportOverview['onlineChats'][number]['status']) {
  if (status === 'waiting') return 'danger';
  if (status === 'serving') return 'success';
  return 'info';
}

function qualityStatusLabel(status: SupportOverview['sessions'][number]['qualityStatus']) {
  return qualityStatusLabels[status];
}

function qualityStatusType(status: SupportOverview['sessions'][number]['qualityStatus']) {
  if (status === 'flagged') return 'danger';
  if (status === 'passed') return 'success';
  return 'info';
}

function formatRate(value: number) {
  return `${Math.round(value * 100)}%`;
}

async function load() {
  loading.value = true;
  try {
    overview.value = await fetchSupportOverview();
  } finally {
    loading.value = false;
  }
}

function showAction(name: string) {
  ElMessage.success(`${name}操作已记录`);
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
          <span>客服与工单</span>
          <el-button type="primary" @click="load">刷新数据</el-button>
        </div>
      </template>
      <div class="metric-grid">
        <div v-for="item in ticketStats" :key="item.label" class="metric-card">
          <span>{{ item.label }}</span>
          <strong>{{ item.value }}</strong>
        </div>
      </div>
    </el-card>

    <el-card shadow="never">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="工单系统" name="tickets">
          <el-table :data="overview?.tickets ?? []" border>
            <el-table-column prop="ticketId" label="工单ID" width="120" />
            <el-table-column prop="title" label="工单标题" min-width="180" />
            <el-table-column label="分类" width="110">
              <template #default="{ row }">{{ ticketCategoryLabel(row.category) }}</template>
            </el-table-column>
            <el-table-column label="优先级" width="90">
              <template #default="{ row }">
                <el-tag :type="priorityType(row.priority)">{{ priorityLabel(row.priority) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="120">
              <template #default="{ row }">
                <el-tag :type="ticketStatusType(row.status)">{{ ticketStatusLabel(row.status) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="assignee" label="处理客服" width="120" />
            <el-table-column prop="lastUpdatedAt" label="更新时间" width="170" />
            <el-table-column label="操作" width="170">
              <template #default>
                <el-button link type="primary" @click="showAction('分配工单')">分配</el-button>
                <el-button link type="primary" @click="showAction('处理工单')">处理</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="在线客服" name="chats">
          <el-table :data="overview?.onlineChats ?? []" border>
            <el-table-column prop="chatId" label="会话ID" width="120" />
            <el-table-column prop="userName" label="用户" width="120" />
            <el-table-column prop="source" label="来源" width="120" />
            <el-table-column label="状态" width="120">
              <template #default="{ row }">
                <el-tag :type="chatStatusType(row.status)">{{ chatStatusLabel(row.status) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="assignee" label="接入客服" width="120" />
            <el-table-column label="等待时长" width="110">
              <template #default="{ row }">{{ row.waitSeconds }}秒</template>
            </el-table-column>
            <el-table-column prop="latestMessage" label="最新消息" min-width="220" />
            <el-table-column label="操作" width="140">
              <template #default>
                <el-button link type="primary" @click="showAction('接入IM会话')">接入</el-button>
                <el-button link type="primary" @click="showAction('转工单')">转工单</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="常见问题FAQ" name="faq">
          <el-table :data="overview?.faqs ?? []" border>
            <el-table-column prop="category" label="分类" width="120" />
            <el-table-column prop="question" label="问题" min-width="190" />
            <el-table-column prop="answer" label="答案/知识库内容" min-width="300" />
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.enabled ? 'success' : 'info'">{{ row.enabled ? '启用' : '停用' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="hitCount" label="命中次数" width="110" />
            <el-table-column prop="updatedAt" label="更新时间" width="170" />
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="客服绩效" name="performance">
          <el-table :data="overview?.performance ?? []" border>
            <el-table-column prop="agentName" label="客服" />
            <el-table-column prop="handledTickets" label="处理工单" />
            <el-table-column label="平均响应">
              <template #default="{ row }">{{ row.averageResponseSeconds }}秒</template>
            </el-table-column>
            <el-table-column label="解决率">
              <template #default="{ row }">{{ formatRate(row.resolutionRate) }}</template>
            </el-table-column>
            <el-table-column label="满意度">
              <template #default="{ row }">{{ row.satisfactionScore }} / 5</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="会话记录" name="sessions">
          <div class="toolbar">
            <el-input
              v-model="keyword"
              clearable
              placeholder="按用户、客服、关键词、摘要检索"
              class="search-input"
            />
            <el-button type="primary" plain @click="showAction('质检抽查')">发起质检抽查</el-button>
          </div>
          <el-table :data="filteredSessions" border>
            <el-table-column prop="sessionId" label="会话ID" width="120" />
            <el-table-column prop="userName" label="用户" width="120" />
            <el-table-column prop="agentName" label="客服" width="120" />
            <el-table-column prop="channel" label="渠道" width="100" />
            <el-table-column label="关键词">
              <template #default="{ row }">
                <el-space wrap>
                  <el-tag v-for="tag in row.keywordTags" :key="tag" effect="plain">{{ tag }}</el-tag>
                </el-space>
              </template>
            </el-table-column>
            <el-table-column label="质检状态" width="120">
              <template #default="{ row }">
                <el-tag :type="qualityStatusType(row.qualityStatus)">
                  {{ qualityStatusLabel(row.qualityStatus) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="summary" label="会话摘要" min-width="260" />
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<style scoped>
.page-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card-header,
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-header {
  font-weight: 600;
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.metric-card {
  min-height: 92px;
  padding: 18px;
  border: 1px solid var(--hp-border);
  border-radius: 10px;
  background: #fff;
}

.metric-card span {
  color: var(--hp-text-tertiary);
  font-size: 13px;
}

.metric-card strong {
  display: block;
  margin-top: 10px;
  color: var(--hp-text-primary);
  font-size: 26px;
}

.toolbar {
  margin-bottom: 14px;
}

.search-input {
  max-width: 360px;
}

@media (max-width: 900px) {
  .metric-grid {
    grid-template-columns: 1fr;
  }
}
</style>
