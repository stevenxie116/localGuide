<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

import {
  createDistributor,
  deleteDistributor,
  fetchDistributors,
  toggleDistributorStatus,
} from '@/api/distributors';
import type { DistributorFormPayload, DistributorItem, DistributorListQuery } from '@/types/admin';

const router = useRouter();
const loading = ref(false);
const dialogVisible = ref(false);
const saving = ref(false);
const rows = ref<DistributorItem[]>([]);
const selectedRows = ref<DistributorItem[]>([]);
const cooperationRange = ref<string[]>([]);

const filters = reactive<DistributorListQuery>({
  agencyKeyword: '',
  city: '',
  cooperationFrom: '',
  cooperationTo: '',
  disabled: undefined,
  keyword: '',
});

const form = reactive<DistributorFormPayload>({
  auditStatus: 'approved',
  birthDate: '',
  boundAgencyId: '',
  boundCity: '',
  boundUserId: '',
  directEscortRewardRate: 0,
  directGroupRewardRate: 0,
  directUserRewardRate: 0,
  disabled: false,
  displayName: '',
  gender: 'unknown',
  idCardNo: '',
  indirectEscortRewardRate: 0,
  indirectGroupRewardRate: 0,
  indirectUserRewardRate: 0,
  parentDistributorId: '',
  password: '',
  phone: '',
  realName: '',
});

const cityOptions = ['昆明市', '贵阳市', '天津市'];

const tableRows = computed(() => rows.value);

function initials(name: string) {
  return name.trim().slice(0, 1).toUpperCase() || '?';
}

function money(value?: number) {
  return (value ?? 0).toFixed(2);
}

function percent(value?: number) {
  return `${value ?? 0}%`;
}

function maskPhone(phone: string) {
  if (phone.length < 7) return phone;
  return `${phone.slice(0, 3)}****${phone.slice(-4)}`;
}

function syncCooperationRange() {
  filters.cooperationFrom = cooperationRange.value[0] ?? '';
  filters.cooperationTo = cooperationRange.value[1] ?? '';
}

async function load() {
  loading.value = true;
  try {
    rows.value = await fetchDistributors({ ...filters });
  } finally {
    loading.value = false;
  }
}

function resetFilters() {
  filters.agencyKeyword = '';
  filters.city = '';
  filters.cooperationFrom = '';
  filters.cooperationTo = '';
  filters.disabled = undefined;
  filters.keyword = '';
  cooperationRange.value = [];
  void load();
}

function onSearch() {
  syncCooperationRange();
  void load();
}

function handleSelectionChange(selection: DistributorItem[]) {
  selectedRows.value = selection;
}

function openCreateDialog() {
  Object.assign(form, {
    auditStatus: 'approved',
    birthDate: '',
    boundAgencyId: '',
    boundCity: '',
    boundUserId: '',
    directEscortRewardRate: 0,
    directGroupRewardRate: 0,
    directUserRewardRate: 0,
    disabled: false,
    displayName: '',
    gender: 'unknown',
    idCardNo: '',
    indirectEscortRewardRate: 0,
    indirectGroupRewardRate: 0,
    indirectUserRewardRate: 0,
    parentDistributorId: '',
    password: '',
    phone: '',
    realName: '',
  });
  dialogVisible.value = true;
}

async function submitCreate() {
  saving.value = true;
  try {
    await createDistributor({ ...form });
    ElMessage.success('分销商已新增');
    dialogVisible.value = false;
    await load();
  } finally {
    saving.value = false;
  }
}

async function removeDistributor(row: DistributorItem) {
  await ElMessageBox.confirm(`确认删除分销商 ${row.displayName}？`, '删除分销商', { type: 'warning' });
  await deleteDistributor(row.distributorId);
  ElMessage.success('分销商已删除');
  await load();
}

async function removeSelected() {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先选择分销商');
    return;
  }
  await ElMessageBox.confirm(`确认删除 ${selectedRows.value.length} 个分销商？`, '批量删除', {
    type: 'warning',
  });
  await Promise.all(selectedRows.value.map((item) => deleteDistributor(item.distributorId)));
  ElMessage.success('已删除选中分销商');
  await load();
}

async function changeDisabled(row: DistributorItem, value: boolean) {
  await toggleDistributorStatus(row.distributorId, { disabled: value });
  row.disabled = value;
  ElMessage.success(value ? '已禁用分销商' : '已恢复分销商');
}

function openDetail(row: DistributorItem) {
  void router.push(`/distributors/${row.distributorId}`);
}

function openEdit(row: DistributorItem) {
  void router.push(`/distributors/${row.distributorId}/edit`);
}

function openPoster(row: DistributorItem, type: 'user' | 'escort') {
  ElMessage.info(`${type === 'user' ? '用户海报' : '达人海报'}待接入，当前分销商：${row.distributorId}`);
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="distributor-list-page">
    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="92px" class="filter-form">
        <el-row :gutter="16">
          <el-col :span="4">
            <el-form-item label="分销商搜索">
              <el-input v-model="filters.keyword" clearable placeholder="请输入分销商昵称姓名/手机号" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="代理筛选">
              <el-input v-model="filters.agencyKeyword" clearable placeholder="点击选择" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="城市筛选">
              <el-select v-model="filters.city" clearable placeholder="点击选择">
                <el-option v-for="city in cityOptions" :key="city" :label="city" :value="city" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="是否禁用">
              <el-select v-model="filters.disabled" clearable placeholder="请选择是否禁用">
                <el-option label="正常" :value="false" />
                <el-option label="禁用" :value="true" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="合作开始时间">
              <el-date-picker
                v-model="cooperationRange"
                type="datetimerange"
                value-format="YYYY-MM-DD HH:mm:ss"
                range-separator="-"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
              />
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-form-item label=" ">
              <el-button type="primary" @click="onSearch">查询</el-button>
              <el-button @click="resetFilters">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-card">
      <div class="toolbar">
        <el-button type="primary" @click="openCreateDialog">+ 新增</el-button>
        <el-button @click="removeSelected">删除</el-button>
      </div>

      <el-table :data="tableRows" v-loading="loading" class="distributor-table" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="46" />
        <el-table-column label="分销商信息" min-width="170">
          <template #default="{ row }: { row: DistributorItem }">
            <div class="person-cell">
              <el-avatar :size="38" :src="row.avatar">{{ initials(row.displayName) }}</el-avatar>
              <div>
                <strong>{{ row.displayName }}</strong>
                <div class="meta-line">{{ row.gender === 'male' ? '男' : row.gender === 'female' ? '女' : '未知' }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="姓名" min-width="120" prop="realName" />
        <el-table-column label="手机号" min-width="130">
          <template #default="{ row }: { row: DistributorItem }">{{ maskPhone(row.phone) }}</template>
        </el-table-column>
        <el-table-column label="绑定用户" min-width="180">
          <template #default="{ row }: { row: DistributorItem }">
            <div class="person-cell">
              <el-avatar :size="38" :src="row.boundUser.avatar">{{ initials(row.boundUser.nickname) }}</el-avatar>
              <div>
                <strong>{{ row.boundUser.nickname }}</strong>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="余额" min-width="90">
          <template #default="{ row }: { row: DistributorItem }">{{ money(row.balance) }}</template>
        </el-table-column>
        <el-table-column label="关联城市" min-width="100" prop="city" />
        <el-table-column label="上级分销商" min-width="120">
          <template #default="{ row }: { row: DistributorItem }">{{ row.parentDistributor?.nickname || '无' }}</template>
        </el-table-column>
        <el-table-column label="所属代理商" min-width="120">
          <template #default="{ row }: { row: DistributorItem }">{{ row.agency?.name || '无' }}</template>
        </el-table-column>
        <el-table-column label="禁用状态" min-width="100">
          <template #default="{ row }: { row: DistributorItem }">
            <el-switch
              :model-value="row.disabled"
              @change="(value: string | number | boolean) => changeDisabled(row, Boolean(value))"
            />
          </template>
        </el-table-column>
        <el-table-column label="总订单量" min-width="90" prop="totalOrderCount" />
        <el-table-column label="用户量" min-width="80" prop="userCount" />
        <el-table-column label="达人量" min-width="80" prop="escortCount" />
        <el-table-column label="累计收益" min-width="100">
          <template #default="{ row }: { row: DistributorItem }">{{ money(row.totalIncome) }}</template>
        </el-table-column>
        <el-table-column label="累计提现" min-width="100">
          <template #default="{ row }: { row: DistributorItem }">{{ money(row.totalWithdrawAmount) }}</template>
        </el-table-column>
        <el-table-column label="合作开始时间" min-width="170" prop="cooperationStartedAt" />
        <el-table-column label="操作" fixed="right" width="220">
          <template #default="{ row }: { row: DistributorItem }">
            <el-button link type="primary" @click="openDetail(row)">详情</el-button>
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="removeDistributor(row)">删除</el-button>
            <el-button link type="warning" @click="openPoster(row, 'user')">用户海报</el-button>
            <el-button link type="warning" @click="openPoster(row, 'escort')">达人海报</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" title="新增分销商" width="640px">
      <el-form :model="form" label-width="96px">
        <el-form-item label="绑定用户">
          <el-input v-model="form.boundUserId" />
        </el-form-item>
        <el-form-item label="昵称">
          <el-input v-model="form.displayName" />
        </el-form-item>
        <el-form-item label="真实姓名">
          <el-input v-model="form.realName" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="form.phone" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="form.password" />
        </el-form-item>
        <el-form-item label="绑定城市">
          <el-input v-model="form.boundCity" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitCreate">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.distributor-list-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.filter-card :deep(.el-card__body) {
  padding: 18px 18px 0;
}

.filter-form :deep(.el-form-item) {
  margin-bottom: 18px;
}

.table-card :deep(.el-card__body) {
  padding: 18px 18px 0;
}

.toolbar {
  display: flex;
  gap: 10px;
  margin-bottom: 14px;
}

.person-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.meta-line {
  color: #8a96aa;
  font-size: 12px;
}
</style>
