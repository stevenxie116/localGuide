<script setup lang="ts">
import { onMounted, reactive, ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';

import type { EscortFormPayload, EscortGender } from '@/types/admin';
import {
  createEscort,
  updateEscort,
  fetchEscortDetail,
  bindEscortServices,
} from '@/api/escorts';
import { fetchAgencies } from '@/api/agencies';
import { getBackendErrorMessage } from '@/api/http';
import type { AgencyItem, DistributorItem } from '@/types/admin';

const route = useRoute();
const router = useRouter();
const escortId = route.params.escortId as string | undefined;
const isEdit = computed(() => !!escortId);
const pageTitle = computed(() => (isEdit.value ? '编辑达人' : '新增达人'));

/* ---------- 表单数据 ---------- */
const formRef = ref<FormInstance>();
const loading = ref(false);
const saving = ref(false);
const activeTab = ref('basic');

const form = reactive<EscortFormPayload>({
  boundUserId: '',
  avatar: '',
  nickname: '',
  password: '',
  level: 'V1',
  groupName: '',
  city: '',
  province: '',
  phone: '',
  gender: 'female',
  lifePhotos: [],
  coverVideoUrl: '',
  talentVideos: [],
  realName: '',
  idCardNo: '',
  idCardPortraitImage: '',
  idCardEmblemImage: '',
  birthDate: '',
  height: undefined,
  weight: undefined,
  tags: [],
  education: '',
  qualificationCertificate: '',
  receivingOpen: true,
  workStartTime: '09:00',
  workEndTime: '18:00',
  boundServiceIds: [],
  sort: 0,
  virtualOrderCount: 0,
  wechatId: '',
  wechatUnlockPrice: 0,
  agencyId: '',
  distributorId: '',
});

/* ---------- 下拉选项 ---------- */
const levelOptions = ['V1', 'V2', 'V3', 'V4', 'V5'];
const groupOptions = ['默认分组', '金牌达人', '银牌达人', '铜牌达人'];
const genderOptions: { label: string; value: EscortGender }[] = [
  { label: '女', value: 'female' },
  { label: '男', value: 'male' },
];
const tagOptions = [
  '温柔体贴', '活泼开朗', '稳重可靠', '风趣幽默',
  '文艺清新', '运动健将', '美食达人', '摄影达人',
  '多语言', '历史文化', '自然探险', '亲子专家',
];
const educationOptions = ['高中及以下', '大专', '本科', '硕士', '博士'];

const agencyOptions = ref<AgencyItem[]>([]);
const distributorOptions = ref<DistributorItem[]>([]);

/* ---------- 服务穿梭框模拟数据 ---------- */
const allServices = ref<Array<{ id: string; name: string }>>([
  { id: 's_001', name: '半日陪游' },
  { id: 's_002', name: '全日陪游' },
  { id: 's_003', name: '接机服务' },
  { id: 's_004', name: '送机服务' },
  { id: 's_005', name: '美食探店' },
  { id: 's_006', name: '景点讲解' },
  { id: 's_007', name: '购物陪同' },
  { id: 's_008', name: '商务翻译' },
  { id: 's_009', name: '亲子陪游' },
  { id: 's_010', name: '夜游体验' },
]);
const serviceFilter = ref('');
const boundFilter = ref('');

const unboundServices = computed(() =>
  allServices.value.filter(
    (s) =>
      !form.boundServiceIds!.includes(s.id) &&
      (!serviceFilter.value || s.name.includes(serviceFilter.value)),
  ),
);
const boundServices = computed(() =>
  allServices.value.filter(
    (s) =>
      form.boundServiceIds!.includes(s.id) &&
      (!boundFilter.value || s.name.includes(boundFilter.value)),
  ),
);

const selectedUnbound = ref<string[]>([]);
const selectedBound = ref<string[]>([]);

function bindSelected() {
  form.boundServiceIds = [...form.boundServiceIds!, ...selectedUnbound.value];
  selectedUnbound.value = [];
}

function unbindSelected() {
  form.boundServiceIds = form.boundServiceIds!.filter(
    (id) => !selectedBound.value.includes(id),
  );
  selectedBound.value = [];
}

/* ---------- 表单校验规则 ---------- */
const rules = reactive<FormRules<EscortFormPayload>>({
  boundUserId: [{ required: true, message: '请选择绑定用户', trigger: 'blur' }],
  level: [{ required: true, message: '请选择达人等级', trigger: 'change' }],
  groupName: [{ required: true, message: '请选择达人分组', trigger: 'change' }],
  city: [{ required: true, message: '请选择服务城市', trigger: 'change' }],
  phone: [{ required: true, message: '请输入联系方式', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
});

/* ---------- 加载达人详情 ---------- */
async function loadEscortDetail() {
  if (!escortId) return;
  loading.value = true;
  try {
    const detail = await fetchEscortDetail(escortId);
    Object.assign(form, {
      boundUserId: detail.escortId,
      avatar: detail.avatar ?? '',
      nickname: detail.nickname ?? '',
      password: '',
      level: detail.level ?? 'V1',
      groupName: (detail as Record<string, unknown>).groupName ?? '',
      city: detail.city ?? '',
      province: '',
      phone: detail.phone ?? '',
      gender: detail.gender ?? 'female',
      lifePhotos: detail.lifePhotos ?? [],
      coverVideoUrl: detail.coverVideo ?? '',
      talentVideos: detail.talentVideos ?? [],
      realName: (detail as Record<string, unknown>).realName ?? '',
      idCardNo: detail.idCardNo ?? '',
      idCardPortraitImage: detail.idCardPortraitImage ?? '',
      idCardEmblemImage: detail.idCardEmblemImage ?? '',
      birthDate: detail.birthDate ?? '',
      height: detail.height,
      weight: detail.weight,
      tags: (detail as Record<string, unknown>).tags ?? detail.skillTags ?? [],
      education: detail.education ?? '',
      qualificationCertificate: detail.qualificationCertificate ?? (detail as Record<string, unknown>).introduction ?? '',
      receivingOpen: detail.receivingStatus === 'open',
      workStartTime: detail.workStartTime ?? '09:00',
      workEndTime: detail.workEndTime ?? '18:00',
      boundServiceIds: detail.boundServices ?? [],
      sort: detail.sort ?? 0,
      virtualOrderCount: (detail as Record<string, unknown>).virtualOrderCount ?? 0,
      wechatId: '',
      wechatUnlockPrice: 0,
      agencyId: '',
      distributorId: '',
    });
  } catch (error) {
    ElMessage.error(getBackendErrorMessage(error, '加载达人信息失败'));
  } finally {
    loading.value = false;
  }
}

/* ---------- 加载下拉选项 ---------- */
async function loadOptions() {
  try {
    const agencies = await fetchAgencies().catch(() => []);
    agencyOptions.value = agencies as AgencyItem[];
  } catch {
    // ignore
  }
}

/* ---------- 保存 ---------- */
async function handleSave() {
  if (!formRef.value) return;
  try {
    await formRef.value.validate();
  } catch {
    activeTab.value = 'basic';
    ElMessage.warning('请完善必填字段');
    return;
  }

  saving.value = true;
  try {
    if (isEdit.value && escortId) {
      await updateEscort(escortId, { ...form });
      // 如果有服务变更，同步绑定
      if (form.boundServiceIds) {
        await bindEscortServices(escortId, { serviceIds: form.boundServiceIds });
      }
      ElMessage.success('更新成功');
    } else {
      const created = await createEscort({ ...form });
      if (form.boundServiceIds && form.boundServiceIds.length > 0 && created.escortId) {
        await bindEscortServices(created.escortId, { serviceIds: form.boundServiceIds });
      }
      ElMessage.success('创建成功');
    }
    router.push('/escorts');
  } catch (error) {
    ElMessage.error(getBackendErrorMessage(error, isEdit.value ? '更新失败' : '创建失败'));
  } finally {
    saving.value = false;
  }
}

/* ---------- 取消 ---------- */
async function handleCancel() {
  try {
    await ElMessageBox.confirm('确定要离开吗？未保存的数据将丢失。', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });
    router.push('/escorts');
  } catch {
    // 取消操作
  }
}

/* ---------- 图片上传模拟 ---------- */
function handleImageUpload(field: keyof EscortFormPayload, index?: number) {
  // 实际项目中走 COS 直传；此处用占位模拟
  const url = `https://placeholder.com/${field}/${Date.now()}.jpg`;
  if (Array.isArray(form[field])) {
    if (index !== undefined) {
      (form[field] as string[])[index] = url;
    } else {
      (form[field] as string[]).push(url);
    }
  } else {
    (form[field] as string) = url;
  }
}

function removeImage(field: keyof EscortFormPayload, index: number) {
  if (Array.isArray(form[field])) {
    (form[field] as string[]).splice(index, 1);
  }
}

/* ---------- 生命周期 ---------- */
onMounted(() => {
  if (isEdit.value) {
    loadEscortDetail();
  }
  loadOptions();
});
</script>

<template>
  <div class="escort-editor">
    <!-- 页面标题 -->
    <div class="editor-header">
      <el-page-header @back="router.push('/escorts')">
        <template #content>
          <span class="page-title">{{ pageTitle }}</span>
        </template>
      </el-page-header>
    </div>

    <div v-loading="loading" class="editor-body">
      <el-tabs v-model="activeTab" class="editor-tabs">
        <!-- ==================== Tab 1: 基础信息 ==================== -->
        <el-tab-pane label="基础信息" name="basic">
          <el-form
            ref="formRef"
            :model="form"
            :rules="rules"
            label-width="120px"
            label-position="right"
            class="editor-form"
          >
            <!-- 绑定用户（必填） -->
            <el-form-item label="绑定用户" prop="boundUserId">
              <el-input
                v-model="form.boundUserId"
                placeholder="请输入用户昵称/手机号"
                maxlength="50"
              />
            </el-form-item>

            <!-- 达人头像 -->
            <el-form-item label="达人头像">
              <div class="image-uploader" @click="handleImageUpload('avatar')">
                <el-image
                  v-if="form.avatar"
                  :src="form.avatar"
                  fit="cover"
                  class="avatar-preview"
                />
                <div v-else class="upload-placeholder">
                  <el-icon :size="24"><Plus /></el-icon>
                  <span>添加</span>
                </div>
              </div>
            </el-form-item>

            <!-- 达人昵称 -->
            <el-form-item label="达人昵称">
              <el-input v-model="form.nickname" placeholder="请输入昵称" maxlength="30" />
            </el-form-item>

            <!-- 登录密码 -->
            <el-form-item label="登陆密码">
              <el-input
                v-model="form.password"
                type="password"
                placeholder="请输入登陆密码"
                show-password
              />
            </el-form-item>

            <!-- 达人等级（必填） -->
            <el-form-item label="达人等级" prop="level">
              <el-select v-model="form.level" placeholder="点击选择">
                <el-option
                  v-for="opt in levelOptions"
                  :key="opt"
                  :label="opt"
                  :value="opt"
                />
              </el-select>
            </el-form-item>

            <!-- 达人分组（必填） -->
            <el-form-item label="达人分组" prop="groupName">
              <el-select v-model="form.groupName" placeholder="点击选择">
                <el-option
                  v-for="opt in groupOptions"
                  :key="opt"
                  :label="opt"
                  :value="opt"
                />
              </el-select>
            </el-form-item>

            <!-- 服务城市（必填） -->
            <el-form-item label="服务城市" prop="city">
              <el-select v-model="form.city" placeholder="请选择" filterable allow-create>
                <el-option label="杭州" value="杭州" />
                <el-option label="上海" value="上海" />
                <el-option label="北京" value="北京" />
                <el-option label="广州" value="广州" />
                <el-option label="深圳" value="深圳" />
                <el-option label="成都" value="成都" />
                <el-option label="重庆" value="重庆" />
                <el-option label="西安" value="西安" />
                <el-option label="南京" value="南京" />
                <el-option label="苏州" value="苏州" />
              </el-select>
            </el-form-item>

            <!-- 联系方式（必填） -->
            <el-form-item label="联系方式" prop="phone">
              <el-input v-model="form.phone" placeholder="请输入联系方式" maxlength="20" />
            </el-form-item>

            <!-- 达人性别（必填） -->
            <el-form-item label="达人性别" prop="gender">
              <el-select v-model="form.gender" placeholder="请选择性别">
                <el-option
                  v-for="opt in genderOptions"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
            </el-form-item>

            <!-- 达人生活照（必填，多图） -->
            <el-form-item label="达人生活照">
              <div class="image-list">
                <div
                  v-for="(photo, idx) in form.lifePhotos"
                  :key="idx"
                  class="image-item"
                >
                  <el-image :src="photo" fit="cover" class="image-preview" />
                  <div class="image-remove" @click="removeImage('lifePhotos', idx)">×</div>
                </div>
                <div
                  class="upload-placeholder image-item"
                  @click="handleImageUpload('lifePhotos')"
                >
                  <el-icon :size="24"><Plus /></el-icon>
                  <span>添加</span>
                </div>
              </div>
            </el-form-item>

            <!-- 视频封面 -->
            <el-form-item label="视频封面">
              <div class="image-uploader" @click="handleImageUpload('coverVideoUrl')">
                <el-image
                  v-if="form.coverVideoUrl"
                  :src="form.coverVideoUrl"
                  fit="cover"
                  class="avatar-preview"
                />
                <div v-else class="upload-placeholder">
                  <el-icon :size="24"><Plus /></el-icon>
                  <span>添加</span>
                </div>
              </div>
            </el-form-item>

            <!-- 达人视频 -->
            <el-form-item label="达人视频">
              <div class="image-list">
                <div
                  v-for="(video, idx) in form.talentVideos"
                  :key="idx"
                  class="image-item video-thumb"
                >
                  <el-icon :size="20" class="video-icon"><VideoPlay /></el-icon>
                  <span class="video-label">视频 {{ idx + 1 }}</span>
                  <div class="image-remove" @click="removeImage('talentVideos', idx)">×</div>
                </div>
                <div
                  class="upload-placeholder image-item"
                  @click="handleImageUpload('talentVideos')"
                >
                  <el-icon :size="24"><Plus /></el-icon>
                  <span>添加</span>
                </div>
              </div>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- ==================== Tab 2: 认证信息 ==================== -->
        <el-tab-pane label="认证信息" name="auth">
          <el-form :model="form" label-width="120px" label-position="right" class="editor-form">
            <!-- 出生日期 -->
            <el-form-item label="出生日期">
              <el-date-picker
                v-model="form.birthDate"
                type="date"
                placeholder="选择出生日期"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>

            <!-- 达人身高 -->
            <el-form-item label="达人身高">
              <el-input-number
                v-model="form.height"
                :min="0"
                :max="300"
                placeholder="请输入身高"
                controls-position="right"
              />
              <span class="unit-text">cm</span>
            </el-form-item>

            <!-- 达人体重 -->
            <el-form-item label="达人体重">
              <el-input-number
                v-model="form.weight"
                :min="0"
                :max="500"
                placeholder="请输入体重"
                controls-position="right"
              />
              <span class="unit-text">kg</span>
            </el-form-item>

            <!-- 真实姓名 -->
            <el-form-item label="真实姓名">
              <el-input v-model="form.realName" placeholder="请输入达人真实姓名" maxlength="20" />
            </el-form-item>

            <!-- 身份证号 -->
            <el-form-item label="身份证号">
              <el-input v-model="form.idCardNo" placeholder="请输入身份证号" maxlength="18" />
            </el-form-item>

            <!-- 身份证人像面 -->
            <el-form-item label="身份证人像面">
              <div class="image-uploader" @click="handleImageUpload('idCardPortraitImage')">
                <el-image
                  v-if="form.idCardPortraitImage"
                  :src="form.idCardPortraitImage"
                  fit="cover"
                  class="avatar-preview"
                />
                <div v-else class="upload-placeholder">
                  <el-icon :size="24"><Plus /></el-icon>
                  <span>添加</span>
                </div>
              </div>
            </el-form-item>

            <!-- 身份证国徽面 -->
            <el-form-item label="身份证国徽面">
              <div class="image-uploader" @click="handleImageUpload('idCardEmblemImage')">
                <el-image
                  v-if="form.idCardEmblemImage"
                  :src="form.idCardEmblemImage"
                  fit="cover"
                  class="avatar-preview"
                />
                <div v-else class="upload-placeholder">
                  <el-icon :size="24"><Plus /></el-icon>
                  <span>添加</span>
                </div>
              </div>
            </el-form-item>

            <!-- 达人标签（多选） -->
            <el-form-item label="达人标签">
              <el-select
                v-model="form.tags"
                multiple
                placeholder="请选择标签"
                style="width: 100%"
              >
                <el-option
                  v-for="tag in tagOptions"
                  :key="tag"
                  :label="tag"
                  :value="tag"
                />
              </el-select>
            </el-form-item>

            <!-- 达人学历 -->
            <el-form-item label="达人学历">
              <el-select v-model="form.education" placeholder="请选择学历">
                <el-option
                  v-for="opt in educationOptions"
                  :key="opt"
                  :label="opt"
                  :value="opt"
                />
              </el-select>
            </el-form-item>

            <!-- 资质证书简介 -->
            <el-form-item label="资质证书">
              <el-input
                v-model="form.qualificationCertificate"
                type="textarea"
                placeholder="请输入简介"
                :rows="4"
                maxlength="500"
                show-word-limit
              />
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- ==================== Tab 3: 服务信息 ==================== -->
        <el-tab-pane label="服务信息" name="service">
          <el-form :model="form" label-width="120px" label-position="right" class="editor-form">
            <!-- 接单状态 -->
            <el-form-item label="接单状态">
              <el-switch
                v-model="form.receivingOpen"
                active-text="开启"
                inactive-text="关闭"
              />
            </el-form-item>

            <!-- 工作时间 -->
            <el-form-item label="上班时间">
              <el-time-select
                v-model="form.workStartTime"
                :max-time="form.workEndTime"
                placeholder="上班时间"
                start="00:00"
                step="00:30"
                end="23:30"
                style="width: 200px"
              />
            </el-form-item>
            <el-form-item label="下班时间">
              <el-time-select
                v-model="form.workEndTime"
                :min-time="form.workStartTime"
                placeholder="下班时间"
                start="00:00"
                step="00:30"
                end="23:30"
                style="width: 200px"
              />
            </el-form-item>

            <!-- 绑定服务（穿梭框） -->
            <el-form-item label="绑定服务">
              <div class="service-transfer">
                <!-- 未绑定 -->
                <div class="transfer-panel">
                  <div class="panel-header">
                    <span>未绑定</span>
                    <span class="panel-count">{{ unboundServices.length }}/{{ allServices.length }}</span>
                  </div>
                  <el-input
                    v-model="serviceFilter"
                    placeholder="请输入服务名称"
                    size="small"
                    class="panel-search"
                    clearable
                  />
                  <div class="panel-body">
                    <el-checkbox-group v-model="selectedUnbound">
                      <el-checkbox
                        v-for="s in unboundServices"
                        :key="s.id"
                        :value="s.id"
                        class="panel-item"
                      >
                        {{ s.name }}
                      </el-checkbox>
                    </el-checkbox-group>
                    <div v-if="unboundServices.length === 0" class="panel-empty">无数据</div>
                  </div>
                </div>

                <!-- 操作按钮 -->
                <div class="transfer-buttons">
                  <el-button
                    type="primary"
                    :disabled="selectedUnbound.length === 0"
                    size="small"
                    @click="bindSelected"
                  >
                    绑定 &rarr;
                  </el-button>
                  <el-button
                    :disabled="selectedBound.length === 0"
                    size="small"
                    @click="unbindSelected"
                  >
                    &larr; 取消绑定
                  </el-button>
                </div>

                <!-- 已绑定 -->
                <div class="transfer-panel">
                  <div class="panel-header">
                    <span>已绑定</span>
                    <span class="panel-count">{{ boundServices.length }}/{{ form.boundServiceIds!.length }}</span>
                  </div>
                  <el-input
                    v-model="boundFilter"
                    placeholder="请输入服务名称"
                    size="small"
                    class="panel-search"
                    clearable
                  />
                  <div class="panel-body">
                    <el-checkbox-group v-model="selectedBound">
                      <el-checkbox
                        v-for="s in boundServices"
                        :key="s.id"
                        :value="s.id"
                        class="panel-item"
                      >
                        {{ s.name }}
                      </el-checkbox>
                    </el-checkbox-group>
                    <div v-if="boundServices.length === 0" class="panel-empty">无数据</div>
                  </div>
                </div>
              </div>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- ==================== Tab 4: 高级设置 ==================== -->
        <el-tab-pane label="高级设置" name="advanced">
          <el-form :model="form" label-width="120px" label-position="right" class="editor-form">
            <!-- 排序 -->
            <el-form-item label="排序">
              <el-input-number
                v-model="form.sort"
                :min="0"
                controls-position="right"
              />
            </el-form-item>

            <!-- 虚拟单量 -->
            <el-form-item label="虚拟单量">
              <el-input-number
                v-model="form.virtualOrderCount"
                :min="0"
                controls-position="right"
              />
            </el-form-item>

            <!-- 微信号 -->
            <el-form-item label="微信号">
              <el-input v-model="form.wechatId" placeholder="请输入微信号" maxlength="50" />
            </el-form-item>

            <!-- 微信解锁价格 -->
            <el-form-item label="微信解锁价格">
              <el-input-number
                v-model="form.wechatUnlockPrice"
                :min="0"
                :precision="2"
                controls-position="right"
                placeholder="请输入微信解锁价格"
              />
            </el-form-item>

            <!-- 绑定上级代理 -->
            <el-form-item label="绑定上级代理">
              <el-select
                v-model="form.agencyId"
                placeholder="点击选择"
                filterable
                clearable
                style="width: 100%"
              >
                <el-option
                  v-for="ag in agencyOptions"
                  :key="ag.agencyId"
                  :label="ag.name"
                  :value="ag.agencyId"
                />
              </el-select>
            </el-form-item>

            <!-- 绑定上级分销 -->
            <el-form-item label="绑定上级分销">
              <el-select
                v-model="form.distributorId"
                placeholder="点击选择"
                filterable
                clearable
                style="width: 100%"
              >
                <el-option
                  v-for="dist in distributorOptions"
                  :key="dist.distributorId"
                  :label="dist.displayName"
                  :value="dist.distributorId"
                />
              </el-select>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 底部操作栏 -->
    <div class="editor-footer">
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" :loading="saving" @click="handleSave">
        {{ saving ? '保存中...' : '保存' }}
      </el-button>
    </div>
  </div>
</template>

<script lang="ts">
import { Plus, VideoPlay } from '@element-plus/icons-vue';

export default {
  components: { Plus, VideoPlay },
};
</script>

<style scoped>
.escort-editor {
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 120px);
  background: #fff;
  border-radius: 8px;
  padding: 20px 24px;
}

.editor-header {
  margin-bottom: 20px;
}

.page-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.editor-body {
  flex: 1;
}

.editor-form {
  max-width: 720px;
  padding: 16px 0;
}

.editor-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
  margin-top: 20px;
}

/* 图片上传 */
.image-uploader {
  width: 100px;
  height: 100px;
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: border-color 0.3s;
}

.image-uploader:hover {
  border-color: #409eff;
}

.avatar-preview {
  width: 100px;
  height: 100px;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #8c939d;
  font-size: 12px;
  gap: 4px;
}

.image-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.image-item {
  width: 100px;
  height: 100px;
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  overflow: hidden;
  position: relative;
  cursor: pointer;
  transition: border-color 0.3s;
}

.image-item:hover {
  border-color: #409eff;
}

.image-preview {
  width: 100%;
  height: 100%;
}

.image-remove {
  position: absolute;
  top: 0;
  right: 0;
  width: 20px;
  height: 20px;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 14px;
  border-radius: 0 0 0 6px;
}

.video-thumb {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  gap: 4px;
}

.video-icon {
  color: #409eff;
}

.video-label {
  font-size: 12px;
  color: #606266;
}

.unit-text {
  margin-left: 8px;
  color: #909399;
}

/* 服务穿梭框 */
.service-transfer {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  width: 100%;
}

.transfer-panel {
  flex: 1;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  overflow: hidden;
  min-height: 280px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: #f5f7fa;
  border-bottom: 1px solid #dcdfe6;
  font-size: 14px;
  font-weight: 500;
}

.panel-count {
  font-size: 12px;
  color: #909399;
}

.panel-search {
  padding: 8px;
}

.panel-body {
  padding: 8px 12px;
  max-height: 200px;
  overflow-y: auto;
}

.panel-item {
  display: block;
  margin: 4px 0;
}

.panel-empty {
  text-align: center;
  color: #c0c4cc;
  padding: 20px 0;
  font-size: 14px;
}

.transfer-buttons {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-self: center;
  padding: 0 4px;
}
</style>
