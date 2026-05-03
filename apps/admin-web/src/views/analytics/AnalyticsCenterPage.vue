<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';

import { fetchAnalyticsOverview } from '@/api/analytics';
import type { AnalyticsOverview } from '@/types/admin';

const loading = ref(false);
const activeTab = ref('users');
const overview = ref<AnalyticsOverview | null>(null);
const reportConfig = reactive({
  dimensions: ['日期', '城市'],
  metrics: ['订单量', 'GMV'],
  format: 'Excel',
});

const realtimeCards = computed(() => {
  const data = overview.value?.realtime;
  return [
    { label: '注册用户', value: data?.registeredUsers ?? 0, suffix: '' },
    { label: '活跃用户', value: data?.activeUsers ?? 0, suffix: '' },
    { label: '订单量', value: data?.orderCount ?? 0, suffix: '' },
    { label: 'GMV', value: data?.gmv ?? 0, suffix: '元' },
    { label: '在线陪玩师数', value: data?.onlineEscorts ?? 0, suffix: '' },
  ];
});

const maxDemand = computed(() => Math.max(...(overview.value?.heatmap.map((item) => item.demand) ?? [1])));
const maxSupply = computed(() => Math.max(...(overview.value?.heatmap.map((item) => item.supply) ?? [1])));

const heatTypeMap = {
  low: 'info',
  medium: 'warning',
  high: 'danger',
} as const;

function getHeatTagType(heat: AnalyticsOverview['heatmap'][number]['heat']) {
  return heatTypeMap[heat];
}

function getHeatLabel(heat: AnalyticsOverview['heatmap'][number]['heat']) {
  return heat === 'high' ? '高' : heat === 'medium' ? '中' : '低';
}

function formatNumber(value: number) {
  return value.toLocaleString();
}

async function load() {
  loading.value = true;
  try {
    overview.value = await fetchAnalyticsOverview();
  } finally {
    loading.value = false;
  }
}

function exportReport() {
  ElMessage.success(`已生成${reportConfig.format}报表：${reportConfig.dimensions.join('/')} x ${reportConfig.metrics.join('/')}`);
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
          <span>数据大盘</span>
          <el-button type="primary" @click="load">刷新实时数据</el-button>
        </div>
      </template>
      <div class="metric-grid">
        <div v-for="item in realtimeCards" :key="item.label" class="metric-card">
          <div class="metric-label">{{ item.label }}</div>
          <div class="metric-value">{{ formatNumber(item.value) }}<span>{{ item.suffix }}</span></div>
        </div>
      </div>
    </el-card>

    <el-card shadow="never">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="用户分析" name="users">
          <el-row :gutter="16">
            <el-col :span="14">
              <el-card shadow="never">
                <template #header>用户增长趋势 / 留存率 / LTV</template>
                <el-table :data="overview?.userGrowth ?? []" border>
                  <el-table-column prop="date" label="日期" width="100" />
                  <el-table-column prop="newUsers" label="新增用户" />
                  <el-table-column prop="activeUsers" label="活跃用户" />
                  <el-table-column label="留存率">
                    <template #default="{ row }">{{ Math.round(row.retentionRate * 100) }}%</template>
                  </el-table-column>
                  <el-table-column label="LTV">
                    <template #default="{ row }">¥{{ row.ltv }}</template>
                  </el-table-column>
                </el-table>
              </el-card>
            </el-col>
            <el-col :span="10">
              <el-card shadow="never">
                <template #header>地域分布</template>
                <div v-for="item in overview?.userRegions ?? []" :key="item.region" class="progress-row">
                  <div class="progress-title"><span>{{ item.region }}</span><span>{{ item.users }}人</span></div>
                  <el-progress :percentage="Math.round(item.percentage * 100)" />
                </div>
              </el-card>
              <el-card shadow="never" class="mt">
                <template #header>设备分布</template>
                <div v-for="item in overview?.deviceDistribution ?? []" :key="item.device" class="progress-row">
                  <div class="progress-title"><span>{{ item.device }}</span><span>{{ Math.round(item.percentage * 100) }}%</span></div>
                  <el-progress :percentage="Math.round(item.percentage * 100)" />
                </div>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>

        <el-tab-pane label="达人分析" name="escorts">
          <el-row :gutter="16">
            <el-col :span="15">
              <el-card shadow="never">
                <template #header>达人增长 / 活跃陪玩师 / 人均接单量</template>
                <el-table :data="overview?.escortAnalysis ?? []" border>
                  <el-table-column prop="date" label="日期" />
                  <el-table-column prop="newEscorts" label="新增达人" />
                  <el-table-column prop="activeEscorts" label="活跃陪玩师数" />
                  <el-table-column prop="avgOrders" label="人均接单量" />
                  <el-table-column label="人均收入">
                    <template #default="{ row }">¥{{ row.avgIncome }}</template>
                  </el-table-column>
                </el-table>
              </el-card>
            </el-col>
            <el-col :span="9">
              <el-card shadow="never">
                <template #header>收入分布</template>
                <div v-for="item in overview?.incomeDistribution ?? []" :key="item.range" class="progress-row">
                  <div class="progress-title"><span>{{ item.range }}</span><span>{{ item.count }}人</span></div>
                  <el-progress :percentage="Math.min(100, Math.round(item.count / 2))" />
                </div>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>

        <el-tab-pane label="转化漏斗" name="funnel">
          <el-card shadow="never">
            <template #header>浏览 → 下单 → 支付 → 完成</template>
            <div class="funnel">
              <div v-for="item in overview?.funnel ?? []" :key="item.step" class="funnel-step">
                <div class="funnel-count">{{ formatNumber(item.count) }}</div>
                <div class="funnel-label">{{ item.label }}</div>
                <el-progress :percentage="Math.round(item.conversionRate * 100)" />
              </div>
            </div>
          </el-card>
        </el-tab-pane>

        <el-tab-pane label="热力地图" name="heatmap">
          <el-card shadow="never">
            <template #header>同城区域需求热度和服务供给分布</template>
            <el-table :data="overview?.heatmap ?? []" border>
              <el-table-column prop="region" label="区域" width="160" />
              <el-table-column label="需求热度">
                <template #default="{ row }">
                  <el-progress :percentage="Math.round((row.demand / maxDemand) * 100)" />
                </template>
              </el-table-column>
              <el-table-column label="服务供给">
                <template #default="{ row }">
                  <el-progress :percentage="Math.round((row.supply / maxSupply) * 100)" status="success" />
                </template>
              </el-table-column>
              <el-table-column label="热度等级" width="120">
                <template #default="{ row }">
                  <el-tag :type="getHeatTagType(row.heat)">{{ getHeatLabel(row.heat) }}</el-tag>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-tab-pane>

        <el-tab-pane label="自定义报表" name="reports">
          <el-card shadow="never">
            <template #header>拖拽式报表配置</template>
            <el-form label-width="96px" class="report-form">
              <el-form-item label="报表维度">
                <el-checkbox-group v-model="reportConfig.dimensions">
                  <el-checkbox v-for="item in overview?.reportDimensions ?? []" :key="item" :label="item" :value="item" />
                </el-checkbox-group>
              </el-form-item>
              <el-form-item label="统计指标">
                <el-checkbox-group v-model="reportConfig.metrics">
                  <el-checkbox v-for="item in overview?.reportMetrics ?? []" :key="item" :label="item" :value="item" />
                </el-checkbox-group>
              </el-form-item>
              <el-form-item label="导出格式">
                <el-radio-group v-model="reportConfig.format">
                  <el-radio label="Excel" value="Excel">Excel</el-radio>
                  <el-radio label="PDF" value="PDF">PDF</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item label=" ">
                <el-button type="primary" @click="exportReport">导出{{ reportConfig.format }}</el-button>
              </el-form-item>
            </el-form>
          </el-card>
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
.progress-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-header {
  font-weight: 600;
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 16px;
}

.metric-card {
  min-height: 108px;
  padding: 18px;
  border: 1px solid var(--hp-border);
  border-radius: 10px;
  background: #fff;
}

.metric-label {
  color: var(--hp-text-tertiary);
  font-size: 12px;
}

.metric-value {
  margin-top: 12px;
  font-size: 26px;
  font-weight: 800;
  color: var(--hp-text-primary);
}

.metric-value span {
  margin-left: 4px;
  font-size: 12px;
  color: var(--hp-text-tertiary);
}

.progress-row {
  margin-bottom: 16px;
}

.progress-title {
  margin-bottom: 6px;
  font-size: 13px;
}

.mt {
  margin-top: 16px;
}

.funnel {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.funnel-step {
  padding: 18px;
  border: 1px solid var(--hp-border);
  border-radius: 10px;
}

.funnel-count {
  font-size: 24px;
  font-weight: 800;
}

.funnel-label {
  margin: 8px 0 12px;
  color: var(--hp-text-secondary);
}

.report-form {
  max-width: 900px;
}

@media (max-width: 1200px) {
  .metric-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .metric-grid,
  .funnel {
    grid-template-columns: 1fr;
  }
}
</style>
