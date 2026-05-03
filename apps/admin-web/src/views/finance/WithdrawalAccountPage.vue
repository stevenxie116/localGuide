<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';

import {
  deleteWithdrawalAccount,
  fetchWithdrawalAccounts,
  updateWithdrawalAccount,
} from '@/api/withdrawal-accounts';
import type {
  WithdrawalAccountItem,
  WithdrawalAccountQuery,
  WithdrawalAccountRole,
  WithdrawalAccountType,
  WithdrawalAccountUpdatePayload,
} from '@/types/admin';

const loading = ref(false);
const dialogVisible = ref(false);
const saving = ref(false);
const selectedRows = ref<WithdrawalAccountItem[]>([]);
const editingAccountId = ref('');
const rows = ref<WithdrawalAccountItem[]>([]);

const filters = reactive<WithdrawalAccountQuery>({
  accountNo: '',
  accountType: '',
  phone: '',
});

const form = reactive<WithdrawalAccountUpdatePayload>({
  accountName: '',
  accountNo: '',
  accountType: 'alipay',
  bankBranch: '',
  bankName: '',
  idCardNo: '',
  ownerId: '',
  phone: '',
  qrCodeUrl: '',
  role: 'user',
});

const tableRows = computed(() => rows.value);

function initials(name: string) {
  return name.trim().slice(0, 1).toUpperCase() || '?';
}

function accountTypeLabel(type: WithdrawalAccountType) {
  if (type === 'wechat') return '微信';
  if (type === 'alipay') return '支付宝';
  if (type === 'bank_card') return '银行卡';
  return '未知';
}

function roleLabel(role: WithdrawalAccountRole) {
  if (role === 'user') return '用户';
  if (role === 'escort') return '达人';
  if (role === 'merchant') return '商家';
  if (role === 'distributor') return '分销商';
  return '未知';
}

function textLabel(value?: string) {
  return value?.trim() ? value : '无';
}

async function load() {
  loading.value = true;
  try {
    rows.value = await fetchWithdrawalAccounts({ ...filters });
  } finally {
    loading.value = false;
  }
}

function resetFilters() {
  filters.accountNo = '';
  filters.accountType = '';
  filters.phone = '';
  void load();
}

function handleSelectionChange(selection: WithdrawalAccountItem[]) {
  selectedRows.value = selection;
}

function openEditDialog(row: WithdrawalAccountItem) {
  editingAccountId.value = row.withdrawalAccountId;
  Object.assign(form, {
    accountName: row.accountName,
    accountNo: row.accountNo,
    accountType: row.accountType,
    bankBranch: row.bankBranch,
    bankName: row.bankName,
    idCardNo: row.idCardNo,
    ownerId: row.owner.ownerId ?? '',
    phone: row.phone,
    qrCodeUrl: row.qrCodeUrl,
    role: row.role,
  });
  dialogVisible.value = true;
}

async function submitEdit() {
  if (!editingAccountId.value) return;
  saving.value = true;
  try {
    await updateWithdrawalAccount(editingAccountId.value, { ...form });
    ElMessage.success('提现账户已更新');
    dialogVisible.value = false;
    await load();
  } finally {
    saving.value = false;
  }
}

async function removeAccount(row: WithdrawalAccountItem) {
  await ElMessageBox.confirm(`确认删除提现账户 ${row.withdrawalAccountId}？`, '删除提现账户', {
    type: 'warning',
  });
  await deleteWithdrawalAccount(row.withdrawalAccountId);
  ElMessage.success('提现账户已删除');
  await load();
}

async function removeSelected() {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先选择提现账户');
    return;
  }
  await ElMessageBox.confirm(`确认删除 ${selectedRows.value.length} 个提现账户？`, '批量删除', {
    type: 'warning',
  });
  await Promise.all(selectedRows.value.map((item) => deleteWithdrawalAccount(item.withdrawalAccountId)));
  ElMessage.success('已删除选中提现账户');
  await load();
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="withdrawal-account-page">
    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="92px" class="filter-form">
        <el-row :gutter="16">
          <el-col :span="4">
            <el-form-item label="账号类型">
              <el-select v-model="filters.accountType" clearable placeholder="请选择账号类型">
                <el-option label="微信" value="wechat" />
                <el-option label="支付宝" value="alipay" />
                <el-option label="银行卡" value="bank_card" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="收款账户/账号">
              <el-input v-model="filters.accountNo" clearable placeholder="请输入收款账户/账号" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="手机号">
              <el-input v-model="filters.phone" clearable placeholder="请输入手机号" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label=" ">
              <el-button type="primary" @click="load">查询</el-button>
              <el-button @click="resetFilters">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-card">
      <div class="toolbar">
        <el-button @click="removeSelected">删除</el-button>
      </div>

      <el-table :data="tableRows" v-loading="loading" class="withdrawal-table" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="46" />
        <el-table-column label="#" width="72" prop="withdrawalAccountId" />
        <el-table-column label="绑定人" min-width="180">
          <template #default="{ row }: { row: WithdrawalAccountItem }">
            <div class="person-cell">
              <el-avatar :size="38" :src="row.owner.avatar">{{ initials(row.owner.nickname) }}</el-avatar>
              <div>
                <strong>{{ row.owner.nickname }}</strong>
                <div class="meta-line">
                  {{ row.owner.gender === 'male' ? '男' : row.owner.gender === 'female' ? '女' : '未知' }}
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="角色" min-width="90">
          <template #default="{ row }: { row: WithdrawalAccountItem }">{{ roleLabel(row.role) }}</template>
        </el-table-column>
        <el-table-column label="账号类型" min-width="100">
          <template #default="{ row }: { row: WithdrawalAccountItem }">
            <el-tag type="warning" effect="light">{{ accountTypeLabel(row.accountType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="收款账户/账号" min-width="180" prop="accountNo" />
        <el-table-column label="姓名" min-width="120" prop="accountName" />
        <el-table-column label="手机号" min-width="140" prop="phone" />
        <el-table-column label="身份证号" min-width="160">
          <template #default="{ row }: { row: WithdrawalAccountItem }">{{ textLabel(row.idCardNo) }}</template>
        </el-table-column>
        <el-table-column label="银行名称" min-width="140">
          <template #default="{ row }: { row: WithdrawalAccountItem }">{{ textLabel(row.bankName) }}</template>
        </el-table-column>
        <el-table-column label="开户支行" min-width="160">
          <template #default="{ row }: { row: WithdrawalAccountItem }">{{ textLabel(row.bankBranch) }}</template>
        </el-table-column>
        <el-table-column label="更新时间" min-width="170" prop="updatedAt" />
        <el-table-column label="操作" fixed="right" width="100">
          <template #default="{ row }: { row: WithdrawalAccountItem }">
            <el-button link type="primary" @click="openEditDialog(row)">编辑</el-button>
            <el-button link type="danger" @click="removeAccount(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" title="编辑提现账户" width="560px">
      <el-form :model="form" label-width="108px">
        <el-form-item label="角色">
          <el-input v-model="form.role" disabled />
        </el-form-item>
        <el-form-item label="绑定人">
          <el-input v-model="form.ownerId" disabled />
        </el-form-item>
        <el-form-item label="账号类型">
          <el-select v-model="form.accountType">
            <el-option label="微信" value="wechat" />
            <el-option label="支付宝" value="alipay" />
            <el-option label="银行卡" value="bank_card" />
          </el-select>
        </el-form-item>
        <el-form-item label="收款账户/账号">
          <el-input v-model="form.accountNo" />
        </el-form-item>
        <el-form-item label="姓名">
          <el-input v-model="form.accountName" />
        </el-form-item>
        <el-form-item label="银行名称">
          <el-input v-model="form.bankName" />
        </el-form-item>
        <el-form-item label="开户支行">
          <el-input v-model="form.bankBranch" />
        </el-form-item>
        <el-form-item label="收款码">
          <el-input v-model="form.qrCodeUrl" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="form.phone" />
        </el-form-item>
        <el-form-item label="身份证号">
          <el-input v-model="form.idCardNo" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitEdit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.withdrawal-account-page {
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
