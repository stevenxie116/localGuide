<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { computed, onMounted, ref } from 'vue';

import { fetchSystemConfigOverview } from '@/api/system';
import type { SystemConfigOverview } from '@/types/admin';

const loading = ref(false);
const overview = ref<SystemConfigOverview | null>(null);

const baseRows = computed(() => {
  const base = overview.value?.baseParameters;
  if (!base) return [];
  return [
    { label: '平台名称', value: base.platformName },
    { label: '客服电话', value: base.customerServicePhone },
    { label: '默认抽成比例', value: `${Math.round(base.defaultCommissionRate * 100)}%` },
    { label: '最低提现金额', value: `¥${base.minimumWithdrawalAmount}` },
    { label: '提现人工审核阈值', value: `¥${base.withdrawalReviewThreshold}` },
    { label: '订单自动取消时间', value: `${base.orderAutoCancelMinutes}分钟` },
  ];
});

function statusType(status: 'enabled' | 'disabled' | 'published' | 'draft') {
  if (status === 'enabled' || status === 'published') return 'success';
  if (status === 'draft') return 'warning';
  return 'info';
}

function statusLabel(status: 'enabled' | 'disabled' | 'published' | 'draft') {
  const labels = {
    enabled: '启用',
    disabled: '停用',
    published: '已发布',
    draft: '草稿',
  };
  return labels[status];
}

async function load() {
  loading.value = true;
  try {
    overview.value = await fetchSystemConfigOverview();
  } finally {
    loading.value = false;
  }
}

function mockSave(section: string) {
  ElMessage.success(`${section}配置已保存`);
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
          <span>系统配置</span>
          <el-button type="primary" @click="load">刷新配置</el-button>
        </div>
      </template>
      <el-row :gutter="16">
        <el-col v-for="item in baseRows" :key="item.label" :span="8">
          <div class="base-item">
            <span>{{ item.label }}</span>
            <strong>{{ item.value }}</strong>
          </div>
        </el-col>
      </el-row>
      <div class="section-actions">
        <el-button type="primary" plain @click="mockSave('基础参数')">保存基础参数</el-button>
      </div>
    </el-card>

    <el-card shadow="never">
      <el-tabs>
        <el-tab-pane label="城市区域管理">
          <el-table :data="overview?.cityAreas ?? []" border>
            <el-table-column prop="cityName" label="服务城市" width="140" />
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.enabled ? 'success' : 'info'">{{ row.enabled ? '已开通' : '已关闭' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="区域划分">
              <template #default="{ row }">
                <el-space wrap>
                  <el-tag
                    v-for="area in row.areas"
                    :key="area.areaName"
                    :type="area.enabled ? 'success' : 'info'"
                    effect="plain"
                  >
                    {{ area.areaName }}
                  </el-tag>
                </el-space>
              </template>
            </el-table-column>
            <el-table-column label="热门地点标签">
              <template #default="{ row }">
                <el-space wrap>
                  <el-tag v-for="tag in row.hotPlaceTags" :key="tag" type="warning" effect="plain">{{ tag }}</el-tag>
                </el-space>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="160">
              <template #default>
                <el-button link type="primary">编辑区域</el-button>
                <el-button link type="primary">切换状态</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="服务类目管理">
          <div class="category-grid">
            <el-card
              v-for="category in overview?.serviceCategories ?? []"
              :key="category.categoryId"
              shadow="never"
              class="category-card"
            >
              <template #header>
                <div class="card-header">
                  <span>{{ category.name }}</span>
                  <el-tag :type="statusType(category.status)">{{ statusLabel(category.status) }}</el-tag>
                </div>
              </template>
              <div class="meta-line">图标：{{ category.icon }} / 排序：{{ category.sort }}</div>
              <el-table :data="category.children" size="small" border>
                <el-table-column prop="name" label="二级类目" />
                <el-table-column prop="icon" label="图标" />
                <el-table-column prop="sort" label="排序" width="80" />
                <el-table-column label="状态" width="90">
                  <template #default="{ row }">
                    <el-tag :type="statusType(row.status)">{{ statusLabel(row.status) }}</el-tag>
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </div>
        </el-tab-pane>

        <el-tab-pane label="技能标签库">
          <div class="tag-library">
            <div v-for="group in overview?.skillTags ?? []" :key="group.group" class="tag-group">
              <h3>{{ group.group }}</h3>
              <el-space wrap>
                <el-tag v-for="tag in group.tags" :key="tag" size="large">{{ tag }}</el-tag>
              </el-space>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="价格策略配置">
          <el-table :data="overview?.priceStrategies ?? []" border>
            <el-table-column prop="name" label="策略名称" />
            <el-table-column prop="timeRange" label="适用时段" />
            <el-table-column label="价格系数">
              <template #default="{ row }">x{{ row.coefficient }}</template>
            </el-table-column>
            <el-table-column label="最低限价">
              <template #default="{ row }">¥{{ row.minimumPrice }}</template>
            </el-table-column>
            <el-table-column label="最高限价">
              <template #default="{ row }">¥{{ row.maximumPrice }}</template>
            </el-table-column>
            <el-table-column label="状态">
              <template #default="{ row }">
                <el-tag :type="statusType(row.status)">{{ statusLabel(row.status) }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="协议模板管理">
          <el-table :data="overview?.agreementTemplates ?? []" border>
            <el-table-column prop="name" label="协议名称" width="180" />
            <el-table-column prop="version" label="版本" width="100" />
            <el-table-column prop="summary" label="说明" />
            <el-table-column prop="updatedAt" label="更新时间" width="170" />
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="statusType(row.status)">{{ statusLabel(row.status) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="130">
              <template #default>
                <el-button link type="primary">编辑模板</el-button>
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

.base-item {
  min-height: 76px;
  padding: 16px;
  border: 1px solid var(--hp-border);
  border-radius: 10px;
  background: #fff;
}

.base-item span,
.meta-line {
  color: var(--hp-text-tertiary);
  font-size: 13px;
}

.base-item strong {
  display: block;
  margin-top: 10px;
  color: var(--hp-text-primary);
  font-size: 20px;
}

.section-actions {
  margin-top: 16px;
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.category-card {
  min-width: 0;
}

.meta-line {
  margin-bottom: 12px;
}

.tag-library {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.tag-group {
  padding: 18px;
  border: 1px solid var(--hp-border);
  border-radius: 10px;
  background: #fff;
}

.tag-group h3 {
  margin: 0 0 14px;
  font-size: 15px;
}

@media (max-width: 1200px) {
  .category-grid,
  .tag-library {
    grid-template-columns: 1fr;
  }
}
</style>
