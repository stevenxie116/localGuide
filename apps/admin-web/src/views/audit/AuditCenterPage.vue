<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';

import {
  fetchAuditRules,
  fetchChatAlerts,
  fetchMediaAudits,
  fetchReportCases,
  fetchReviewAudits,
  fetchTextAudits,
} from '@/api/audit';
import type {
  AuditDecision,
  AuditRuleConfig,
  ChatMonitorItem,
  MediaAuditItem,
  ReportCase,
  ReviewAuditItem,
  TextAuditItem,
} from '@/types/admin';

const loading = ref(false);
const activeTab = ref('media');
const mediaRows = ref<MediaAuditItem[]>([]);
const textRows = ref<TextAuditItem[]>([]);
const chatRows = ref<ChatMonitorItem[]>([]);
const reviewRows = ref<ReviewAuditItem[]>([]);
const reportRows = ref<ReportCase[]>([]);
const ruleRows = ref<AuditRuleConfig[]>([]);
const reportFilters = reactive({ category: '', status: '' });

const statusMap: Record<string, string> = {
  pending: '待复审',
  approved: '通过',
  rejected: '驳回',
  blocked: '已拦截',
  unhandled: '未处理',
  processing: '处理中',
  handled: '已处理',
  resolved: '已完成',
};

const riskMap: Record<string, string> = {
  low: '低风险',
  medium: '中风险',
  high: '高风险',
};

const categoryMap: Record<string, string> = {
  harassment: '骚扰',
  fraud: '诈骗',
  pornographic: '色情',
  service_mismatch: '服务不符',
};

const reviewRiskMap: Record<string, string> = {
  malicious_bad_review: '恶意差评',
  advertising: '广告',
  pornographic: '色情内容',
  normal: '正常',
};

const pendingTotal = computed(() => {
  return (
    mediaRows.value.filter((item) => item.status === 'pending').length +
    textRows.value.filter((item) => item.status === 'pending').length +
    chatRows.value.filter((item) => item.status === 'unhandled').length +
    reviewRows.value.filter((item) => item.status === 'pending').length +
    reportRows.value.filter((item) => item.status === 'pending').length
  );
});

async function load() {
  loading.value = true;
  try {
    const [media, texts, chats, reviews, reports, rules] = await Promise.all([
      fetchMediaAudits(),
      fetchTextAudits(),
      fetchChatAlerts(),
      fetchReviewAudits(),
      fetchReportCases(reportFilters),
      fetchAuditRules(),
    ]);
    mediaRows.value = media;
    textRows.value = texts;
    chatRows.value = chats;
    reviewRows.value = reviews;
    reportRows.value = reports;
    ruleRows.value = rules;
  } finally {
    loading.value = false;
  }
}

function decide(row: { status: AuditDecision; reason?: string }, status: AuditDecision, reason = '') {
  row.status = status;
  if ('reason' in row) row.reason = reason;
  ElMessage.success(status === 'approved' ? '已审核通过' : status === 'blocked' ? '已拦截内容' : '已驳回内容');
}

function handleChat(row: ChatMonitorItem) {
  row.status = 'handled';
  ElMessage.success('聊天报警已标记处理');
}

function handleReport(row: ReportCase, result: string) {
  row.status = 'resolved';
  row.result = result;
  ElMessage.success('举报处理结果已记录');
}

function toggleRule(row: AuditRuleConfig) {
  row.enabled = !row.enabled;
  row.updatedAt = new Date().toLocaleString();
  ElMessage.success(row.enabled ? '审核规则已启用' : '审核规则已停用');
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="page-stack" v-loading="loading">
    <el-row :gutter="16">
      <el-col :span="6">
        <el-card shadow="never" class="metric">
          <div class="metric-value">{{ pendingTotal }}</div>
          <div class="metric-label">待处理风险</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="never" class="metric">
          <div class="metric-value">{{ chatRows.length }}</div>
          <div class="metric-label">实时聊天报警</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="never" class="metric">
          <div class="metric-value">{{ reportRows.length }}</div>
          <div class="metric-label">举报处理中心</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="never" class="metric">
          <div class="metric-value">{{ ruleRows.filter((item) => item.enabled).length }}</div>
          <div class="metric-label">启用审核规则</div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>审核管理</span>
          <el-button type="primary" @click="load">刷新</el-button>
        </div>
      </template>

      <el-tabs v-model="activeTab">
        <el-tab-pane label="头像/相册审核" name="media">
          <el-table :data="mediaRows" border>
            <el-table-column prop="auditId" label="审核ID" width="120" />
            <el-table-column label="对象" width="150">
              <template #default="{ row }">{{ row.userRole === 'user' ? '用户' : '陪玩师' }} {{ row.userId }}</template>
            </el-table-column>
            <el-table-column label="类型" width="110">
              <template #default="{ row }">{{ row.uploadType === 'avatar' ? '头像' : '相册' }}</template>
            </el-table-column>
            <el-table-column prop="imageUrl" label="图片地址" min-width="220" />
            <el-table-column label="AI初筛" min-width="220">
              <template #default="{ row }">
                <el-tag :type="row.aiRiskLevel === 'high' ? 'danger' : row.aiRiskLevel === 'medium' ? 'warning' : 'success'">
                  {{ riskMap[row.aiRiskLevel] }}
                </el-tag>
                <span class="table-note">{{ row.aiSuggestion }}</span>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100">
              <template #default="{ row }">{{ statusMap[row.status] }}</template>
            </el-table-column>
            <el-table-column label="操作" width="180">
              <template #default="{ row }">
                <el-button link type="primary" @click="decide(row, 'approved')">通过</el-button>
                <el-button link type="danger" @click="decide(row, 'blocked', '人工复审拦截')">拦截</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="资料文本审核" name="text">
          <el-table :data="textRows" border>
            <el-table-column prop="auditId" label="审核ID" width="120" />
            <el-table-column prop="ownerId" label="对象ID" width="120" />
            <el-table-column prop="targetType" label="资料类型" width="140" />
            <el-table-column prop="content" label="文本内容" />
            <el-table-column label="命中词" width="180">
              <template #default="{ row }">
                <el-tag v-for="word in row.hitWords" :key="word" class="tag-item" type="danger" effect="plain">{{ word }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="riskType" label="风险类型" width="160" />
            <el-table-column label="操作" width="180">
              <template #default="{ row }">
                <el-button link type="primary" @click="decide(row, 'approved')">通过</el-button>
                <el-button link type="danger" @click="decide(row, 'rejected')">驳回</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="实时聊天监控" name="chat">
          <el-table :data="chatRows" border>
            <el-table-column prop="alertId" label="报警ID" width="120" />
            <el-table-column prop="orderId" label="订单ID" width="120" />
            <el-table-column prop="message" label="聊天内容" />
            <el-table-column label="敏感词" width="180">
              <template #default="{ row }">
                <el-tag v-for="word in row.hitWords" :key="word" class="tag-item" type="danger">{{ word }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="风险等级" width="120">
              <template #default="{ row }">{{ riskMap[row.riskLevel] }}</template>
            </el-table-column>
            <el-table-column label="状态" width="100">
              <template #default="{ row }">{{ statusMap[row.status] }}</template>
            </el-table-column>
            <el-table-column label="操作" width="120">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleChat(row)">标记处理</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="评价内容审核" name="review">
          <el-table :data="reviewRows" border>
            <el-table-column prop="reviewId" label="评价ID" width="120" />
            <el-table-column prop="orderId" label="订单ID" width="120" />
            <el-table-column prop="score" label="评分" width="80" />
            <el-table-column prop="content" label="评价内容" />
            <el-table-column label="风险类型" width="140">
              <template #default="{ row }">{{ reviewRiskMap[row.riskType] }}</template>
            </el-table-column>
            <el-table-column label="操作" width="180">
              <template #default="{ row }">
                <el-button link type="primary" @click="decide(row, 'approved')">通过</el-button>
                <el-button link type="danger" @click="decide(row, 'blocked')">过滤</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="举报处理中心" name="report">
          <el-form :model="reportFilters" inline class="inline-filter">
            <el-form-item label="举报分类">
              <el-select v-model="reportFilters.category" clearable placeholder="全部" @change="load">
                <el-option v-for="(label, value) in categoryMap" :key="value" :label="label" :value="value" />
              </el-select>
            </el-form-item>
            <el-form-item label="处理状态">
              <el-select v-model="reportFilters.status" clearable placeholder="全部" @change="load">
                <el-option label="待处理" value="pending" />
                <el-option label="处理中" value="processing" />
                <el-option label="已完成" value="resolved" />
              </el-select>
            </el-form-item>
          </el-form>
          <el-table :data="reportRows" border>
            <el-table-column prop="reportId" label="举报ID" width="120" />
            <el-table-column label="分类" width="120">
              <template #default="{ row }">{{ categoryMap[row.category] }}</template>
            </el-table-column>
            <el-table-column prop="reporterId" label="举报人" width="120" />
            <el-table-column prop="targetId" label="被举报对象" width="120" />
            <el-table-column prop="content" label="举报内容" />
            <el-table-column prop="result" label="处理结果" />
            <el-table-column label="操作" width="150">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleReport(row, '已完成核查并记录处理结果')">记录结果</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="审核规则配置" name="rules">
          <el-table :data="ruleRows" border>
            <el-table-column prop="name" label="规则名称" width="160" />
            <el-table-column prop="type" label="规则类型" width="150" />
            <el-table-column prop="value" label="配置内容" />
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.enabled ? 'success' : 'info'">{{ row.enabled ? '启用' : '停用' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="updatedAt" label="更新时间" width="180" />
            <el-table-column label="操作" width="120">
              <template #default="{ row }">
                <el-button link type="primary" @click="toggleRule(row)">{{ row.enabled ? '停用' : '启用' }}</el-button>
              </template>
            </el-table-column>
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

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 600;
}

.metric {
  min-height: 112px;
}

.metric-value {
  font-size: 30px;
  font-weight: 800;
  color: var(--hp-text-primary);
}

.metric-label,
.table-note {
  color: var(--hp-text-tertiary);
  font-size: 12px;
}

.table-note {
  display: block;
  margin-top: 6px;
}

.tag-item {
  margin: 2px 4px 2px 0;
}

.inline-filter {
  margin-bottom: 12px;
}
</style>
