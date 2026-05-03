<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import {
  fetchEscortOperationOverview,
  fetchEscorts,
  fetchTalentCategories,
  type EscortQuery,
} from '@/api/escorts';
import type { AdminEscort, EscortOperationOverview, TalentCategory } from '@/types/admin';

const router = useRouter();
const route = useRoute();
const loading = ref(false);
const operationLoading = ref(false);
const rows = ref<AdminEscort[]>([]);
const categories = ref<TalentCategory[]>([]);
const operation = ref<EscortOperationOverview | null>(null);
const auditVisible = ref(false);
const currentTalent = ref<AdminEscort | null>(null);

const filters = reactive<EscortQuery>({
  keyword: '',
  reviewStatus: '',
  category: '',
  city: '',
  phone: '',
  name: '',
  accountStatus: '',
  agentName: '',
  distributorName: '',
});

const stats = computed(() => {
  const list = rows.value;
  return [
    { label: '达人总数', value: list.length, tone: 'green' },
    { label: '忙碌中', value: list.filter((item) => item.receivingStatus === 'open' && item.onlineStatus === 'online').length, tone: 'orange' },
    { label: '工作中', value: list.filter((item) => item.onlineStatus === 'online').length, tone: 'cyan' },
    { label: '休息中', value: list.filter((item) => item.onlineStatus === 'offline').length, tone: 'violet' },
  ];
});

const auditRows = computed(() => rows.value.filter((item) => item.reviewStatus !== 'approved'));
const activeTab = computed(() => {
  if (route.path === '/talents/onboarding') return 'audit';
  if (route.path === '/talents/levels') return 'levels';
  if (route.path === '/talents/groups') return 'groups';
  if (route.path === '/talents/locations') return 'locations';
  return 'list';
});

const auditForm = reactive({
  result: 'approved',
  rejectReason: '',
});

const reviewStatusMap: Record<string, string> = {
  pending: '待审核',
  approved: '已通过',
  rejected: '已驳回',
};

async function load() {
  loading.value = true;
  try {
    const [talents, categoryRows] = await Promise.all([
      fetchEscorts({ ...filters }),
      fetchTalentCategories(),
    ]);
    rows.value = talents;
    categories.value = categoryRows;
  } finally {
    loading.value = false;
  }
}

async function loadOperation() {
  operationLoading.value = true;
  try {
    operation.value = await fetchEscortOperationOverview();
  } finally {
    operationLoading.value = false;
  }
}

function resetFilters() {
  Object.assign(filters, {
    keyword: '',
    reviewStatus: '',
    category: '',
    city: '',
    phone: '',
    name: '',
    accountStatus: '',
    agentName: '',
    distributorName: '',
  });
  void load();
}

function openDetail(escortId: string) {
  void router.push(`/escorts/${escortId}`);
}

function handleTabChange(name: string | number) {
  const value = String(name);
  const pathMap: Record<string, string> = {
    list: '/talents/list',
    audit: '/talents/onboarding',
    levels: '/talents/levels',
    groups: '/talents/groups',
    locations: '/talents/locations',
  };
  const target = pathMap[value];
  if (target && target !== route.path) {
    void router.push(target);
  }
}

function openAudit(row: AdminEscort) {
  currentTalent.value = row;
  auditForm.result = 'approved';
  auditForm.rejectReason = '';
  auditVisible.value = true;
}

function submitAudit() {
  if (!currentTalent.value) return;
  if (auditForm.result === 'rejected' && !auditForm.rejectReason.trim()) {
    ElMessage.warning('驳回时必须填写原因');
    return;
  }
  currentTalent.value.reviewStatus = auditForm.result as AdminEscort['reviewStatus'];
  auditVisible.value = false;
  ElMessage.success(auditForm.result === 'approved' ? '达人审核已通过' : '达人申请已驳回');
}

async function toggleAccount(row: AdminEscort) {
  const nextStatus = row.accountStatus === 'active' ? 'disabled' : 'active';
  await ElMessageBox.confirm(`确认${nextStatus === 'active' ? '启用' : '禁用'}达人 ${row.nickname}？`, '账号操作', {
    type: 'warning',
  });
  row.accountStatus = nextStatus;
  ElMessage.success(`达人账号已${nextStatus === 'active' ? '启用' : '禁用'}`);
}

function statusType(status: 'visible' | 'hidden') {
  return status === 'visible' ? 'success' : 'info';
}

function formatMoney(value: number) {
  return `¥${value.toFixed(2)}`;
}

function percent(value: number) {
  return `${Math.round(value * 100)}%`;
}

onMounted(() => {
  void load();
  void loadOperation();
});
</script>

<template>
  <div class="page-stack">
    <el-card shadow="never" class="module-card">
      <el-tabs :model-value="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="达人列表" name="list">
          <el-form :model="filters" label-width="74px" class="filter-form">
            <el-row :gutter="16">
              <el-col :span="4"><el-form-item label="昵称"><el-input v-model="filters.keyword" clearable placeholder="请输入昵称" /></el-form-item></el-col>
              <el-col :span="4"><el-form-item label="代理筛选"><el-input v-model="filters.agentName" clearable placeholder="点击选择" /></el-form-item></el-col>
              <el-col :span="4"><el-form-item label="分销筛选"><el-input v-model="filters.distributorName" clearable placeholder="点击选择" /></el-form-item></el-col>
              <el-col :span="4"><el-form-item label="城市筛选"><el-input v-model="filters.city" clearable placeholder="点击选择" /></el-form-item></el-col>
              <el-col :span="4"><el-form-item label="联系方式"><el-input v-model="filters.phone" clearable placeholder="请输入联系方式" /></el-form-item></el-col>
              <el-col :span="4"><el-form-item label="姓名"><el-input v-model="filters.name" clearable placeholder="请输入姓名" /></el-form-item></el-col>
              <el-col :span="4">
                <el-form-item label="是否禁用">
                  <el-select v-model="filters.accountStatus" clearable placeholder="请选择是否禁用">
                    <el-option label="否" value="active" />
                    <el-option label="是" value="disabled" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="认证状态">
                  <el-radio-group v-model="filters.reviewStatus">
                    <el-radio-button label="" value="">全部</el-radio-button>
                    <el-radio-button label="已认证" value="approved" />
                    <el-radio-button label="未认证" value="pending" />
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label=" ">
                  <el-button type="primary" @click="load">查询</el-button>
                  <el-button @click="resetFilters">重置</el-button>
                  <el-button type="success" @click="ElMessage.success('达人列表已导出')">导出</el-button>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>

          <div class="stat-grid">
            <div v-for="item in stats" :key="item.label" class="stat-card" :class="`tone-${item.tone}`">
              <div class="stat-icon">●</div>
              <div><span>{{ item.label }}</span><strong>{{ item.value }}</strong></div>
            </div>
          </div>

          <div class="table-actions">
            <el-button type="primary" @click="router.push('/escorts/create')">+ 新增</el-button>
            <el-button>删除</el-button>
          </div>

          <el-table :data="rows" v-loading="loading" border>
            <el-table-column type="selection" width="42" />
            <el-table-column prop="escortId" label="ID" width="90" />
            <el-table-column label="基本信息" min-width="160">
              <template #default="{ row }">
                <div class="profile-cell">
                  <el-avatar :size="38" :src="row.avatar">{{ row.nickname.slice(0, 1) }}</el-avatar>
                  <div><div>{{ row.nickname }}</div><small>{{ row.gender === 'male' ? '男' : '女' }} {{ row.age || '未知' }}</small></div>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="phone" label="联系方式" min-width="130" />
            <el-table-column prop="name" label="姓名" width="100" />
            <el-table-column label="余额" width="110"><template #default="{ row }">{{ formatMoney(row.commissionBalance) }}</template></el-table-column>
            <el-table-column label="工作状态" width="100"><template #default="{ row }"><el-tag type="info">{{ row.onlineStatus === 'online' ? '在线' : '离线' }}</el-tag></template></el-table-column>
            <el-table-column label="最早可预约时间" min-width="220">
              <template #default="{ row }">
                <el-tag v-for="time in row.earliestBookableTimes ?? []" :key="time.time" :type="time.available ? 'success' : 'info'" class="tag-item">{{ time.time }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="总单量" width="90"><template #default="{ row }">{{ row.totalOrders ?? 0 }}</template></el-table-column>
            <el-table-column label="累计收入" width="110"><template #default="{ row }">{{ formatMoney(row.totalIncome ?? 0) }}</template></el-table-column>
            <el-table-column label="加钟次数" width="100"><template #default="{ row }">{{ row.overtimeCount ?? 0 }}</template></el-table-column>
            <el-table-column label="加钟率" width="90"><template #default="{ row }">{{ percent(row.overtimeRate ?? 0) }}</template></el-table-column>
            <el-table-column prop="rating" label="评分" width="80" />
            <el-table-column label="合同签署" width="100"><template #default="{ row }"><el-tag :type="row.contractSigned ? 'success' : 'danger'">{{ row.contractSigned ? '已签署' : '未签署' }}</el-tag></template></el-table-column>
            <el-table-column label="排序" width="100"><template #default="{ row }"><el-input-number v-model="row.sort" :min="0" size="small" /></template></el-table-column>
            <el-table-column label="是否推荐" width="100"><template #default="{ row }"><el-switch v-model="row.recommended" /></template></el-table-column>
            <el-table-column prop="level" label="等级" width="80" />
            <el-table-column label="是否禁用" width="100"><template #default="{ row }"><el-switch :model-value="row.accountStatus === 'disabled'" @click="toggleAccount(row)" /></template></el-table-column>
            <el-table-column prop="city" label="所属城市" width="110" />
            <el-table-column prop="distributorName" label="所属分销商" min-width="120" />
            <el-table-column prop="agentName" label="所属代理商" min-width="120" />
            <el-table-column prop="groupName" label="达人分组" min-width="120" />
            <el-table-column label="服务信息" min-width="180">
              <template #default="{ row }">
                接单：{{ row.receivingStatus === 'open' ? '可接单' : '不可接单' }}<br />
                {{ row.workStartTime }}-{{ row.workEndTime }}<br />
                {{ (row.boundServices ?? []).join('、') }}
              </template>
            </el-table-column>
            <el-table-column label="操作" fixed="right" width="230">
              <template #default="{ row }">
                <el-button link type="success">编辑</el-button>
                <el-button link type="primary" @click="openDetail(row.escortId)">详情</el-button>
                <el-button link type="primary" @click="openAudit(row)">智能检测</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="认证/入驻" name="audit">
          <el-form label-width="74px" class="filter-form">
            <el-row :gutter="16">
              <el-col :span="3"><el-form-item label="姓名"><el-input clearable placeholder="请输入达人姓名" /></el-form-item></el-col>
              <el-col :span="3"><el-form-item label="性别"><el-select clearable placeholder="请选择性别"><el-option label="男" value="male" /><el-option label="女" value="female" /></el-select></el-form-item></el-col>
              <el-col :span="3"><el-form-item label="联系方式"><el-input clearable placeholder="请输入联系方式" /></el-form-item></el-col>
              <el-col :span="3"><el-form-item label="身份证号"><el-input clearable placeholder="请输入身份证号" /></el-form-item></el-col>
              <el-col :span="4"><el-button type="primary">查询</el-button><el-button>重置</el-button></el-col>
            </el-row>
          </el-form>
          <el-table :data="auditRows" v-loading="loading" border>
            <el-table-column label="绑定达人" min-width="150"><template #default="{ row }"><div class="profile-cell"><el-avatar :size="34">{{ row.nickname.slice(0, 1) }}</el-avatar><div>{{ row.nickname }}<br /><small>{{ row.gender === 'male' ? '男' : '女' }} 未知</small></div></div></template></el-table-column>
            <el-table-column label="姓名" min-width="150"><template #default="{ row }">姓名：{{ row.name }}<br />性别：{{ row.gender === 'male' ? '男' : '女' }}<br />电话：{{ row.phone }}<br />简介：{{ row.introduction ?? '无' }}</template></el-table-column>
            <el-table-column label="工作信息" min-width="160"><template #default="{ row }">工作年限：0年<br />意向工作城市：{{ row.city ?? '无' }}<br />居住地址：{{ row.location?.address ?? '无' }}</template></el-table-column>
            <el-table-column label="身材信息" min-width="130"><template #default="{ row }">身高：{{ row.height ?? 0 }}cm<br />体重：{{ row.weight ?? 0 }}kg</template></el-table-column>
            <el-table-column prop="idCardNo" label="身份证号" min-width="170" />
            <el-table-column label="身份证人像面" min-width="120"><template #default="{ row }">{{ row.idCardPortraitImage ? '已上传' : '无' }}</template></el-table-column>
            <el-table-column label="身份证国徽面" min-width="120"><template #default="{ row }">{{ row.idCardEmblemImage ? '已上传' : '无' }}</template></el-table-column>
            <el-table-column label="达人生活照" min-width="120"><template #default="{ row }"><el-image v-if="row.lifePhotos?.length" :src="row.lifePhotos[0]" fit="cover" class="audit-image" /><span v-else>无</span></template></el-table-column>
            <el-table-column label="视频封面" width="110"><template #default="{ row }">{{ row.coverVideo ? '已上传' : '无' }}</template></el-table-column>
            <el-table-column label="达人视频" width="110"><template #default="{ row }">{{ row.talentVideos?.length ? `${row.talentVideos.length}段` : '无' }}</template></el-table-column>
            <el-table-column prop="joinedAt" label="审核日期" min-width="160" />
            <el-table-column label="审核状态" width="100"><template #default="{ row }"><el-tag type="warning">{{ reviewStatusMap[row.reviewStatus] }}</el-tag></template></el-table-column>
            <el-table-column prop="qualificationCertificate" label="资质证书" min-width="140" />
            <el-table-column label="操作" fixed="right" width="120"><template #default="{ row }"><el-button link type="primary" @click="openAudit(row)">入驻审核</el-button></template></el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="达人等级" name="levels">
          <el-table :data="operation?.levelConfigs ?? []" v-loading="operationLoading" border>
            <el-table-column prop="level" label="等级" />
            <el-table-column prop="levelName" label="等级名称" />
            <el-table-column prop="levelIcon" label="等级图标" />
            <el-table-column label="最低业绩(女)"><template #default="{ row }">{{ formatMoney(row.femaleMinPerformance) }}</template></el-table-column>
            <el-table-column prop="femaleMinOrders" label="最低单量(女)" />
            <el-table-column prop="femaleMinServiceHours" label="最低服务时间(女)" />
            <el-table-column label="最低业绩(男)"><template #default="{ row }">{{ formatMoney(row.maleMinPerformance) }}</template></el-table-column>
            <el-table-column prop="maleMinOrders" label="最低单量(男)" />
            <el-table-column prop="maleMinServiceHours" label="最低服务时间(男)" />
            <el-table-column label="提成比例"><template #default="{ row }">{{ percent(row.commissionRate) }}</template></el-table-column>
            <el-table-column label="加钟提成比例"><template #default="{ row }">{{ percent(row.overtimeCommissionRate) }}</template></el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="达人分组" name="groups">
          <el-table :data="operation?.groups ?? []" v-loading="operationLoading" border>
            <el-table-column prop="title" label="分组标题" />
            <el-table-column prop="content" label="分组内容" min-width="220" />
            <el-table-column prop="coverImage" label="分组封面图" min-width="180" />
            <el-table-column prop="talentCount" label="分组达人数量" />
            <el-table-column label="达人价格"><template #default="{ row }">{{ formatMoney(row.talentPrice) }}</template></el-table-column>
            <el-table-column label="男达人价格"><template #default="{ row }">{{ formatMoney(row.maleTalentPrice) }}</template></el-table-column>
            <el-table-column label="显示状态"><template #default="{ row }"><el-tag :type="statusType(row.displayStatus)">{{ row.displayStatus === 'visible' ? '显示' : '隐藏' }}</el-tag></template></el-table-column>
            <el-table-column prop="createdAt" label="创建时间" min-width="160" />
            <el-table-column prop="updatedAt" label="修改时间" min-width="160" />
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="达人位置" name="locations">
          <div class="location-map">
            <div class="map-shape"></div>
            <span
              v-for="item in operation?.locations ?? []"
              :key="item.escortId"
              class="location-dot"
              :class="{ online: item.workStatus === 'online' }"
              :style="{ left: `${(item.longitude - 100) * 3.6}%`, top: `${(36 - item.latitude) * 4.6}%` }"
            >
              <em>{{ item.nickname }} · {{ item.city }}</em>
            </span>
          </div>
          <el-table :data="operation?.locations ?? []" v-loading="operationLoading" border>
            <el-table-column prop="nickname" label="达人" />
            <el-table-column prop="city" label="城市" />
            <el-table-column label="状态"><template #default="{ row }"><el-tag :type="row.workStatus === 'online' ? 'success' : 'info'">{{ row.workStatus === 'online' ? '在线' : '离线' }}</el-tag></template></el-table-column>
            <el-table-column prop="address" label="实时位置" />
            <el-table-column prop="updatedAt" label="更新时间" />
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog v-model="auditVisible" title="达人审核" width="640px">
      <el-descriptions v-if="currentTalent" :column="1" border>
        <el-descriptions-item label="身份证材料">{{ currentTalent.identityMaterial }}</el-descriptions-item>
        <el-descriptions-item label="技能证明">{{ currentTalent.skillMaterial }}</el-descriptions-item>
        <el-descriptions-item label="真人认证">{{ currentTalent.liveMaterial }}</el-descriptions-item>
      </el-descriptions>
      <el-form class="dialog-form" label-width="90px">
        <el-form-item label="审核结果">
          <el-radio-group v-model="auditForm.result">
            <el-radio label="approved" value="approved">通过</el-radio>
            <el-radio label="rejected" value="rejected">驳回</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="auditForm.result === 'rejected'" label="驳回原因">
          <el-input v-model="auditForm.rejectReason" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="auditVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAudit">提交审核</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.page-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.module-card {
  min-height: calc(100vh - 116px);
}

.filter-form {
  padding: 12px 0 18px;
}

.filter-form :deep(.el-form-item) {
  margin-bottom: 14px;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 24px;
  min-height: 116px;
  padding: 18px;
  border: 1px solid var(--hp-border);
  border-radius: 6px;
  background: #fff;
}

.stat-icon {
  width: 88px;
  height: 88px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 18px;
  font-size: 26px;
}

.tone-green .stat-icon { color: #40cfa2; background: #e9fbf3; }
.tone-orange .stat-icon { color: #f5a752; background: #fff8e8; }
.tone-cyan .stat-icon { color: #19c2d4; background: #e5fbff; }
.tone-violet .stat-icon { color: #746df2; background: #f0efff; }

.stat-card span {
  color: #657288;
  font-size: 13px;
}

.stat-card strong {
  display: block;
  margin-top: 10px;
  font-size: 26px;
  font-weight: 500;
}

.table-actions {
  margin-bottom: 12px;
}

.profile-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.profile-cell small {
  color: #40bff5;
}

.tag-item {
  margin: 2px 4px 2px 0;
}

.audit-image {
  width: 86px;
  height: 86px;
  border-radius: 4px;
}

.location-map {
  height: 360px;
  position: relative;
  margin-bottom: 16px;
  overflow: hidden;
  border: 1px solid var(--hp-border);
  border-radius: 8px;
  background: radial-gradient(circle at 50% 55%, #f8fbff 0, #fff 68%);
}

.map-shape {
  position: absolute;
  left: 17%;
  top: 12%;
  width: 66%;
  height: 72%;
  border: 2px solid #8da9ec;
  border-radius: 46% 54% 52% 48% / 38% 48% 52% 62%;
  transform: rotate(-7deg);
}

.location-dot {
  position: absolute;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: rgba(150, 160, 175, 0.8);
  border: 4px solid rgba(150, 160, 175, 0.2);
  transform: translate(-50%, -50%);
}

.location-dot.online {
  background: rgba(255, 91, 91, 0.82);
  border-color: rgba(255, 91, 91, 0.18);
  box-shadow: 0 0 0 8px rgba(255, 91, 91, 0.08);
}

.location-dot em {
  position: absolute;
  left: 50%;
  bottom: 100%;
  transform: translateX(-50%);
  white-space: nowrap;
  color: #4f5c70;
  font-size: 12px;
  font-style: normal;
}

.dialog-form {
  margin-top: 18px;
}
</style>
