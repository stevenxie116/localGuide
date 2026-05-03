<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { createUserTag, deleteUserTag, fetchUserTags, updateUserTag } from '@/api/user-tags';
import {
  createMemberLevel,
  createRechargePackage,
  deleteMemberLevel,
  deleteRechargePackage,
  fetchMemberLevels,
  fetchRechargePackages,
  fetchUserOperationOverview,
  fetchUsers,
  updateMemberLevel,
  updateRechargePackage,
  type UserQuery,
} from '@/api/users';
import type {
  AdminUser,
  CreateMemberLevelPayload,
  CreateRechargePackagePayload,
  MemberLevelItem,
  RechargePackageItem,
  UserOperationOverview,
  UserTagItem,
} from '@/types/admin';

const route = useRoute();
const router = useRouter();

const loading = ref(false);
const operationLoading = ref(false);
const packageLoading = ref(false);
const packageSubmitting = ref(false);
const memberLevelLoading = ref(false);
const memberLevelSubmitting = ref(false);
const userTagLoading = ref(false);
const userTagSubmitting = ref(false);

const rows = ref<AdminUser[]>([]);
const rechargePackageRows = ref<RechargePackageItem[]>([]);
const memberLevelRows = ref<MemberLevelItem[]>([]);
const userTagRows = ref<UserTagItem[]>([]);
const selectedRechargePackages = ref<RechargePackageItem[]>([]);
const selectedMemberLevels = ref<MemberLevelItem[]>([]);
const operation = ref<UserOperationOverview | null>(null);

const editVisible = ref(false);
const tagVisible = ref(false);
const rechargePackageVisible = ref(false);
const memberLevelVisible = ref(false);
const userTagVisible = ref(false);

const currentUser = ref<AdminUser | null>(null);
const editingRechargePackageId = ref('');
const editingMemberLevelId = ref('');
const editingUserTagId = ref('');

const filters = reactive<UserQuery>({
  keyword: '',
  status: '',
  registeredFrom: '',
  registeredTo: '',
  minOrderCount: '',
  region: '',
  agentName: '',
  distributorName: '',
  tag: '',
  registerSource: '',
});

const editForm = reactive({
  nickname: '',
  avatar: '',
  phone: '',
});

const tagForm = reactive({
  tags: [] as string[],
});

const rechargePackageForm = reactive<CreateRechargePackagePayload>({
  packageName: '',
  amount: 0,
  giftAmount: 0,
  sort: 1,
  status: 'enabled',
});

const memberLevelForm = reactive<CreateMemberLevelPayload>({
  levelName: '',
  level: 1,
  minimumRechargeAmount: 0,
  minimumConsumptionAmount: 0,
  purchasePrice: 0,
  originalPrice: 0,
  validDays: 1,
  discountRatio: 100,
});

const userTagForm = reactive({
  tagName: '',
  description: '',
  tagScore: 0,
});

const sourceOptions = ['微信公众号', '微信授权', '手机验证码', '后台导入'];
const availableTagOptions = computed(() => userTagRows.value.map((item) => item.tagName));

const activeTab = computed(() => {
  if (route.path === '/users/recharge-packages') return 'packages';
  if (route.path === '/users/member-levels') return 'levels';
  if (route.path === '/users/tags') return 'tags';
  if (route.path === '/users/purchase-records') return 'purchases';
  if (route.path === '/users/membership-records') return 'membership';
  return 'users';
});

async function load() {
  loading.value = true;
  try {
    rows.value = await fetchUsers({ ...filters });
  } finally {
    loading.value = false;
  }
}

async function loadOperation() {
  operationLoading.value = true;
  try {
    operation.value = await fetchUserOperationOverview();
  } finally {
    operationLoading.value = false;
  }
}

async function loadRechargePackages() {
  packageLoading.value = true;
  try {
    rechargePackageRows.value = await fetchRechargePackages();
  } finally {
    packageLoading.value = false;
  }
}

async function loadMemberLevels() {
  memberLevelLoading.value = true;
  try {
    memberLevelRows.value = await fetchMemberLevels();
  } finally {
    memberLevelLoading.value = false;
  }
}

async function loadUserTags() {
  userTagLoading.value = true;
  try {
    const { tags } = await fetchUserTags();
    userTagRows.value = tags;
  } finally {
    userTagLoading.value = false;
  }
}

function resetFilters() {
  Object.assign(filters, {
    keyword: '',
    status: '',
    registeredFrom: '',
    registeredTo: '',
    minOrderCount: '',
    region: '',
    agentName: '',
    distributorName: '',
    tag: '',
    registerSource: '',
  });
  void load();
}

function handleTabChange(name: string | number) {
  const value = String(name);
  const pathMap: Record<string, string> = {
    users: '/users/list',
    packages: '/users/recharge-packages',
    levels: '/users/member-levels',
    tags: '/users/tags',
    purchases: '/users/purchase-records',
    membership: '/users/membership-records',
  };
  const target = pathMap[value];
  if (target && target !== route.path) {
    void router.push(target);
  }
}

function openDetail(userId: string) {
  void router.push(`/users/${userId}`);
}

async function toggleStatus(row: AdminUser) {
  const nextStatus = row.status === 'active' ? 'disabled' : 'active';
  await ElMessageBox.confirm(`确认${nextStatus === 'active' ? '启用' : '禁用'}用户 ${row.nickname}？`, '账号操作', {
    type: 'warning',
  });
  row.status = nextStatus;
  ElMessage.success(`账号已${nextStatus === 'active' ? '启用' : '禁用'}`);
}

async function resetPassword(row: AdminUser) {
  await ElMessageBox.confirm(`确认重置用户 ${row.nickname} 的登录密码？`, '重置密码', {
    type: 'warning',
  });
  ElMessage.success('密码已重置为系统默认密码');
}

function openEdit(row: AdminUser) {
  currentUser.value = row;
  editForm.nickname = row.nickname;
  editForm.avatar = row.avatar ?? '';
  editForm.phone = row.phone;
  editVisible.value = true;
}

function saveEdit() {
  if (!currentUser.value) return;
  currentUser.value.nickname = editForm.nickname;
  currentUser.value.avatar = editForm.avatar;
  currentUser.value.phone = editForm.phone;
  editVisible.value = false;
  ElMessage.success('用户资料已更新');
}

function openTags(row: AdminUser) {
  currentUser.value = row;
  tagForm.tags = [...row.tags];
  tagVisible.value = true;
}

function saveTags() {
  if (!currentUser.value) return;
  currentUser.value.tags = [...tagForm.tags];
  tagVisible.value = false;
  ElMessage.success('用户标签已保存');
}

function handleRechargePackageSelectionChange(selection: RechargePackageItem[]) {
  selectedRechargePackages.value = selection;
}

function handleMemberLevelSelectionChange(selection: MemberLevelItem[]) {
  selectedMemberLevels.value = selection;
}

function resetRechargePackageForm() {
  Object.assign(rechargePackageForm, {
    packageName: '',
    amount: 0,
    giftAmount: 0,
    sort: 1,
    status: 'enabled',
  });
}

function resetMemberLevelForm() {
  Object.assign(memberLevelForm, {
    levelName: '',
    level: 1,
    minimumRechargeAmount: 0,
    minimumConsumptionAmount: 0,
    purchasePrice: 0,
    originalPrice: 0,
    validDays: 1,
    discountRatio: 100,
  });
}

function resetUserTagForm() {
  Object.assign(userTagForm, {
    tagName: '',
    description: '',
    tagScore: 0,
  });
}

function openCreateRechargePackageDialog() {
  editingRechargePackageId.value = '';
  resetRechargePackageForm();
  rechargePackageVisible.value = true;
}

function openEditRechargePackageDialog(row: RechargePackageItem) {
  editingRechargePackageId.value = row.packageId;
  Object.assign(rechargePackageForm, row);
  rechargePackageVisible.value = true;
}

function openCreateMemberLevelDialog() {
  editingMemberLevelId.value = '';
  resetMemberLevelForm();
  memberLevelVisible.value = true;
}

function openEditMemberLevelDialog(row: MemberLevelItem) {
  editingMemberLevelId.value = row.levelId ?? '';
  Object.assign(memberLevelForm, {
    levelName: row.levelName,
    level: Number(row.level),
    minimumRechargeAmount: row.minimumRechargeAmount,
    minimumConsumptionAmount: row.minimumConsumptionAmount,
    purchasePrice: row.purchasePrice,
    originalPrice: row.originalPrice,
    validDays: row.validDays,
    discountRatio: row.discountRatio ?? Math.round((row.discountRate ?? 1) * 100),
  });
  memberLevelVisible.value = true;
}

function openCreateUserTagDialog() {
  editingUserTagId.value = '';
  resetUserTagForm();
  userTagVisible.value = true;
}

function openEditUserTagDialog(row: UserTagItem) {
  editingUserTagId.value = row.tagId;
  Object.assign(userTagForm, {
    tagName: row.tagName,
    description: row.description,
    tagScore: row.tagScore,
  });
  userTagVisible.value = true;
}

async function submitRechargePackage() {
  if (!rechargePackageForm.packageName.trim()) {
    ElMessage.warning('请输入套餐名称');
    return;
  }

  packageSubmitting.value = true;
  try {
    if (editingRechargePackageId.value) {
      await updateRechargePackage(editingRechargePackageId.value, { ...rechargePackageForm });
      ElMessage.success('充值套餐已更新');
    } else {
      await createRechargePackage({ ...rechargePackageForm });
      ElMessage.success('充值套餐已新增');
    }
    rechargePackageVisible.value = false;
    await loadRechargePackages();
  } finally {
    packageSubmitting.value = false;
  }
}

async function submitMemberLevel() {
  if (!memberLevelForm.levelName.trim()) {
    ElMessage.warning('请输入等级名称');
    return;
  }

  memberLevelSubmitting.value = true;
  try {
    if (editingMemberLevelId.value) {
      await updateMemberLevel(editingMemberLevelId.value, { ...memberLevelForm });
      ElMessage.success('会员等级已更新');
    } else {
      await createMemberLevel({ ...memberLevelForm });
      ElMessage.success('会员等级已新增');
    }
    memberLevelVisible.value = false;
    await loadMemberLevels();
  } finally {
    memberLevelSubmitting.value = false;
  }
}

async function submitUserTag() {
  if (!userTagForm.tagName.trim()) {
    ElMessage.warning('请输入标签名称');
    return;
  }

  userTagSubmitting.value = true;
  try {
    if (editingUserTagId.value) {
      await updateUserTag(editingUserTagId.value, { ...userTagForm });
      ElMessage.success('用户标签已更新');
    } else {
      await createUserTag({ ...userTagForm });
      ElMessage.success('用户标签已新增');
    }
    userTagVisible.value = false;
    await loadUserTags();
  } finally {
    userTagSubmitting.value = false;
  }
}

async function removeRechargePackage(row: RechargePackageItem) {
  await ElMessageBox.confirm(`确认删除充值套餐 ${row.packageName}？`, '删除充值套餐', { type: 'warning' });
  await deleteRechargePackage(row.packageId);
  ElMessage.success('充值套餐已删除');
  await loadRechargePackages();
}

async function removeMemberLevel(row: MemberLevelItem) {
  await ElMessageBox.confirm(`确认删除会员等级 ${row.levelName}？`, '删除会员等级', { type: 'warning' });
  if (!row.levelId) return;
  await deleteMemberLevel(row.levelId);
  ElMessage.success('会员等级已删除');
  await loadMemberLevels();
}

async function removeUserTag(row: UserTagItem) {
  await ElMessageBox.confirm(`确认删除用户标签 ${row.tagName}？`, '删除用户标签', { type: 'warning' });
  await deleteUserTag(row.tagId);
  ElMessage.success('用户标签已删除');
  await loadUserTags();
}

async function removeSelectedRechargePackages() {
  if (!selectedRechargePackages.value.length) {
    ElMessage.warning('请先选择充值套餐');
    return;
  }
  await ElMessageBox.confirm(`确认删除 ${selectedRechargePackages.value.length} 个充值套餐？`, '批量删除', {
    type: 'warning',
  });
  await Promise.all(selectedRechargePackages.value.map((item) => deleteRechargePackage(item.packageId)));
  ElMessage.success('已删除选中的充值套餐');
  await loadRechargePackages();
}

async function removeSelectedMemberLevels() {
  if (!selectedMemberLevels.value.length) {
    ElMessage.warning('请先选择会员等级');
    return;
  }
  await ElMessageBox.confirm(`确认删除 ${selectedMemberLevels.value.length} 个会员等级？`, '批量删除', {
    type: 'warning',
  });
  await Promise.all(selectedMemberLevels.value.filter((item) => item.levelId).map((item) => deleteMemberLevel(item.levelId as string)));
  ElMessage.success('已删除选中的会员等级');
  await loadMemberLevels();
}

function statusType(status: 'enabled' | 'disabled') {
  return status === 'enabled' ? 'success' : 'info';
}

function validStatusLabel(status: UserOperationOverview['membershipRecords'][number]['validStatus']) {
  return status === 'valid' ? '有效' : status === 'expired' ? '已过期' : '待生效';
}

function validStatusType(status: UserOperationOverview['membershipRecords'][number]['validStatus']) {
  return status === 'valid' ? 'success' : status === 'expired' ? 'info' : 'warning';
}

function formatMoney(value: number) {
  return `¥${value.toFixed(2)}`;
}

function memberLevelDiscountRatio(row: MemberLevelItem) {
  return row.discountRatio ?? Math.round((row.discountRate ?? 1) * 100);
}

onMounted(() => {
  void load();
  void loadOperation();
  void loadRechargePackages();
  void loadMemberLevels();
  void loadUserTags();
});
</script>

<template>
  <div class="page-stack">
    <el-card shadow="never" class="module-card">
      <el-tabs :model-value="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="用户列表" name="users">
          <el-form :model="filters" label-width="74px" class="filter-form">
            <el-row :gutter="16">
              <el-col :span="5">
                <el-form-item label="用户信息">
                  <el-input v-model="filters.keyword" clearable placeholder="账号/昵称/手机号" />
                </el-form-item>
              </el-col>
              <el-col :span="4">
                <el-form-item label="用户标签">
                  <el-select v-model="filters.tag" clearable placeholder="请选择标签">
                    <el-option v-for="tag in availableTagOptions" :key="tag" :label="tag" :value="tag" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="4">
                <el-form-item label="注册来源">
                  <el-select v-model="filters.registerSource" clearable placeholder="请选择来源">
                    <el-option v-for="item in sourceOptions" :key="item" :label="item" :value="item" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="4">
                <el-form-item label="账号状态">
                  <el-select v-model="filters.status" clearable placeholder="请选择状态">
                    <el-option label="启用" value="active" />
                    <el-option label="禁用" value="disabled" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="7" class="filter-actions">
                <el-button type="primary" @click="load">查询</el-button>
                <el-button @click="resetFilters">重置</el-button>
              </el-col>
            </el-row>
          </el-form>

          <el-table :data="rows" v-loading="loading" border>
            <el-table-column prop="userId" label="用户ID" min-width="140" />
            <el-table-column prop="nickname" label="昵称" min-width="140" />
            <el-table-column prop="phone" label="手机号" min-width="140" />
            <el-table-column prop="region" label="地区" min-width="120" />
            <el-table-column prop="orderCount" label="订单数" width="100" />
            <el-table-column label="用户标签" min-width="180">
              <template #default="{ row }">{{ row.tags.length ? row.tags.join('、') : '无' }}</template>
            </el-table-column>
            <el-table-column prop="registeredAt" label="注册时间" min-width="170" />
            <el-table-column label="操作" fixed="right" width="220">
              <template #default="{ row }">
                <el-button link type="primary" @click="openDetail(row.userId)">详情</el-button>
                <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
                <el-button link type="warning" @click="openTags(row)">设置标签</el-button>
                <el-button link type="warning" @click="resetPassword(row)">重置密码</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="充值套餐" name="packages">
          <div class="tab-toolbar">
            <el-button type="primary" @click="openCreateRechargePackageDialog">+ 新增</el-button>
            <el-button @click="removeSelectedRechargePackages">删除</el-button>
          </div>
          <el-table :data="rechargePackageRows" v-loading="packageLoading" border @selection-change="handleRechargePackageSelectionChange">
            <el-table-column type="selection" width="42" />
            <el-table-column prop="packageName" label="套餐名称" min-width="160" />
            <el-table-column label="金额"><template #default="{ row }">{{ formatMoney(row.amount) }}</template></el-table-column>
            <el-table-column label="赠送金额"><template #default="{ row }">{{ formatMoney(row.giftAmount) }}</template></el-table-column>
            <el-table-column prop="sort" label="排序" width="80" />
            <el-table-column prop="createdAt" label="创建时间" min-width="170" />
            <el-table-column label="操作" fixed="right" width="140">
              <template #default="{ row }">
                <el-button link type="primary" @click="openEditRechargePackageDialog(row)">编辑</el-button>
                <el-button link type="danger" @click="removeRechargePackage(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="会员等级" name="levels">
          <div class="tab-toolbar">
            <el-button type="primary" @click="openCreateMemberLevelDialog">+ 新增</el-button>
            <el-button @click="removeSelectedMemberLevels">删除</el-button>
          </div>
          <el-table :data="memberLevelRows" v-loading="memberLevelLoading" border @selection-change="handleMemberLevelSelectionChange">
            <el-table-column type="selection" width="42" />
            <el-table-column prop="levelName" label="等级名称" min-width="140" />
            <el-table-column prop="level" label="会员等级" width="100" />
            <el-table-column label="购买价格"><template #default="{ row }">{{ formatMoney(row.purchasePrice) }}</template></el-table-column>
            <el-table-column prop="validDays" label="有效天数" width="100" />
            <el-table-column label="折扣比例(%)"><template #default="{ row }">{{ memberLevelDiscountRatio(row) }}</template></el-table-column>
            <el-table-column prop="createdAt" label="创建时间" min-width="170" />
            <el-table-column label="操作" fixed="right" width="140">
              <template #default="{ row }">
                <el-button link type="primary" @click="openEditMemberLevelDialog(row)">编辑</el-button>
                <el-button link type="danger" @click="removeMemberLevel(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="用户标签" name="tags">
          <div class="tab-toolbar">
            <el-button type="primary" @click="openCreateUserTagDialog">+ 新增</el-button>
          </div>
          <el-table :data="userTagRows" v-loading="userTagLoading" border>
            <el-table-column prop="tagName" label="标签名称" min-width="160" />
            <el-table-column prop="tagScore" label="标签分数" width="100" />
            <el-table-column prop="description" label="标签描述" min-width="260" />
            <el-table-column label="操作" fixed="right" width="140">
              <template #default="{ row }">
                <el-button link type="primary" @click="openEditUserTagDialog(row)">编辑</el-button>
                <el-button link type="danger" @click="removeUserTag(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="购买记录" name="purchases">
          <el-table :data="operation?.purchaseRecords ?? []" v-loading="operationLoading" border>
            <el-table-column prop="username" label="用户名" min-width="120" />
            <el-table-column prop="purchasedLevel" label="购买等级" min-width="120" />
            <el-table-column prop="orderNo" label="订单编号" min-width="160" />
            <el-table-column label="订单金额"><template #default="{ row }">{{ formatMoney(row.orderAmount) }}</template></el-table-column>
            <el-table-column prop="paidAt" label="支付时间" min-width="170" />
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="会员记录" name="membership">
          <el-table :data="operation?.membershipRecords ?? []" v-loading="operationLoading" border>
            <el-table-column prop="username" label="用户名" min-width="120" />
            <el-table-column prop="memberLevel" label="会员等级" min-width="120" />
            <el-table-column prop="validFrom" label="生效时间" min-width="170" />
            <el-table-column prop="validTo" label="失效时间" min-width="170" />
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="validStatusType(row.validStatus)">{{ validStatusLabel(row.validStatus) }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog v-model="editVisible" title="编辑用户资料" width="520px">
      <el-form label-width="88px">
        <el-form-item label="昵称"><el-input v-model="editForm.nickname" /></el-form-item>
        <el-form-item label="头像地址"><el-input v-model="editForm.avatar" /></el-form-item>
        <el-form-item label="联系方式"><el-input v-model="editForm.phone" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editVisible = false">取消</el-button>
        <el-button type="primary" @click="saveEdit">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="tagVisible" title="用户标签" width="520px">
      <el-checkbox-group v-model="tagForm.tags">
        <el-checkbox v-for="tag in availableTagOptions" :key="tag" :label="tag" :value="tag" />
      </el-checkbox-group>
      <template #footer>
        <el-button @click="tagVisible = false">取消</el-button>
        <el-button type="primary" @click="saveTags">保存标签</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="userTagVisible" :title="editingUserTagId ? '编辑用户标签表' : '新增用户标签表'" width="560px">
      <el-form :model="userTagForm" label-width="92px">
        <el-form-item label="标签名称" required>
          <el-input v-model="userTagForm.tagName" maxlength="30" />
        </el-form-item>
        <el-form-item label="标签描述">
          <el-input v-model="userTagForm.description" type="textarea" :rows="5" maxlength="200" show-word-limit />
        </el-form-item>
        <el-form-item label="标签分数" required>
          <el-input-number v-model="userTagForm.tagScore" :min="0" :precision="0" :step="1" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="userTagVisible = false">取消</el-button>
        <el-button type="primary" :loading="userTagSubmitting" @click="submitUserTag">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="rechargePackageVisible" :title="editingRechargePackageId ? '编辑充值套餐' : '新增充值套餐'" width="520px">
      <el-form :model="rechargePackageForm" label-width="92px">
        <el-form-item label="套餐名称"><el-input v-model="rechargePackageForm.packageName" maxlength="30" /></el-form-item>
        <el-form-item label="金额"><el-input-number v-model="rechargePackageForm.amount" :min="0" :precision="2" :step="100" /></el-form-item>
        <el-form-item label="赠送金额"><el-input-number v-model="rechargePackageForm.giftAmount" :min="0" :precision="2" :step="10" /></el-form-item>
        <el-form-item label="排序"><el-input-number v-model="rechargePackageForm.sort" :min="0" :precision="0" :step="1" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rechargePackageVisible = false">取消</el-button>
        <el-button type="primary" :loading="packageSubmitting" @click="submitRechargePackage">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="memberLevelVisible" :title="editingMemberLevelId ? '编辑会员等级' : '新增会员等级'" width="560px">
      <el-form :model="memberLevelForm" label-width="108px">
        <el-form-item label="等级名称"><el-input v-model="memberLevelForm.levelName" /></el-form-item>
        <el-form-item label="会员等级"><el-input-number v-model="memberLevelForm.level" :min="1" :precision="0" :step="1" /></el-form-item>
        <el-form-item label="最低充值金额"><el-input-number v-model="memberLevelForm.minimumRechargeAmount" :min="0" :precision="2" :step="100" /></el-form-item>
        <el-form-item label="最低消费金额"><el-input-number v-model="memberLevelForm.minimumConsumptionAmount" :min="0" :precision="2" :step="100" /></el-form-item>
        <el-form-item label="购买价格"><el-input-number v-model="memberLevelForm.purchasePrice" :min="0" :precision="2" :step="10" /></el-form-item>
        <el-form-item label="划线价格"><el-input-number v-model="memberLevelForm.originalPrice" :min="0" :precision="2" :step="10" /></el-form-item>
        <el-form-item label="有效天数"><el-input-number v-model="memberLevelForm.validDays" :min="1" :precision="0" :step="1" /></el-form-item>
        <el-form-item label="折扣比例(%)"><el-input-number v-model="memberLevelForm.discountRatio" :min="0" :max="100" :precision="2" :step="1" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="memberLevelVisible = false">取消</el-button>
        <el-button type="primary" :loading="memberLevelSubmitting" @click="submitMemberLevel">保存</el-button>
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
  border-radius: 16px;
}

.filter-form {
  margin-bottom: 16px;
}

.filter-actions {
  display: flex;
  align-items: center;
}

.tab-toolbar {
  display: flex;
  justify-content: flex-start;
  gap: 12px;
  margin-bottom: 16px;
}
</style>
