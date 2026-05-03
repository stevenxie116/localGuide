<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { fetchOrderDetail } from '@/api/orders';
import type { AdminOrder } from '@/types/admin';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const detail = ref<AdminOrder | null>(null);
const activeTab = ref('order');
const orderId = computed(() => String(route.params.orderId ?? ''));

const statusMap: Record<AdminOrder['status'], string> = {
  pending_assignment: '待接单',
  pending_start: '待开始',
  pending_departure: '待出发',
  pending_arrival: '待到达',
  pending_service: '待服务',
  in_progress: '进行中',
  accepted: '已加单',
  completed: '已完成',
  cancelled: '已取消',
  refused: '达人拒绝',
  dispute: '纠纷',
  exception: '异常',
};

async function load() {
  loading.value = true;
  try {
    detail.value = await fetchOrderDetail(orderId.value);
  } finally {
    loading.value = false;
  }
}

function money(value?: number) {
  return (value ?? 0).toFixed(2);
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="page-stack" v-loading="loading">
    <el-card shadow="never">
      <div class="detail-title">
        <el-button link @click="router.back()">← 返回</el-button>
        <strong>订单详情</strong>
      </div>
    </el-card>

    <el-card v-if="detail" shadow="never">
      <h3>基本信息</h3>
      <div class="base-grid">
        <div>订单编号　{{ detail.paymentNo || detail.orderId }}</div>
        <div>支付编号　{{ detail.paymentNo || '无' }}</div>
        <div>交易流水号　{{ detail.transactionNo || '无' }}</div>
        <div>退款流水号　{{ detail.refundNo || '无' }}</div>
        <div>订单状态　<el-tag type="primary">{{ statusMap[detail.status] }}</el-tag></div>
        <div>支付状态　<el-tag type="success">{{ detail.paymentStatus === 'paid' ? '已支付' : '未支付' }}</el-tag></div>
        <div>支付方式　<el-tag type="primary" effect="plain">{{ detail.paymentMethod ?? '余额支付' }}</el-tag></div>
        <div>退款状态　<el-tag type="info">{{ detail.refundStatus === 'refunded' ? '已退款' : '未退款' }}</el-tag></div>
        <div>订单金额　{{ money(detail.amount) }}</div>
        <div>实付金额　{{ money(detail.actualAmount ?? detail.amount) }}</div>
        <div>交通费用　{{ money(detail.trafficFee) }}</div>
        <div>服务费用　{{ money(detail.serviceFee ?? detail.amount) }}</div>
        <div>服务费用(实付款)　{{ money(detail.serviceFee ?? detail.actualAmount ?? detail.amount) }}</div>
        <div>会员折扣金额　{{ money(detail.memberDiscountAmount) }}</div>
        <div>会员折扣比例　{{ detail.memberDiscountRate ?? 0 }}%</div>
        <div>下单时间　{{ detail.createdAt }}</div>
        <div>支付时间　{{ detail.paidAt }}</div>
        <div>预约时间　{{ detail.appointmentStartAt ?? detail.scheduledAt }} - {{ detail.appointmentEndAt ?? detail.scheduledAt }}</div>
        <div>优惠券　<el-tag type="danger" effect="plain">{{ detail.couponStatus === 'used' ? '已使用' : '未使用' }}</el-tag></div>
      </div>

      <el-tabs v-model="activeTab" class="detail-tabs">
        <el-tab-pane label="订单信息" name="order">
          <section-block title="用户信息">
            <el-table :data="[detail]" border>
              <el-table-column label="用户昵称"><template #default="{ row }"><div class="person"><el-avatar :size="36">{{ row.userName.slice(0, 1) }}</el-avatar><div>{{ row.userName }}<br /><small>男</small></div></div></template></el-table-column>
              <el-table-column prop="userPhone" label="手机号" />
              <el-table-column label="下单总数"><template #default>1单</template></el-table-column>
              <el-table-column label="用户余额"><template #default="{ row }">{{ money(row.userBalance) }}</template></el-table-column>
              <el-table-column prop="createdAt" label="注册时间" />
            </el-table>
          </section-block>

          <section-block title="达人信息">
            <el-table :data="[detail]" border>
              <el-table-column label="达人信息"><template #default="{ row }"><div class="person"><el-avatar :size="36">{{ row.escortName.slice(0, 1) }}</el-avatar><div>{{ row.escortName }}<br /><small>男 31岁</small></div></div></template></el-table-column>
              <el-table-column prop="escortPhone" label="手机号" />
              <el-table-column label="接单总数"><template #default>0单</template></el-table-column>
              <el-table-column label="达人余额"><template #default="{ row }">{{ money(row.escortBalance) }} 含车费({{ money(row.vehicleFee) }})</template></el-table-column>
              <el-table-column prop="assignedAt" label="入驻时间" />
            </el-table>
          </section-block>

          <section-block title="地址信息">
            <el-table :data="[detail]" border>
              <el-table-column prop="region" label="城市" />
              <el-table-column prop="address" label="地址" />
              <el-table-column prop="doorNo" label="门牌号" />
              <el-table-column prop="contactPhone" label="联系电话" />
              <el-table-column label="经纬度"><template #default="{ row }">{{ row.longitude }} - {{ row.latitude }}</template></el-table-column>
              <el-table-column label="订单备注"><template #default>无</template></el-table-column>
            </el-table>
          </section-block>

          <section-block title="行程信息">
            <el-table :data="[detail]" border>
              <el-table-column label="达人地址"><template #default>昆明置富广场</template></el-table-column>
              <el-table-column label="经纬度"><template #default="{ row }">{{ row.latitude }}-{{ row.longitude }}</template></el-table-column>
              <el-table-column label="车费"><template #default="{ row }">{{ money(row.vehicleFee) }}</template></el-table-column>
              <el-table-column label="里程"><template #default="{ row }">{{ row.distanceKm ?? 0 }}km</template></el-table-column>
              <el-table-column prop="assignedAt" label="接单时间" />
              <el-table-column label="出发时间"><template #default>无</template></el-table-column>
              <el-table-column label="到达时间"><template #default>无</template></el-table-column>
              <el-table-column label="开始服务时间"><template #default>无</template></el-table-column>
            </el-table>
          </section-block>

          <section-block title="优惠券信息">
            <el-table :data="[detail]" border>
              <el-table-column label="优惠券"><template #default>{{ detail.couponStatus === 'used' ? '已使用' : '未使用' }}</template></el-table-column>
              <el-table-column label="面额"><template #default>{{ detail.couponAmount ? money(detail.couponAmount) : '无' }}</template></el-table-column>
              <el-table-column label="领取时间"><template #default>无</template></el-table-column>
              <el-table-column label="使用时间"><template #default>无</template></el-table-column>
            </el-table>
          </section-block>

          <section-block title="打赏记录">
            <el-table :data="[]" border empty-text="无打赏记录">
              <el-table-column label="打赏方式" />
              <el-table-column label="打赏金额" />
              <el-table-column label="打赏时间" />
              <el-table-column label="达人收益" />
              <el-table-column label="平台抽成" />
              <el-table-column label="达人代理商抽成" />
              <el-table-column label="用户代理商抽成" />
            </el-table>
          </section-block>
        </el-tab-pane>
        <el-tab-pane label="服务信息" name="service">服务内容：{{ detail.serviceContent }}</el-tab-pane>
        <el-tab-pane label="转单记录" name="transfer"><el-table :data="detail.dispatchHistory" border /></el-tab-pane>
        <el-tab-pane label="服务跟踪" name="tracking">暂无服务跟踪记录</el-tab-pane>
        <el-tab-pane label="录音信息" name="records">暂无录音信息</el-tab-pane>
        <el-tab-pane label="订单评论" name="reviews">暂无订单评论</el-tab-pane>
        <el-tab-pane label="订单报备" name="reports">暂无订单报备</el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script lang="ts">
import { defineComponent, h } from 'vue';

export default {
  components: {
    SectionBlock: defineComponent({
      props: { title: { type: String, required: true } },
      setup(props, { slots }) {
        return () => h('div', { class: 'section-block' }, [
          h('h4', props.title),
          slots.default?.(),
        ]);
      },
    }),
  },
};
</script>

<style scoped>
.page-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.detail-title {
  display: flex;
  align-items: center;
  gap: 18px;
  font-size: 16px;
}

h3 {
  margin: 0 0 20px;
}

.base-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px 50px;
  color: #314058;
}

.detail-tabs {
  margin-top: 22px;
}

.section-block {
  margin-top: 20px;
}

.section-block h4 {
  margin: 0 0 12px;
  padding-left: 8px;
  border-left: 4px solid #3d63f0;
}

.person {
  display: flex;
  align-items: center;
  gap: 10px;
}

.person small {
  color: #35bdf4;
}
</style>
