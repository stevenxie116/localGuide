<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

import {
  createAgency,
  deleteAgency,
  fetchAgencies,
  toggleAgencyStatus,
  updateAgency,
} from '@/api/agencies';
import type {
  AgencyFormPayload,
  AgencyGender,
  AgencyItem,
  AgencyListQuery,
} from '@/types/admin';

const router = useRouter();
const loading = ref(false);
const saving = ref(false);
const dialogVisible = ref(false);
const selectedRows = ref<AgencyItem[]>([]);
const editingAgencyId = ref('');
const cooperationRange = ref<string[]>([]);
const rows = ref<AgencyItem[]>([]);

const filters = reactive<AgencyListQuery>({
  city: '',
  cooperationFrom: '',
  cooperationTo: '',
  disabled: undefined,
  name: '',
  phone: '',
});

const form = reactive<AgencyFormPayload>({
  boundUserId: '',
  city: '',
  commissionRate: 0,
  gender: 'unknown',
  idCardNo: '',
  name: '',
  password: '',
  phone: '',
  province: '',
});

const cityOptions = ['贵阳市', '昆明市', '天津市'];

const tableRows = computed(() => rows.value);

function initials(name: string) {
  return name.trim().slice(0, 1).toUpperCase() || '?';
}

function maskPhone(phone: string) {
  if (phone.length < 7) return phone;
  return `${phone.slice(0, 3)}****${phone.slice(-4)}`;
}

function money(value?: number) {
  return (value ?? 0).toFixed(2);
}

function percent(value?: number) {
  return `${value ?? 0}%`;
}

function genderLabel(gender: AgencyGender) {
  if (gender === 'male') return '男';
  if (gender === 'female') return '女';
  return '未知';
}

function cityLabel(row: AgencyItem) {
  return row.serviceCity?.trim() ? row.serviceCity : '无';
}

function syncCooperationRange() {
  filters.cooperationFrom = cooperationRange.value[0] ?? '';
  filters.cooperationTo = cooperationRange.value[1] ?? '';
}

async function load() {
  loading.value = true;
  try {
    rows.value = await fetchAgencies({ ...filters });
  } finally {
    loading.value = false;
  }
}

function resetFilters() {
  filters.city = '';
  filters.cooperationFrom = '';
  filters.cooperationTo = '';
  filters.disabled = undefined;
  filters.name = '';
  filters.phone = '';
  cooperationRange.value = [];
  void load();
}

function onSearch() {
  syncCooperationRange();
  void load();
}

function handleSelectionChange(selection: AgencyItem[]) {
  selectedRows.value = selection;
}

function openCreateDialog() {
  editingAgencyId.value = '';
  Object.assign(form, {
    boundUserId: '',
    city: '',
    commissionRate: 0,
    gender: 'unknown',
    idCardNo: '',
    name: '',
    password: '',
    phone: '',
    province: '',
  });
  dialogVisible.value = true;
}

function openEditDialog(row: AgencyItem) {
  editingAgencyId.value = row.agencyId;
  Object.assign(form, {
    boundUserId: row.boundUser.userId ?? '',
    city: row.serviceCity,
    commissionRate: row.commissionRate,
    gender: row.gender,
    idCardNo: row.idCardNo ?? '',
    name: row.name,
    password: '',
    phone: row.phone,
    province: row.serviceProvince,
  });
  dialogVisible.value = true;
}

async function submitAgency() {
  saving.value = true;
  try {
    if (editingAgencyId.value) {
      await updateAgency(editingAgencyId.value, { ...form });
      ElMessage.success('代理商已更新');
    } else {
      await createAgency({ ...form });
      ElMessage.success('代理商已新增');
    }
    dialogVisible.value = false;
    await load();
  } finally {
    saving.value = false;
  }
}

async function removeAgency(row: AgencyItem) {
  await ElMessageBox.confirm(`确认删除代理商 ${row.name}？`, '删除代理商', { type: 'warning' });
  await deleteAgency(row.agencyId);
  ElMessage.success('代理商已删除');
  await load();
}

async function removeSelectedAgencies() {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先选择代理商');
    return;
  }
  await ElMessageBox.confirm(`确认删除 ${selectedRows.value.length} 个代理商？`, '批量删除', {
    type: 'warning',
  });
  await Promise.all(selectedRows.value.map((item) => deleteAgency(item.agencyId)));
  ElMessage.success('已删除选中代理商');
  await load();
}

async function changeDisabled(row: AgencyItem, value: boolean) {
  await toggleAgencyStatus(row.agencyId, { disabled: value });
  row.disabled = value;
  ElMessage.success(value ? '已禁用代理商' : '已恢复代理商');
}

function openPoster(row: AgencyItem) {
  ElMessage.info(`海报功能待接入，当前代理商：${row.agencyId}`);
}

function openDetail(row: AgencyItem) {
  void router.push(`/agencies/${row.agencyId}`);
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="agency-list-page">
    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="92px" class="filter-form">
        <el-row :gutter="16">
          <el-col :span="4">
            <el-form-item label="代理商姓名">
              <el-input v-model="filters.name" clearable placeholder="请输入代理商姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="手机号">
              <el-input v-model="filters.phone" clearable placeholder="请输入手机号" />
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
                <el-option label="未禁用" :value="false" />
                <el-option label="已禁用" :value="true" />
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
        <el-button @click="removeSelectedAgencies">删除</el-button>
      </div>

      <el-table :data="tableRows" v-loading="loading" class="agency-table" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="46" />
        <el-table-column label="#" width="72" prop="agencyId" />

        <el-table-column label="代理商信息" min-width="180">
          <template #default="{ row }: { row: AgencyItem }">
            <div class="person-cell">
              <el-avatar :size="38" :src="row.avatar">{{ initials(row.name) }}</el-avatar>
              <div>
                <strong>{{ row.name }}</strong>
                <div class="meta-line">{{ genderLabel(row.gender) }}</div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="手机号" min-width="130">
          <template #default="{ row }: { row: AgencyItem }">
            {{ maskPhone(row.phone) }}
          </template>
        </el-table-column>

        <el-table-column label="关联用户" min-width="200">
          <template #default="{ row }: { row: AgencyItem }">
            <div class="person-cell">
              <el-avatar :size="38" :src="row.boundUser.avatar">{{ initials(row.boundUser.nickname) }}</el-avatar>
              <div>
                <strong>{{ row.boundUser.nickname }}</strong>
                <div class="meta-line">{{ genderLabel(row.boundUser.gender) }}</div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="待打款余额" min-width="110">
          <template #default="{ row }: { row: AgencyItem }">{{ money(row.pendingSettlementAmount) }}</template>
        </el-table-column>
        <el-table-column label="代理城市" min-width="110">
          <template #default="{ row }: { row: AgencyItem }">{{ cityLabel(row) }}</template>
        </el-table-column>
        <el-table-column label="抽佣比例" min-width="100">
          <template #default="{ row }: { row: AgencyItem }">{{ percent(row.commissionRate) }}</template>
        </el-table-column>
        <el-table-column label="总订单量" min-width="90" prop="totalOrderCount" />
        <el-table-column label="分销商量" min-width="90" prop="distributorCount" />
        <el-table-column label="用户量" min-width="80" prop="userCount" />
        <el-table-column label="达人量" min-width="80" prop="escortCount" />
        <el-table-column label="累计收益" min-width="100">
          <template #default="{ row }: { row: AgencyItem }">{{ money(row.totalIncome) }}</template>
        </el-table-column>
        <el-table-column label="累计提现金额" min-width="120">
          <template #default="{ row }: { row: AgencyItem }">{{ money(row.totalWithdrawAmount) }}</template>
        </el-table-column>
        <el-table-column label="禁用状态" min-width="110">
          <template #default="{ row }: { row: AgencyItem }">
            <el-switch
              :model-value="row.disabled"
              @change="(value: string | number | boolean) => changeDisabled(row, Boolean(value))"
            />
          </template>
        </el-table-column>
        <el-table-column label="合作开始时间" min-width="170" prop="cooperationStartedAt" />

        <el-table-column label="操作" fixed="right" width="180">
          <template #default="{ row }: { row: AgencyItem }">
            <el-button link type="primary" @click="openDetail(row)">详情</el-button>
            <el-button link type="primary" @click="openEditDialog(row)">编辑</el-button>
            <el-button link type="warning" @click="openPoster(row)">海报</el-button>
            <el-button link type="danger" @click="removeAgency(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="editingAgencyId ? '编辑代理商' : '新增代理商'" width="560px">
      <el-form :model="form" label-width="96px">
        <el-form-item label="代理商姓名">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="form.phone" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="form.password" placeholder="请输入密码(不输入按跟默认密码123456)" />
        </el-form-item>
        <el-form-item label="绑定用户">
          <el-input v-model="form.boundUserId" />
        </el-form-item>
        <el-form-item label="性别">
          <el-radio-group v-model="form.gender">
            <el-radio label="unknown" value="unknown">未知</el-radio>
            <el-radio label="male" value="male">男</el-radio>
            <el-radio label="female" value="female">女</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="服务城市">
          <el-input v-model="form.city" placeholder="贵阳市 / 昆明市" />
        </el-form-item>
        <el-form-item label="身份证">
          <el-input v-model="form.idCardNo" />
        </el-form-item>
        <el-form-item label="平台抽佣比例">
          <el-input-number v-model="form.commissionRate" :min="0" :max="100" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitAgency">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.agency-list-page {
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
