<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { fetchDistributorDetail, updateDistributor } from '@/api/distributors';
import type { DistributorDetail, DistributorFormPayload, DistributorFormTab } from '@/types/admin';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const saving = ref(false);
const activeTab = ref<DistributorFormTab>('basic');
const preview = ref<DistributorDetail | null>(null);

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

const pageTitle = computed(() => '修改分销商');

async function load() {
  if (typeof route.params.distributorId !== 'string') return;
  loading.value = true;
  try {
    const detail = await fetchDistributorDetail(route.params.distributorId);
    preview.value = detail;
    Object.assign(form, {
      auditStatus: detail.auditStatus,
      birthDate: detail.birthday,
      boundAgencyId: detail.agency?.agencyId ?? '',
      boundCity: detail.city,
      boundUserId: detail.boundUser.userId ?? '',
      directEscortRewardRate: detail.rewardSettings.directEscortRewardRate,
      directGroupRewardRate: detail.rewardSettings.directGroupRewardRate,
      directUserRewardRate: detail.rewardSettings.directUserRewardRate,
      disabled: detail.disabled,
      displayName: detail.displayName,
      gender: detail.gender,
      idCardNo: detail.idCardNo,
      indirectEscortRewardRate: detail.rewardSettings.indirectEscortRewardRate,
      indirectGroupRewardRate: detail.rewardSettings.indirectGroupRewardRate,
      indirectUserRewardRate: detail.rewardSettings.indirectUserRewardRate,
      parentDistributorId: detail.parentDistributor?.distributorId ?? '',
      password: '',
      phone: detail.phone,
      realName: detail.realName,
    });
  } finally {
    loading.value = false;
  }
}

async function submit() {
  if (typeof route.params.distributorId !== 'string') return;
  saving.value = true;
  try {
    await updateDistributor(route.params.distributorId, { ...form });
    ElMessage.success('分销商已更新');
    void router.push(`/distributors/${route.params.distributorId}`);
  } finally {
    saving.value = false;
  }
}

function goBack() {
  void router.back();
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="distributor-edit-page" v-loading="loading">
    <div class="page-header">
      <el-button link type="primary" @click="goBack">← 返回</el-button>
      <span class="page-title">{{ pageTitle }}</span>
    </div>

    <el-card shadow="never">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="基础信息" name="basic">
          <el-form :model="form" label-width="96px" class="edit-form">
            <el-form-item label="绑定用户">
              <el-input v-model="form.boundUserId" />
            </el-form-item>
            <el-form-item label="昵称">
              <el-input v-model="form.displayName" />
            </el-form-item>
            <el-form-item label="性别">
              <el-radio-group v-model="form.gender">
                <el-radio label="unknown" value="unknown">未知</el-radio>
                <el-radio label="male" value="male">男</el-radio>
                <el-radio label="female" value="female">女</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="生日">
              <el-date-picker v-model="form.birthDate" type="date" value-format="YYYY-MM-DD" />
            </el-form-item>
            <el-form-item label="真实姓名">
              <el-input v-model="form.realName" />
            </el-form-item>
            <el-form-item label="身份证号">
              <el-input v-model="form.idCardNo" />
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
            <el-form-item label="是否禁用">
              <el-radio-group v-model="form.disabled">
                <el-radio :label="true" :value="true">禁用</el-radio>
                <el-radio :label="false" :value="false">正常</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="审核状态">
              <el-radio-group v-model="form.auditStatus">
                <el-radio label="pending" value="pending">待审核</el-radio>
                <el-radio label="approved" value="approved">已通过</el-radio>
                <el-radio label="rejected" value="rejected">已驳回</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="高级设置" name="advanced">
          <el-form :model="form" label-width="140px" class="edit-form">
            <el-form-item label="直接邀请用户奖励">
              <el-input-number v-model="form.directUserRewardRate" :min="0" :max="100" />
            </el-form-item>
            <el-form-item label="直接邀请达人奖励">
              <el-input-number v-model="form.directEscortRewardRate" :min="0" :max="100" />
            </el-form-item>
            <el-form-item label="间接邀请用户奖励">
              <el-input-number v-model="form.indirectUserRewardRate" :min="0" :max="100" />
            </el-form-item>
            <el-form-item label="间接邀请达人奖励">
              <el-input-number v-model="form.indirectEscortRewardRate" :min="0" :max="100" />
            </el-form-item>
            <el-form-item label="直接邀请团购奖励">
              <el-input-number v-model="form.directGroupRewardRate" :min="0" :max="100" />
            </el-form-item>
            <el-form-item label="间接邀请团购奖励">
              <el-input-number v-model="form.indirectGroupRewardRate" :min="0" :max="100" />
            </el-form-item>
            <el-form-item label="绑定上级代理">
              <el-input v-model="form.boundAgencyId" />
            </el-form-item>
            <el-form-item label="绑定上级分销">
              <el-input v-model="form.parentDistributorId" />
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>

      <div class="footer-actions">
        <el-button @click="goBack">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submit">确定</el-button>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.distributor-edit-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 10px;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
}

.footer-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
