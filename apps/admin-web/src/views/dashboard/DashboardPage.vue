<script setup lang="ts">
import { onMounted, ref } from 'vue';

import { fetchDashboardOverview } from '@/api/dashboard';
import type { DashboardOverview } from '@/types/dashboard';

const loading = ref(true);
const overview = ref<DashboardOverview | null>(null);

async function loadOverview() {
  loading.value = true;
  try {
    overview.value = await fetchDashboardOverview();
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  void loadOverview();
});
</script>

<template>
  <div class="dashboard-page">
    <!-- 英雄横幅 -->
    <div class="hero-banner">
      <div class="hero-content">
        <h1 class="hero-title">数据看板</h1>
        <p class="hero-desc">helpplay 地陪服务平台运营概览</p>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-bar bar-blue"></div>
        <div class="stat-body">
          <div class="stat-label">总用户数</div>
          <div class="stat-value">{{ loading ? '--' : overview?.totalUsers ?? 0 }}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-bar bar-amber"></div>
        <div class="stat-body">
          <div class="stat-label">总地陪数</div>
          <div class="stat-value">{{ loading ? '--' : overview?.totalEscorts ?? 0 }}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-bar bar-green"></div>
        <div class="stat-body">
          <div class="stat-label">总订单数</div>
          <div class="stat-value">{{ loading ? '--' : overview?.totalOrders ?? 0 }}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-bar bar-blue"></div>
        <div class="stat-body">
          <div class="stat-label">待审核地陪</div>
          <div class="stat-value">
            {{ loading ? '--' : overview?.pendingEscortReviews ?? 0 }}
          </div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-bar bar-amber"></div>
        <div class="stat-body">
          <div class="stat-label">待处理投诉</div>
          <div class="stat-value">
            {{ loading ? '--' : overview?.pendingComplaints ?? 0 }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dashboard-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* ── 英雄横幅 ── */
.hero-banner {
  background: linear-gradient(135deg, #0b2340 0%, #123a68 52%, #0f4c81 100%);
  border-radius: var(--hp-radius-lg, 12px);
  padding: 32px 36px;
  color: #fff;
  position: relative;
  overflow: hidden;
  box-shadow: 0 18px 48px rgba(15, 76, 129, 0.18);
}

.hero-banner::before {
  content: '';
  position: absolute;
  top: -40%;
  right: -10%;
  width: 320px;
  height: 320px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(232, 160, 32, 0.1) 0%, transparent 70%);
  pointer-events: none;
}

.hero-content {
  position: relative;
  z-index: 1;
}

.hero-title {
  font-size: 28px;
  font-weight: 800;
  margin: 0 0 6px;
  letter-spacing: 0.3px;
}

.hero-desc {
  font-size: 14px;
  margin: 0;
  opacity: 0.7;
}

/* ── 统计卡片网格 ── */
.stat-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
}

@media (max-width: 1200px) {
  .stat-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

.stat-card {
  background: var(--hp-card-bg, #fff);
  border: 1px solid var(--hp-border, #e8ecf2);
  border-radius: var(--hp-radius-lg, 12px);
  padding: 20px 24px;
  position: relative;
  overflow: hidden;
  transition:
    transform var(--hp-duration-fast, 200ms) var(--hp-ease, ease),
    box-shadow var(--hp-duration-fast, 200ms) var(--hp-ease, ease);
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.stat-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
}

.bar-blue {
  background: #0f4c81;
}

.bar-amber {
  background: #e8a020;
}

.bar-green {
  background: #1a7a4a;
}

.stat-body {
  padding-top: 8px;
}

.stat-label {
  font-size: 12px;
  color: var(--hp-text-tertiary, #8a96aa);
  font-weight: 500;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: var(--hp-text-primary, #1e2533);
  font-variant-numeric: tabular-nums;
}
</style>
