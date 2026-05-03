<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';

import { fetchBusinessDashboardOverview } from '@/api/dashboard';
import type { BusinessDashboardOverview } from '@/types/dashboard';

const loading = ref(true);
const overview = ref<BusinessDashboardOverview | null>(null);

const metricIconMap = {
  sales: '¥',
  orders: '▤',
  talents: '☄',
  users: '●',
  distribution: '⌯',
  agents: '♛',
};

const maxTrendPeople = computed(() => {
  const rows = overview.value?.comprehensiveTrend ?? [];
  return Math.max(1, ...rows.flatMap((item) => [item.users, item.talents * 10, item.distributors * 10]));
});

const salesPoints = computed(() => {
  const rows = overview.value?.salesTrend ?? [];
  const max = Math.max(1, ...rows.map((item) => item.amount));
  const min = Math.min(...rows.map((item) => item.amount));
  const range = Math.max(1, max - min);
  return rows
    .map((item, index) => {
      const x = rows.length <= 1 ? 0 : (index / (rows.length - 1)) * 100;
      const y = 92 - ((item.amount - min) / range) * 74;
      return `${x},${y}`;
    })
    .join(' ');
});

const serviceTotal = computed(() =>
  (overview.value?.serviceStats ?? []).reduce((total, item) => total + item.value, 0),
);

const maxOrders = computed(() => Math.max(1, ...(overview.value?.orderStats.map((item) => item.count) ?? [1])));

async function loadOverview() {
  loading.value = true;
  try {
    overview.value = await fetchBusinessDashboardOverview();
  } finally {
    loading.value = false;
  }
}

function formatNumber(value: number) {
  return value.toLocaleString();
}

function barHeight(value: number, scale = maxTrendPeople.value) {
  return `${Math.max(4, (value / scale) * 78)}%`;
}

function pieStyle(index: number, value: number) {
  const stats = overview.value?.serviceStats ?? [];
  const total = serviceTotal.value || 1;
  const start = stats.slice(0, index).reduce((sum, item) => sum + item.value, 0);
  const rotate = (start / total) * 360;
  const angle = (value / total) * 360;
  return {
    transform: `rotate(${rotate}deg)`,
    background: `conic-gradient(${stats[index]?.color ?? '#5a78d2'} 0deg ${angle}deg, transparent ${angle}deg 360deg)`,
  };
}

onMounted(() => {
  void loadOverview();
});
</script>

<template>
  <div class="business-dashboard" v-loading="loading">
    <div class="hero-banner">
      <div class="hero-content">
        <h1 class="hero-title">业务综合数据</h1>
        <p class="hero-desc">销售、订单、用户、达人和城市供需综合运营视图</p>
      </div>
    </div>

    <div class="metric-grid">
      <div v-for="item in overview?.metrics ?? []" :key="item.key" class="metric-card">
        <div class="metric-icon" :class="`tone-${item.tone}`">{{ metricIconMap[item.icon] }}</div>
        <div class="metric-content">
          <div class="metric-title">{{ item.label }} <span>ⓘ</span></div>
          <div class="metric-value">{{ formatNumber(item.value) }}</div>
          <div class="metric-growth">今日新增 {{ item.todayIncrease }}▲</div>
        </div>
      </div>
    </div>

    <div class="chart-grid chart-grid-top">
      <section class="chart-card chart-wide">
        <header>综合趋势图</header>
        <div class="combo-legend">
          <span class="legend-line users"></span>用户
          <span class="legend-bar talents"></span>达人
          <span class="legend-bar distributors"></span>分销商
        </div>
        <div class="combo-chart">
          <div v-for="item in overview?.comprehensiveTrend ?? []" :key="item.date" class="combo-day">
            <div class="combo-bars">
              <span class="bar talent" :style="{ height: barHeight(item.talents * 10) }"></span>
              <span class="bar distributor" :style="{ height: barHeight(item.distributors * 10) }"></span>
              <i class="user-dot" :style="{ bottom: barHeight(item.users) }"></i>
            </div>
            <span class="axis-label">{{ item.date.slice(5) }}</span>
          </div>
        </div>
      </section>

      <section class="chart-card">
        <header>销售额趋势图</header>
        <svg class="line-chart" viewBox="0 0 100 100" preserveAspectRatio="none">
          <polyline :points="salesPoints" fill="none" stroke="#6684d8" stroke-width="1.4" />
          <circle
            v-for="point in salesPoints.split(' ')"
            :key="point"
            :cx="Number(point.split(',')[0])"
            :cy="Number(point.split(',')[1])"
            r="1.2"
            fill="#fff"
            stroke="#6684d8"
            stroke-width="1"
          />
        </svg>
      </section>
    </div>

    <div class="chart-grid chart-grid-bottom">
      <section class="chart-card">
        <header>服务统计</header>
        <div class="pie-wrap">
          <div class="pie">
            <span
              v-for="(item, index) in overview?.serviceStats ?? []"
              :key="item.name"
              class="pie-slice"
              :style="pieStyle(index, item.value)"
            ></span>
            <i></i>
          </div>
          <div class="pie-legend">
            <span v-for="item in overview?.serviceStats ?? []" :key="item.name">
              <b :style="{ background: item.color }"></b>{{ item.name }}
            </span>
          </div>
        </div>
      </section>

      <section class="chart-card">
        <header>城市分布图</header>
        <div class="china-map">
          <div class="map-shape"></div>
          <span
            v-for="item in overview?.cityDistribution ?? []"
            :key="item.city"
            class="heat-dot"
            :style="{ left: `${item.x}%`, top: `${item.y}%`, '--size': `${18 + item.value / 8}px` }"
          >
            <em>{{ item.city }}</em>
          </span>
        </div>
      </section>

      <section class="chart-card">
        <header>下单统计</header>
        <div class="order-chart">
          <div v-for="item in overview?.orderStats ?? []" :key="item.weekday" class="order-bar">
            <span :style="{ height: `${(item.count / maxOrders) * 86}%` }"></span>
            <small>{{ item.weekday }}</small>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.business-dashboard {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.hero-banner {
  background: linear-gradient(135deg, #0b2340 0%, #123a68 52%, #0f4c81 100%);
  border-radius: var(--hp-radius-lg, 12px);
  padding: 28px 34px;
  color: #fff;
  position: relative;
  overflow: hidden;
  box-shadow: 0 18px 48px rgba(15, 76, 129, 0.18);
}

.hero-banner::before {
  content: '';
  position: absolute;
  top: -45%;
  right: -8%;
  width: 300px;
  height: 300px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(232, 160, 32, 0.12) 0%, transparent 70%);
}

.hero-content {
  position: relative;
}

.hero-title {
  margin: 0 0 6px;
  font-size: 28px;
  font-weight: 800;
}

.hero-desc {
  margin: 0;
  font-size: 14px;
  opacity: 0.72;
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.metric-card,
.chart-card {
  background: #fff;
  border: 1px solid var(--hp-border, #e8ecf2);
  border-radius: 6px;
}

.metric-card {
  min-height: 122px;
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 18px 24px;
}

.metric-icon {
  width: 86px;
  height: 86px;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 35px;
  font-weight: 800;
}

.tone-orange {
  color: #ff981f;
  background: #fff3e4;
}

.tone-blue {
  color: #5c9ded;
  background: #eef7ff;
}

.tone-violet {
  color: #7d7af2;
  background: #f0efff;
}

.tone-red {
  color: #ff5b64;
  background: #fff0f2;
}

.metric-title {
  color: var(--hp-text-secondary, #596579);
  font-size: 13px;
}

.metric-title span {
  color: #99a3b5;
}

.metric-value {
  margin-top: 8px;
  color: var(--hp-text-primary, #1e2533);
  font-size: 26px;
  font-weight: 600;
}

.metric-growth {
  margin-top: 18px;
  color: var(--hp-text-primary, #1e2533);
  font-size: 12px;
}

.metric-growth::first-letter {
  color: #45ba5c;
}

.chart-grid {
  display: grid;
  gap: 10px;
}

.chart-grid-top {
  grid-template-columns: 2fr 1fr;
}

.chart-grid-bottom {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.chart-card header {
  height: 48px;
  display: flex;
  align-items: center;
  padding: 0 18px;
  border-bottom: 1px solid var(--hp-border, #e8ecf2);
  color: var(--hp-text-primary, #1e2533);
  font-size: 14px;
  font-weight: 700;
}

.combo-legend {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  height: 34px;
  color: #687386;
  font-size: 12px;
}

.legend-line,
.legend-bar {
  display: inline-block;
  width: 22px;
  height: 4px;
  border-radius: 999px;
}

.legend-line.users {
  height: 2px;
  background: #ff8c8c;
}

.legend-bar.talents {
  background: linear-gradient(90deg, #b7dcff, #4e93f4);
}

.legend-bar.distributors {
  background: linear-gradient(90deg, #d3c7ff, #806df2);
}

.combo-chart {
  height: 290px;
  display: grid;
  grid-template-columns: repeat(15, 1fr);
  gap: 8px;
  align-items: end;
  padding: 26px 18px 18px;
  background-image: linear-gradient(#eef2f7 1px, transparent 1px);
  background-size: 100% 56px;
}

.combo-day {
  height: 100%;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: end;
  align-items: center;
}

.combo-bars {
  width: 100%;
  height: 230px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 4px;
  position: relative;
}

.bar {
  width: 28%;
  min-height: 4px;
  border-radius: 2px 2px 0 0;
}

.bar.talent {
  background: linear-gradient(180deg, #5195f5, #b9ddff);
}

.bar.distributor {
  background: linear-gradient(180deg, #8772f4, #d7cdfd);
}

.user-dot {
  position: absolute;
  left: 50%;
  width: 8px;
  height: 8px;
  border: 2px solid #ff8c8c;
  border-radius: 50%;
  background: #fff;
  transform: translate(-50%, 50%);
}

.axis-label {
  margin-top: 8px;
  color: #8a96aa;
  font-size: 11px;
}

.line-chart {
  width: calc(100% - 40px);
  height: 300px;
  margin: 26px 20px 20px;
  background-image: linear-gradient(#e9eef6 1px, transparent 1px);
  background-size: 100% 20%;
  overflow: visible;
}

.pie-wrap {
  min-height: 330px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
}

.pie {
  width: 220px;
  height: 220px;
  position: relative;
  border-radius: 50%;
  overflow: hidden;
}

.pie-slice {
  position: absolute;
  inset: 0;
  border-radius: 50%;
}

.pie i {
  position: absolute;
  inset: 82px;
  border-radius: 50%;
  background: #fff;
}

.pie-legend {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  color: #687386;
  font-size: 12px;
}

.pie-legend b {
  display: inline-block;
  width: 12px;
  height: 8px;
  margin-right: 5px;
  border-radius: 2px;
}

.china-map {
  height: 330px;
  position: relative;
  overflow: hidden;
  background: radial-gradient(circle at 50% 55%, #f8fbff 0, #fff 68%);
}

.map-shape {
  position: absolute;
  left: 17%;
  top: 14%;
  width: 66%;
  height: 70%;
  border: 2px solid #8da9ec;
  border-radius: 46% 54% 52% 48% / 38% 48% 52% 62%;
  transform: rotate(-7deg);
  background:
    linear-gradient(45deg, transparent 48%, rgba(141, 169, 236, 0.16) 49%, transparent 51%),
    linear-gradient(-28deg, transparent 46%, rgba(141, 169, 236, 0.12) 47%, transparent 50%);
}

.heat-dot {
  position: absolute;
  width: var(--size);
  height: var(--size);
  border-radius: 50%;
  background: rgba(255, 91, 91, 0.72);
  border: 4px solid rgba(255, 91, 91, 0.18);
  box-shadow: 0 0 0 8px rgba(255, 91, 91, 0.08);
  transform: translate(-50%, -50%);
}

.heat-dot em {
  position: absolute;
  left: 50%;
  bottom: 100%;
  transform: translateX(-50%);
  white-space: nowrap;
  color: #4f5c70;
  font-size: 11px;
  font-style: normal;
}

.order-chart {
  height: 330px;
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 18px;
  align-items: end;
  padding: 34px 34px 28px;
  background-image: linear-gradient(#e9eef6 1px, transparent 1px);
  background-size: 100% 20%;
}

.order-bar {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: end;
  flex-direction: column;
  gap: 10px;
}

.order-bar span {
  width: 42px;
  min-height: 6px;
  border-radius: 2px 2px 0 0;
  background: #5a78d2;
}

.order-bar small {
  color: #687386;
  font-size: 12px;
}

@media (max-width: 1200px) {
  .metric-grid,
  .chart-grid-top,
  .chart-grid-bottom {
    grid-template-columns: 1fr;
  }
}
</style>
