<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';

import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

/* 鈹€鈹€ 渚ц竟鏍忔姌鍙犵姸鎬?鈹€鈹€ */
const collapsed = ref(false);
const toggleCollapsed = () => {
  collapsed.value = !collapsed.value;
};

/* 鈹€鈹€ 鑿滃崟鏁版嵁锛堟敮鎸?children 宓屽锛?鈹€鈹€ */
interface MenuItem {
  key: string;
  label: string;
  path?: string;
  icon?: string;
  children?: MenuItem[];
}

interface MenuGroup {
  key: string;
  title: string;
  icon?: string;
  children?: MenuItem[];
  path?: string;
}

const menuConfig = computed<MenuGroup[]>(() => [
  {
    key: 'dashboard',
    title: '数据看板',
    icon: 'dashboard',
    path: '/dashboard',
  },
  {
    key: 'services',
    title: '服务管理',
    icon: 'service',
    children: [
      { key: 'service-list', label: '服务列表', path: '/services/list', icon: 'service' },
      { key: 'service-categories', label: '服务类别', path: '/services/categories', icon: 'category' },
    ],
  },
  {
    key: 'users',
    title: '用户管理',
    icon: 'users',
    children: [
      { key: 'user-list', label: '用户列表', path: '/users/list', icon: 'user' },
      { key: 'user-recharge-packages', label: '充值套餐', path: '/users/recharge-packages', icon: 'recharge' },
      { key: 'user-member-levels', label: '会员等级', path: '/users/member-levels', icon: 'tag' },
      { key: 'user-tags', label: '用户标签', path: '/users/tags', icon: 'dict' },
      { key: 'user-purchase-records', label: '购买记录', path: '/users/purchase-records', icon: 'reward' },
      { key: 'user-membership-records', label: '会员记录', path: '/users/membership-records', icon: 'account' },
    ],
  },
  {
    key: 'talents',
    title: '达人管理',
    icon: 'talents',
    children: [
      { key: 'talent-list', label: '达人列表', path: '/talents/list', icon: 'escort' },
      { key: 'talent-onboarding', label: '认证/入驻', path: '/talents/onboarding', icon: 'review' },
      { key: 'talent-levels', label: '达人等级', path: '/talents/levels', icon: 'tag' },
      { key: 'talent-groups', label: '达人分组', path: '/talents/groups', icon: 'category' },
      { key: 'talent-locations', label: '达人位置', path: '/talents/locations', icon: 'itinerary' },
    ],
  },
  {
    key: 'activities',
    title: '活动管理',
    icon: 'activity',
    children: [
      { key: 'activities', label: '活动列表', path: '/activities/list', icon: 'activity' },
      { key: 'activity-categories', label: '活动分类', path: '/activities/categories', icon: 'category' },
    ],
  },
  {
    key: 'orders',
    title: '订单中心',
    icon: 'orders',
    children: [
      { key: 'order-list', label: '服务订单', path: '/orders', icon: 'order' },
      { key: 'activity-orders', label: '活动订单', path: '/orders/activity', icon: 'activity' },
      { key: 'service-reviews', label: '服务评价', path: '/orders/service-reviews', icon: 'review' },
      { key: 'service-review-tags', label: '服务评价标签', path: '/orders/service-review-tags', icon: 'tag' },
      { key: 'reward-records', label: '打赏记录', path: '/orders/reward-records', icon: 'reward' },
      { key: 'itinerary-records', label: '行程记录', path: '/orders/itinerary-records', icon: 'itinerary' },
      { key: 'urge-records', label: '催单记录', path: '/orders/urge-records', icon: 'urge' },
    ],
  },
  {
    key: 'marketing',
    title: '营销运营',
    icon: 'marketing',
    path: '/marketing',
  },
  {
    key: 'ads',
    title: '广告管理',
    icon: 'ads',
    children: [
      { key: 'ad-categories', label: '广告分类', path: '/ads/categories', icon: 'ad-category' },
      { key: 'ad-banners', label: '广告列表', path: '/ads/list', icon: 'ad-banner' },
      { key: 'system-notices', label: '系统公告', path: '/ads/system-notices', icon: 'system-notice' },
    ],
  },
  {
    key: 'notifications',
    title: '通知管理',
    icon: 'notifications',
    children: [
      {
        key: 'distress-notifications',
        label: '求救通知',
        path: '/notifications/distress-alerts',
        icon: 'distress-notification',
      },
      {
        key: 'article-categories',
        label: '文章栏目',
        path: '/notifications/article-categories',
        icon: 'article-category',
      },
      {
        key: 'articles',
        label: '文章列表',
        path: '/notifications/articles',
        icon: 'article-list',
      },
    ],
  },
  {
    key: 'dynamics',
    title: '动态管理',
    icon: 'dynamics',
    children: [
      { key: 'dynamic-posts', label: '动态列表', path: '/dynamics/posts', icon: 'opportunity' },
      { key: 'dynamic-browsing', label: '娴忚璁板綍', path: '/dynamics/browsing-records', icon: 'view' },
    ],
  },
  {
    key: 'tasks',
    title: '任务管理',
    icon: 'tasks',
    children: [
      { key: 'task-list', label: '任务列表', path: '/tasks/list', icon: 'task' },
      { key: 'task-bids', label: '竞选任务列表', path: '/tasks/bids', icon: 'task' },
    ],
  },
  {
    key: 'merchants',
    title: '商家管理',
    icon: 'merchants',
    children: [
      { key: 'merchant-list', label: '商家列表', path: '/merchants', icon: 'merchant' },
      { key: 'merchant-categories', label: '商家分类', path: '/merchants/categories', icon: 'category' },
      { key: 'merchant-group-deals', label: '套餐团购', path: '/merchants/group-deals', icon: 'deal' },
      { key: 'merchant-order-reviews', label: '订单评论', path: '/merchants/order-reviews', icon: 'comment' },
    ],
  },
  {
    key: 'analytics',
    title: '数据统计',
    icon: 'analytics',
    path: '/analytics',
  },
  {
    key: 'quality',
    title: '质量管理',
    icon: 'quality',
    children: [
      { key: 'audit', label: '审核管理', path: '/audit', icon: 'audit' },
      { key: 'support', label: '客服与工单', path: '/support', icon: 'support' },
      { key: 'complaints', label: '投诉管理', path: '/quality/complaints', icon: 'complaint' },
    ],
  },
  {
    key: 'system',
    title: '系统设置',
    icon: 'system',
    children: [
      { key: 'system-config', label: '系统配置', path: '/system/config-overview', icon: 'config' },
      { key: 'service-config', label: '服务配置', path: '/system/service-configs', icon: 'service' },
      { key: 'dictionaries', label: '字典管理', path: '/system/dictionaries', icon: 'dict' },
      { key: 'message-templates', label: '消息模板', path: '/system/message-templates', icon: 'message' },
      ...(auth.role === 'super_admin'
        ? [{ key: 'accounts', label: '管理员账户', path: '/system/accounts', icon: 'account' }]
        : []),
    ],
  },
]);

const enhancedMenuConfig = computed<MenuGroup[]>(() => {
  const groups = menuConfig.value.map((group) => {
    if (group.key !== 'tasks') return group;

    const children = [...(group.children ?? [])];
    if (!children.some((item) => item.path === '/tasks/bids')) {
      children.push({
        key: 'task-bids',
        label: '竞选任务列表',
        path: '/tasks/bids',
        icon: 'task',
      });
    }
    if (!children.some((item) => item.path === '/finance/refund-records')) {
      children.push({
        key: 'refund-records',
        label: '退款记录',
        path: '/finance/refund-records',
        icon: 'refund-record',
      });
    }
    if (!children.some((item) => item.path === '/finance/platform-ledger')) {
      children.push({
        key: 'platform-ledger',
        label: '平台收支',
        path: '/finance/platform-ledger',
        icon: 'platform-ledger',
      });
    }
    return { ...group, children };
  });

  if (!groups.some((group) => group.key === 'agencies')) {
    groups.splice(5, 0, {
      key: 'agencies',
      title: '代理商管理',
      icon: 'agencies',
      children: [{ key: 'agency-list', label: '代理商列表', path: '/agencies', icon: 'agency' }],
    });
  }

  if (!groups.some((group) => group.key === 'distributors')) {
    groups.splice(6, 0, {
      key: 'distributors',
      title: '分销管理',
      icon: 'distributors',
      children: [{ key: 'distributor-list', label: '分销列表', path: '/distributors', icon: 'distributor' }],
    });
  }

  if (!groups.some((group) => group.key === 'finance')) {
    groups.splice(7, 0, {
      key: 'finance',
      title: '财务管理',
      icon: 'finance',
      children: [{ key: 'recharge-records', label: '充值记录', path: '/finance/recharge-records', icon: 'recharge' }],
    });
  }

  return groups;
});

const finalMenuConfig = computed<MenuGroup[]>(() => {
  return enhancedMenuConfig.value.map((group) => {
    if (group.key === 'tasks') {
      const children = (group.children ?? []).filter((item) => !item.path?.startsWith('/finance/'));
      return { ...group, children };
    }

    if (group.key !== 'finance') return group;

    const children = [...(group.children ?? [])];
    if (!children.some((item) => item.path === '/finance/withdrawal-accounts')) {
      children.push({
        key: 'withdrawal-accounts',
        label: '提现账户管理',
        path: '/finance/withdrawal-accounts',
        icon: 'withdraw-account',
      });
    }
    if (!children.some((item) => item.path === '/finance/refund-records')) {
      children.push({
        key: 'refund-records',
        label: '退款记录',
        path: '/finance/refund-records',
        icon: 'refund-record',
      });
    }
    if (!children.some((item) => item.path === '/finance/platform-ledger')) {
      children.push({
        key: 'platform-ledger',
        label: '平台收支',
        path: '/finance/platform-ledger',
        icon: 'platform-ledger',
      });
    }
    if (!children.some((item) => item.path === '/finance/escort-ledger')) {
      children.push({
        key: 'escort-ledger',
        label: '达人收支明细',
        path: '/finance/escort-ledger',
        icon: 'escort-ledger',
      });
    }
    if (!children.some((item) => item.path === '/finance/distributor-ledger')) {
      children.push({
        key: 'distributor-ledger',
        label: '分销商明细',
        path: '/finance/distributor-ledger',
        icon: 'distributor-ledger',
      });
    }
    if (!children.some((item) => item.path === '/finance/agency-ledger')) {
      children.push({
        key: 'agency-ledger',
        label: '代理商明细',
        path: '/finance/agency-ledger',
        icon: 'agency-ledger',
      });
    }
    if (!children.some((item) => item.path === '/finance/merchant-ledger')) {
      children.push({
        key: 'merchant-ledger',
        label: '商家明细',
        path: '/finance/merchant-ledger',
        icon: 'merchant-ledger',
      });
    }
    return { ...group, children };
  });
});

/* 鈹€鈹€ 璺敱 鈫?鑿滃崟鏄犲皠锛坰electedKeys + openKeys 鑱斿姩锛?鈹€鈹€ */
const selectedKeys = ref<string[]>([]);
const openKeys = ref<string[]>([]);

function resolveMenuKeys(path: string): { selected: string[]; open: string[] } {
  for (const group of finalMenuConfig.value) {
    if (group.path === path) {
      return { selected: [group.key], open: [] };
    }
    if (group.children) {
      for (const child of group.children) {
        if (child.path === path) {
          return { selected: [child.key], open: [group.key] };
        }
      }
    }
  }
  return { selected: ['dashboard'], open: [] };
}

watch(
  () => route.path,
  (path) => {
    const { selected, open } = resolveMenuKeys(path);
    selectedKeys.value = selected;
    openKeys.value = open;
  },
  { immediate: true },
);

/* 鈹€鈹€ 鑿滃崟鐐瑰嚮 鈫?璺敱璺宠浆 鈹€鈹€ */
const pathMap = computed(() => {
  const map = new Map<string, string>();
  for (const group of finalMenuConfig.value) {
    if (group.path) {
      map.set(group.key, group.path);
    }
    if (group.children) {
      for (const child of group.children) {
        if (child.path) {
          map.set(child.key, child.path);
        }
      }
    }
  }
  return map;
});

function handleMenuClick(index: string) {
  const target = pathMap.value.get(index);
  if (target) {
    router.push(target);
  }
}

/* 鈹€鈹€ 闈㈠寘灞?鈹€鈹€ */
const breadcrumbItems = computed(() => {
  const items: { title: string }[] = [];
  const matched = route.matched.filter((r) => r.meta?.title);
  for (const r of matched) {
    items.push({ title: r.meta.title as string });
  }
  return items;
});

/* 鈹€鈹€ 鐢ㄦ埛淇℃伅 鈹€鈹€ */
const roleLabel = computed(() => {
  if (auth.role === 'super_admin') return '超级管理员';
  if (auth.role === 'operator') return '运营人员';
  return '访客';
});

const displayName = computed(() => {
  return roleLabel.value;
});

const avatarText = computed(() => {
  return auth.role === 'super_admin' ? '超' : '运';
});

/* 鈹€鈹€ 鐢ㄦ埛涓嬫媺鑿滃崟 鈹€鈹€ */
function handleFooterCommand(command: string) {
  if (command === 'logout') {
    logout();
  }
}

/* 鈹€鈹€ 閫€鍑虹櫥褰?鈹€鈹€ */
async function logout() {
  auth.clearAuth();
  await router.push('/login');
}
</script>

<script lang="ts">
/* 鈹€鈹€ Element Plus 鍥炬爣娉ㄥ唽锛堜粎鐢ㄤ簬渚ц竟鏍忚彍鍗曪級 鈹€鈹€ */
import { defineComponent } from 'vue';
import {
  Fold,
  Expand,
  Bell,
  SwitchButton,
  Odometer,
  User,
  Avatar,
  ShoppingCart,
  Ticket,
  ChatDotRound,
  PriceTag,
  Present,
  Location,
  TrendCharts,
  Setting,
  Management,
  DataAnalysis,
  Checked,
  Headset,
  Warning,
  Tools,
  Notebook,
  Message,
  Key,
  PictureFilled,
  BellFilled,
  Document,
  Opportunity,
  Goods,
  Menu as MenuIcon,
  Histogram,
  Coin,
  View,
} from '@element-plus/icons-vue';

export default defineComponent({
  components: {
    'icon-dashboard': Odometer,
    'icon-users': User,
    'icon-user': User,
    'icon-talents': Avatar,
    'icon-escort': Avatar,
    'icon-orders': ShoppingCart,
    'icon-order': ShoppingCart,
    'icon-activity': Ticket,
    'icon-review': ChatDotRound,
    'icon-tag': PriceTag,
    'icon-reward': Present,
    'icon-itinerary': Location,
    'icon-urge': Bell,
    'icon-marketing': TrendCharts,
    'icon-ads': PictureFilled,
    'icon-ad-category': PictureFilled,
    'icon-ad-banner': PictureFilled,
    'icon-system-notice': BellFilled,
    'icon-notifications': BellFilled,
    'icon-distress-notification': BellFilled,
    'icon-article-category': Document,
    'icon-article-list': Document,
    'icon-dynamics': Opportunity,
    'icon-opportunity': Opportunity,
    'icon-view': View,
    'icon-tasks': Notebook,
    'icon-task': Notebook,
    'icon-agencies': User,
    'icon-agency': User,
    'icon-distributors': Coin,
    'icon-distributor': Coin,
    'icon-finance': Coin,
    'icon-recharge': Coin,
    'icon-withdraw-account': Coin,
    'icon-refund-record': Coin,
    'icon-platform-ledger': Coin,
    'icon-escort-ledger': Coin,
    'icon-distributor-ledger': Coin,
    'icon-agency-ledger': Coin,
    'icon-merchant-ledger': Coin,
    'icon-merchants': Goods,
    'icon-merchant': Goods,
    'icon-category': MenuIcon,
    'icon-deal': Coin,
    'icon-comment': ChatDotRound,
    'icon-analytics': Histogram,
    'icon-quality': Checked,
    'icon-audit': Management,
    'icon-support': Headset,
    'icon-complaint': Warning,
    'icon-system': Setting,
    'icon-config': Tools,
    'icon-service': Notebook,
    'icon-dict': Management,
    'icon-message': Message,
    'icon-account': Key,
  },
});
</script>

<template>
  <el-container class="admin-layout">
    <!-- 娣辫壊渚ц竟鏍?-->
    <el-aside :width="collapsed ? '64px' : '220px'" class="sidebar">
      <div class="sidebar-logo">
        <transition name="logo-fade" mode="out-in">
          <div v-if="!collapsed" key="full" class="logo-content">
            <div class="logo-icon">H</div>
            <span class="logo-text">后台管理平台</span>
          </div>
          <div v-else key="short" class="logo-content">
            <div class="logo-icon">H</div>
          </div>
        </transition>
      </div>

      <el-menu
        :default-active="selectedKeys[0] ?? ''"
        :collapse="collapsed"
        background-color="transparent"
        text-color="rgba(255,255,255,0.6)"
        active-text-color="#E8A020"
        class="sidebar-menu"
        @select="handleMenuClick"
      >
        <template v-for="group in finalMenuConfig" :key="group.key">
          <!-- 鏈夊瓙鑿滃崟锛氫娇鐢?el-sub-menu -->
          <el-sub-menu v-if="group.children" :index="group.key">
            <template #title>
              <el-icon class="menu-icon"><component :is="'icon-' + group.icon" /></el-icon>
              <span>{{ group.title }}</span>
            </template>
            <el-menu-item
              v-for="child in group.children"
              :key="child.key"
              :index="child.key"
              class="sidebar-menu-item sub-item"
            >
              {{ child.label }}
            </el-menu-item>
          </el-sub-menu>
          <!-- 鏃犲瓙鑿滃崟锛氱洿鎺?el-menu-item -->
          <el-menu-item v-else :index="group.key" class="sidebar-menu-item">
            <el-icon class="menu-icon"><component :is="'icon-' + group.icon" /></el-icon>
            <template #title>{{ group.title }}</template>
          </el-menu-item>
        </template>
      </el-menu>

      <!-- 搴曢儴鐢ㄦ埛淇℃伅 -->
      <div class="sidebar-footer">
        <el-dropdown trigger="click" placement="top-end" @command="handleFooterCommand">
          <div class="user-block">
            <div class="user-avatar">{{ avatarText }}</div>
            <template v-if="!collapsed">
              <div class="user-info">
                <div class="user-name">{{ displayName }}</div>
                <div class="user-role">在线</div>
              </div>
              <span class="user-more">&#8943;</span>
            </template>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="logout">
                <el-icon><SwitchButton /></el-icon>
                退出登录
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-aside>

    <el-container class="main-container">
      <!-- 椤堕儴鏍?-->
      <el-header class="topbar">
        <div class="topbar-left">
          <span class="trigger" @click="toggleCollapsed">
            <el-icon :size="18">
              <Fold v-if="!collapsed" />
              <Expand v-else />
            </el-icon>
          </span>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item
              v-for="(item, idx) in breadcrumbItems"
              :key="idx"
            >
              {{ item.title }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="topbar-right">
          <el-badge :value="0" :hidden="true" :offset="[-2, 2]">
            <el-icon class="bell-icon" :size="18"><Bell /></el-icon>
          </el-badge>
        </div>
      </el-header>

      <!-- 鍐呭鍖?-->
      <el-main class="content">
        <router-view v-slot="{ Component }">
          <transition name="fade-slide" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.admin-layout {
  min-height: 100vh;
}

/* 鈹€鈹€ 渚ц竟鏍?鈹€鈹€ */
.sidebar {
  background: var(--hp-sidebar-bg, #0a3560);
  display: flex;
  flex-direction: column;
  position: sticky;
  top: 0;
  height: 100vh;
  overflow: hidden;
  transition: width var(--hp-duration, 300ms) var(--hp-ease, cubic-bezier(0.25, 1, 0.5, 1));
  border-right: 1px solid rgba(255, 255, 255, 0.06) !important;
  z-index: 100;
}

.sidebar-logo {
  height: 54px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  flex-shrink: 0;
  overflow: hidden;
}

.logo-content {
  display: flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;
}

.logo-icon {
  width: 28px;
  height: 28px;
  background: var(--hp-accent, #e8a020);
  color: #0a3560;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 14px;
  flex-shrink: 0;
}

.logo-text {
  color: #fff;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.5px;
}

/* Logo 鍒囨崲杩囨浮 */
.logo-fade-enter-active {
  transition: opacity 200ms var(--hp-ease, cubic-bezier(0.25, 1, 0.5, 1));
}
.logo-fade-leave-active {
  transition: opacity 150ms var(--hp-ease, cubic-bezier(0.25, 1, 0.5, 1));
}
.logo-fade-enter-from,
.logo-fade-leave-to {
  opacity: 0;
}

/* 鈹€鈹€ 鑿滃崟鍩虹 鈹€鈹€ */
.sidebar-menu {
  border-right: none !important;
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 0 8px;
}

.sidebar-menu::-webkit-scrollbar {
  width: 4px;
}

.sidebar-menu::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.15);
  border-radius: 2px;
}

/* 鈹€鈹€ 鑿滃崟鍥炬爣 鈹€鈹€ */
.menu-icon {
  font-size: 16px;
  transition: opacity var(--hp-duration-fast, 200ms) var(--hp-ease, cubic-bezier(0.25, 1, 0.5, 1));
}

/* 鈹€鈹€ 椤剁骇鑿滃崟椤癸紙鏃犲瓙鑿滃崟鐨勶級 鈹€鈹€ */
.sidebar-menu > .sidebar-menu-item {
  height: 36px !important;
  line-height: 36px !important;
  border-radius: 7px !important;
  margin: 2px 0 !important;
  padding-left: 16px !important;
  font-size: 13px !important;
  transition: all var(--hp-duration-fast, 200ms) var(--hp-ease, cubic-bezier(0.25, 1, 0.5, 1)) !important;
  position: relative;
  color: rgba(255, 255, 255, 0.6) !important;
}

/* 鈹€鈹€ 瀛愯彍鍗曟爣棰橈紙鏈夊瓙鑿滃崟鐨勯《绾э級 鈹€鈹€ */
:deep(.el-sub-menu__title) {
  height: 36px !important;
  line-height: 36px !important;
  border-radius: 7px !important;
  margin: 2px 0 !important;
  padding-left: 16px !important;
  font-size: 13px !important;
  color: rgba(255, 255, 255, 0.6) !important;
  transition: all var(--hp-duration-fast, 200ms) var(--hp-ease, cubic-bezier(0.25, 1, 0.5, 1)) !important;
  position: relative;
}

/* 宸︿晶閲戣壊鎸囩ず鏉?鈥?椤剁骇鑿滃崟椤?*/
.sidebar-menu > .sidebar-menu-item::before,
:deep(.el-sub-menu__title)::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%) scaleY(0);
  width: 3px;
  height: 18px;
  border-radius: 0 2px 2px 0;
  background: #e8a020;
  transition: transform var(--hp-duration-fast, 200ms) var(--hp-ease, cubic-bezier(0.25, 1, 0.5, 1));
}

/* hover 鐘舵€?*/
.sidebar-menu > .sidebar-menu-item:hover,
:deep(.el-sub-menu__title:hover) {
  background: rgba(255, 255, 255, 0.07) !important;
  color: rgba(255, 255, 255, 0.9) !important;
}

.sidebar-menu > .sidebar-menu-item:hover::before,
:deep(.el-sub-menu__title:hover)::before {
  transform: translateY(-50%) scaleY(1);
}

/* 閫変腑鐘舵€?鈥?椤剁骇鑿滃崟椤?*/
.sidebar-menu > .sidebar-menu-item.is-active {
  background: rgba(232, 160, 32, 0.15) !important;
  color: #e8a020 !important;
  font-weight: 600;
}

.sidebar-menu > .sidebar-menu-item.is-active::before {
  transform: translateY(-50%) scaleY(1);
}

/* 鈹€鈹€ 瀛愯彍鍗曢」 鈹€鈹€ */
.sidebar-menu-item.sub-item {
  height: 36px !important;
  line-height: 36px !important;
  border-radius: 7px !important;
  margin: 1px 0 !important;
  padding-left: 48px !important;
  font-size: 13px !important;
  min-width: auto !important;
  position: relative;
  color: rgba(255, 255, 255, 0.6) !important;
  transition: all var(--hp-duration-fast, 200ms) var(--hp-ease, cubic-bezier(0.25, 1, 0.5, 1)) !important;
}

.sidebar-menu-item.sub-item::before {
  content: '';
  position: absolute;
  left: 32px;
  top: 50%;
  transform: translateY(-50%) scaleY(0);
  width: 3px;
  height: 18px;
  border-radius: 0 2px 2px 0;
  background: #e8a020;
  transition: transform var(--hp-duration-fast, 200ms) var(--hp-ease, cubic-bezier(0.25, 1, 0.5, 1));
}

.sidebar-menu-item.sub-item:hover {
  background: rgba(255, 255, 255, 0.07) !important;
  color: rgba(255, 255, 255, 0.9) !important;
}

.sidebar-menu-item.sub-item:hover::before {
  transform: translateY(-50%) scaleY(1);
}

.sidebar-menu-item.sub-item.is-active {
  background: rgba(232, 160, 32, 0.15) !important;
  color: #e8a020 !important;
  font-weight: 600;
}

.sidebar-menu-item.sub-item.is-active::before {
  transform: translateY(-50%) scaleY(1);
}

/* 瀛愯彍鍗曠澶撮鑹?*/
:deep(.el-sub-menu__icon-arrow) {
  color: rgba(255, 255, 255, 0.3) !important;
}

/* 灞曞紑鐘舵€佺殑瀛愯彍鍗曟爣棰?*/
:deep(.el-sub-menu.is-opened > .el-sub-menu__title) {
  color: rgba(255, 255, 255, 0.9) !important;
}

:deep(.el-sub-menu.is-opened > .el-sub-menu__title .el-sub-menu__icon-arrow) {
  color: rgba(255, 255, 255, 0.6) !important;
}

/* 瀛愯彍鍗曞睍寮€鍖哄煙鑳屾櫙 */
:deep(.el-menu--inline) {
  background: transparent !important;
}

/* 鍘绘帀 el-menu-item-group 榛樿鏍囬 */
:deep(.el-menu-item-group__title) {
  display: none !important;
}

/* 鈹€鈹€ 搴曢儴鐢ㄦ埛鍖?鈹€鈹€ */
.sidebar-footer {
  flex-shrink: 0;
  padding: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
}

.user-block {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 10px;
  border-radius: 7px;
  cursor: pointer;
  transition: background var(--hp-duration-fast, 200ms) var(--hp-ease, cubic-bezier(0.25, 1, 0.5, 1));
}

.user-block:hover {
  background: rgba(255, 255, 255, 0.08);
}

.user-block:active {
  background: rgba(255, 255, 255, 0.12);
}

.user-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #1a5f99;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}

.user-info {
  flex: 1;
  min-width: 0;
  overflow: hidden;
}

.user-name {
  color: rgba(255, 255, 255, 0.85);
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-role {
  color: rgba(255, 255, 255, 0.4);
  font-size: 10px;
  margin-top: 1px;
}

.user-more {
  color: rgba(255, 255, 255, 0.25);
  font-size: 14px;
  flex-shrink: 0;
}

/* 鈹€鈹€ 涓诲鍣?鈹€鈹€ */
.main-container {
  flex-direction: column;
  min-height: 100vh;
  min-width: 0;
  overflow-x: hidden;
}

/* 鈹€鈹€ 椤堕儴鏍?鈹€鈹€ */
.topbar {
  height: 54px !important;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 28px !important;
  background: #fff;
  border-bottom: 1px solid var(--hp-border, #e8ecf2);
  position: sticky;
  top: 0;
  z-index: 99;
  flex-shrink: 0;
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 24px;
}

.trigger {
  font-size: 18px;
  cursor: pointer;
  color: var(--hp-text-secondary, #4a5568);
  transition: color var(--hp-duration-fast, 200ms) var(--hp-ease, cubic-bezier(0.25, 1, 0.5, 1)),
              transform var(--hp-duration-fast, 200ms) var(--hp-ease, cubic-bezier(0.25, 1, 0.5, 1));
  display: flex;
  align-items: center;
}

.trigger:hover {
  color: var(--hp-primary, #0f4c81);
}

.trigger:active {
  transform: scale(0.9);
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.bell-icon {
  font-size: 18px;
  cursor: pointer;
  color: var(--hp-text-tertiary, #8a96aa);
  transition: color var(--hp-duration-fast, 200ms) var(--hp-ease, cubic-bezier(0.25, 1, 0.5, 1));
}

.bell-icon:hover {
  color: var(--hp-primary, #0f4c81);
  animation: bell-ring 400ms var(--hp-ease, cubic-bezier(0.25, 1, 0.5, 1));
}

@keyframes bell-ring {
  0% { transform: rotate(0deg); }
  20% { transform: rotate(12deg); }
  40% { transform: rotate(-10deg); }
  60% { transform: rotate(6deg); }
  80% { transform: rotate(-3deg); }
  100% { transform: rotate(0deg); }
}

/* 鈹€鈹€ 鍐呭鍖?鈹€鈹€ */
.content {
  background: var(--hp-bg, #f4f6f9);
  padding: 24px !important;
  flex: 1;
  min-width: 0;
}
</style>
