<script setup lang="ts">
import { ElMessage } from 'element-plus';
import type { UploadRequestOptions } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { fetchServiceCategories } from '@/api/service-categories';
import {
  createService,
  fetchServiceDetail,
  updateService,
} from '@/api/services';
import { getBackendErrorMessage } from '@/api/http';
import { uploadAdminImage } from '@/api/uploads';
import type { CreateServicePayload, ServiceCategoryItem } from '@/types/admin';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const saving = ref(false);
const coverUploading = ref(false);
const carouselUploading = ref(false);
const activeTab = ref('basic');
const categories = ref<ServiceCategoryItem[]>([]);

const isEdit = computed(() => Boolean(route.params.serviceId));
const pageTitle = computed(() => (isEdit.value ? '修改服务' : '新增服务'));

const form = reactive<CreateServicePayload>({
  serviceName: '',
  subtitle: '',
  categoryId: '',
  categoryName: '',
  coverImage: '',
  carouselImages: [],
  videoCoverUrl: '',
  videoUrl: '',
  serviceCities: [],
  serviceDurationMinutes: 60,
  escortMinPrice: 0,
  escortMaxPrice: 0,
  price: 0,
  originalPrice: 0,
  visible: true,
  serviceIntroduction: '',
  orderNotice: '',
  forbiddenDescription: '',
  minimumServiceMinutes: 60,
  virtualOrderCount: 0,
  minimumSelectableQuantity: 0,
  minimumAddQuantity: 0,
  forceUpdatePrice: false,
  forcedPrice: 0,
  memberOnly: false,
  carFeeMode: 'distance',
  timeDisplayFormat: 'hour',
  sort: 0,
});

const cityOptions = [
  '海南省/三亚市',
  '重庆市/重庆市',
  '广东省/广州市',
  '广东省/深圳市',
  '广东省/珠海市',
  '广东省/佛山市',
  '北京市/北京市',
  '上海市/上海市',
  '四川省/成都市',
  '浙江省/杭州市',
];

function back() {
  void router.push('/services/list');
}

function applyCategoryName() {
  const selected = categories.value.find((item) => item.categoryId === form.categoryId);
  form.categoryName = selected?.categoryName ?? '';
}

async function loadCategories() {
  try {
    const result = await fetchServiceCategories({ visible: 'true' });
    categories.value = result.categories;
  } catch {
    categories.value = [];
  }
}

async function loadDetail() {
  if (!isEdit.value) return;
  loading.value = true;
  try {
    const detail = await fetchServiceDetail(String(route.params.serviceId));
    Object.assign(form, {
      serviceName: detail.serviceName,
      subtitle: detail.subtitle,
      categoryId: detail.categoryId,
      categoryName: detail.categoryName,
      coverImage: detail.coverImage,
      carouselImages: [...detail.carouselImages],
      videoCoverUrl: detail.videoCoverUrl,
      videoUrl: detail.videoUrl,
      serviceCities: [...detail.serviceCities],
      serviceDurationMinutes: detail.serviceDurationMinutes,
      escortMinPrice: detail.escortMinPrice,
      escortMaxPrice: detail.escortMaxPrice,
      price: detail.price,
      originalPrice: detail.originalPrice,
      visible: detail.visible,
      serviceIntroduction: detail.serviceIntroduction,
      orderNotice: detail.orderNotice,
      forbiddenDescription: detail.forbiddenDescription,
      minimumServiceMinutes: detail.minimumServiceMinutes,
      virtualOrderCount: detail.virtualOrderCount,
      minimumSelectableQuantity: detail.minimumSelectableQuantity,
      minimumAddQuantity: detail.minimumAddQuantity,
      forceUpdatePrice: detail.forceUpdatePrice,
      forcedPrice: detail.forcedPrice,
      memberOnly: detail.memberOnly,
      carFeeMode: detail.carFeeMode,
      timeDisplayFormat: detail.timeDisplayFormat,
      sort: detail.sort,
    });
  } catch (error) {
    ElMessage.error(getBackendErrorMessage(error, '加载服务详情失败'));
  } finally {
    loading.value = false;
  }
}

function removeCarouselImage(index: number) {
  form.carouselImages.splice(index, 1);
}

function isImageFile(file: File): boolean {
  return file.type.startsWith('image/');
}

type UploadError = Parameters<UploadRequestOptions['onError']>[0];

function uploadError(message: string): UploadError {
  const error = new Error(message) as UploadError;
  error.status = 0;
  error.method = 'POST';
  error.url = '/admin/uploads/images';
  return error;
}

async function uploadCoverImage(options: UploadRequestOptions) {
  const file = options.file;
  if (!isImageFile(file)) {
    ElMessage.warning('请选择图片文件');
    options.onError(uploadError('Only image files can be uploaded'));
    return;
  }

  coverUploading.value = true;
  try {
    const uploaded = await uploadAdminImage(file);
    form.coverImage = uploaded.url;
    options.onSuccess(uploaded);
    ElMessage.success('封面图上传成功');
  } catch (error) {
    options.onError(uploadError(error instanceof Error ? error.message : 'Upload failed'));
    ElMessage.error(getBackendErrorMessage(error, '封面图上传失败'));
  } finally {
    coverUploading.value = false;
  }
}

async function uploadCarouselImage(options: UploadRequestOptions) {
  const file = options.file;
  if (!isImageFile(file)) {
    ElMessage.warning('请选择图片文件');
    options.onError(uploadError('Only image files can be uploaded'));
    return;
  }

  carouselUploading.value = true;
  try {
    const uploaded = await uploadAdminImage(file);
    form.carouselImages.push(uploaded.url);
    options.onSuccess(uploaded);
    ElMessage.success('轮播图上传成功');
  } catch (error) {
    options.onError(uploadError(error instanceof Error ? error.message : 'Upload failed'));
    ElMessage.error(getBackendErrorMessage(error, '轮播图上传失败'));
  } finally {
    carouselUploading.value = false;
  }
}

async function submit() {
  if (!form.serviceName.trim()) {
    activeTab.value = 'basic';
    ElMessage.warning('请输入服务名称');
    return;
  }
  if (!form.categoryId) {
    activeTab.value = 'basic';
    ElMessage.warning('请选择服务分类');
    return;
  }
  applyCategoryName();
  saving.value = true;
  try {
    const payload = {
      ...form,
      carouselImages: form.carouselImages.filter((item) => item.trim()),
      serviceCities: form.serviceCities.filter(Boolean),
    };
    if (isEdit.value) {
      await updateService(String(route.params.serviceId), payload);
      ElMessage.success('服务已更新');
    } else {
      await createService(payload);
      ElMessage.success('服务已新增');
    }
    back();
  } catch (error) {
    ElMessage.error(getBackendErrorMessage(error, isEdit.value ? '更新失败' : '创建失败'));
  } finally {
    saving.value = false;
  }
}

onMounted(() => {
  void Promise.all([loadCategories(), loadDetail()]);
});
</script>

<template>
  <div class="service-editor-page" v-loading="loading">
    <div class="page-head">
      <el-button link @click="back">返回</el-button>
      <span>/</span>
      <strong>{{ pageTitle }}</strong>
    </div>

    <el-card shadow="never" class="editor-card">
      <el-tabs v-model="activeTab" class="editor-tabs">
        <el-tab-pane label="基础设置" name="basic">
          <el-form :model="form" label-width="120px" class="service-form">
            <el-form-item label="服务名称" required>
              <el-input v-model="form.serviceName" placeholder="请输入服务名称" />
            </el-form-item>
            <el-form-item label="副标题">
              <el-input v-model="form.subtitle" placeholder="请输入副标题" />
            </el-form-item>
            <el-form-item label="服务分类" required>
              <el-select v-model="form.categoryId" placeholder="请选择服务分类" @change="applyCategoryName">
                <el-option
                  v-for="item in categories"
                  :key="item.categoryId"
                  :label="item.categoryName"
                  :value="item.categoryId"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="服务时长">
              <el-input-number v-model="form.serviceDurationMinutes" :min="0" controls-position="right" />
            </el-form-item>
            <el-form-item label="达人最低价格">
              <el-input-number v-model="form.escortMinPrice" :min="0" :precision="2" controls-position="right" />
            </el-form-item>
            <el-form-item label="达人最高价格">
              <el-input-number v-model="form.escortMaxPrice" :min="0" :precision="2" controls-position="right" />
            </el-form-item>
            <el-form-item label="价格">
              <el-input-number v-model="form.price" :min="0" :precision="2" controls-position="right" />
            </el-form-item>
            <el-form-item label="服务原价">
              <el-input-number v-model="form.originalPrice" :min="0" :precision="2" controls-position="right" />
            </el-form-item>
            <el-form-item label="是否显示">
              <el-radio-group v-model="form.visible">
                <el-radio :label="false">隐藏</el-radio>
                <el-radio :label="true">显示</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="封面图">
              <div class="image-upload-section">
                <div v-if="form.coverImage" class="uploaded-image cover-uploaded">
                  <el-image :src="form.coverImage" fit="cover" class="uploaded-preview" />
                  <el-upload
                    class="inline-upload"
                    :show-file-list="false"
                    accept="image/*"
                    :http-request="uploadCoverImage"
                  >
                    <el-button size="small" :loading="coverUploading">重新上传</el-button>
                  </el-upload>
                  <el-button size="small" @click="form.coverImage = ''">删除</el-button>
                </div>
                <el-upload
                  v-else
                  class="image-upload"
                  :show-file-list="false"
                  accept="image/*"
                  :http-request="uploadCoverImage"
                >
                  <div class="upload-tile" v-loading="coverUploading">
                    <span class="upload-plus">+</span>
                    <span>上传</span>
                  </div>
                </el-upload>
              </div>
            </el-form-item>
            <el-form-item label="轮播图">
              <div class="image-upload-section">
                <div class="carousel-upload-list">
                  <div
                    v-for="(image, index) in form.carouselImages"
                    :key="`${image}-${index}`"
                    class="uploaded-image carousel-image"
                  >
                    <el-image :src="image" fit="cover" class="uploaded-preview" />
                    <span v-if="index === 0" class="cover-badge">封面</span>
                    <button type="button" class="image-remove" @click="removeCarouselImage(index)">
                      ×
                    </button>
                  </div>
                  <el-upload
                    class="image-upload"
                    :show-file-list="false"
                    accept="image/*"
                    multiple
                    :http-request="uploadCarouselImage"
                  >
                    <div class="upload-tile" v-loading="carouselUploading">
                      <span class="upload-plus">+</span>
                      <span>上传</span>
                    </div>
                  </el-upload>
                </div>
                <el-upload
                  class="continue-upload"
                  :show-file-list="false"
                  accept="image/*"
                  multiple
                  :http-request="uploadCarouselImage"
                >
                  <el-button class="continue-upload-button" :loading="carouselUploading">
                    继续上传
                  </el-button>
                </el-upload>
                <p class="upload-tip">支持上传多张图片，首张将作为封面；图片超过 1 张时将自动开启轮播。</p>
                <p class="upload-count">已完成上传 {{ form.carouselImages.length }} 张</p>
              </div>
            </el-form-item>
            <el-form-item label="视频封面">
              <el-input v-model="form.videoCoverUrl" placeholder="请输入视频封面地址" />
            </el-form-item>
            <el-form-item label="视频地址">
              <el-input v-model="form.videoUrl" placeholder="请输入视频地址" />
            </el-form-item>
            <el-form-item label="服务城市">
              <el-select v-model="form.serviceCities" multiple filterable allow-create placeholder="请选择服务城市">
                <el-option
                  v-for="item in cityOptions"
                  :key="item"
                  :label="item"
                  :value="item"
                />
              </el-select>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="服务介绍" name="introduction">
          <div class="rich-editor">
            <div class="editor-toolbar">
              <span>正文</span>
              <el-button size="small">B</el-button>
              <el-button size="small">U</el-button>
              <el-button size="small">I</el-button>
              <el-button size="small">列表</el-button>
              <el-button size="small">图片</el-button>
            </div>
            <el-input v-model="form.serviceIntroduction" type="textarea" :rows="18" resize="none" />
          </div>
        </el-tab-pane>

        <el-tab-pane label="下单须知" name="notice">
          <div class="rich-editor">
            <div class="editor-toolbar">
              <span>正文</span>
              <el-button size="small">B</el-button>
              <el-button size="small">U</el-button>
              <el-button size="small">I</el-button>
              <el-button size="small">列表</el-button>
              <el-button size="small">图片</el-button>
            </div>
            <el-input v-model="form.orderNotice" type="textarea" :rows="18" resize="none" />
          </div>
        </el-tab-pane>

        <el-tab-pane label="禁忌说明" name="forbidden">
          <div class="rich-editor">
            <div class="editor-toolbar">
              <span>正文</span>
              <el-button size="small">B</el-button>
              <el-button size="small">U</el-button>
              <el-button size="small">I</el-button>
              <el-button size="small">列表</el-button>
              <el-button size="small">图片</el-button>
            </div>
            <el-input v-model="form.forbiddenDescription" type="textarea" :rows="18" resize="none" />
          </div>
        </el-tab-pane>

        <el-tab-pane label="高级设置" name="advanced">
          <el-form :model="form" label-width="140px" class="service-form">
            <el-form-item label="最低服务时间">
              <el-input-number v-model="form.minimumServiceMinutes" :min="0" controls-position="right" />
              <span class="unit-text">分钟</span>
            </el-form-item>
            <el-form-item label="虚拟订单量">
              <el-input-number v-model="form.virtualOrderCount" :min="0" controls-position="right" />
            </el-form-item>
            <el-form-item label="最低选用份数">
              <el-input-number v-model="form.minimumSelectableQuantity" :min="0" controls-position="right" />
            </el-form-item>
            <el-form-item label="加钟最低份数">
              <el-input-number v-model="form.minimumAddQuantity" :min="0" controls-position="right" />
            </el-form-item>
            <el-form-item label="强制更新服务价格">
              <el-switch v-model="form.forceUpdatePrice" />
            </el-form-item>
            <el-form-item label="强制服务价格">
              <el-input-number v-model="form.forcedPrice" :min="0" :precision="2" controls-position="right" />
            </el-form-item>
            <el-form-item label="是否为会员专享">
              <el-switch v-model="form.memberOnly" />
            </el-form-item>
            <el-form-item label="是否免车费">
              <el-radio-group v-model="form.carFeeMode">
                <el-radio label="distance">按距离收费</el-radio>
                <el-radio label="free">免收车费</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="时间显示格式">
              <el-radio-group v-model="form.timeDisplayFormat">
                <el-radio label="hour">小时</el-radio>
                <el-radio label="minute">分钟</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="排序">
              <el-input-number v-model="form.sort" :min="0" controls-position="right" />
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>

      <div class="editor-footer">
        <el-button @click="back">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submit">保存</el-button>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.service-editor-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.page-head {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #4a5568;
}

.editor-card :deep(.el-card__body) {
  padding: 16px 20px 20px;
}

.service-form {
  max-width: 720px;
  padding-top: 8px;
}

.service-form :deep(.el-select),
.service-form :deep(.el-input-number) {
  width: 100%;
}

.image-upload-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
}

.carousel-upload-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.uploaded-image,
.upload-tile {
  position: relative;
  width: 128px;
  height: 128px;
  border-radius: 8px;
  overflow: hidden;
}

.uploaded-image {
  border: 1px solid #dcdfe6;
}

.cover-uploaded {
  display: flex;
  align-items: center;
  gap: 12px;
  width: auto;
  height: auto;
  border: 0;
  overflow: visible;
}

.uploaded-preview {
  width: 128px;
  height: 128px;
  border-radius: 8px;
}

.upload-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: 1px dashed #dcdfe6;
  color: #303133;
  background: #fff;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    color 0.2s ease;
}

.upload-tile:hover {
  border-color: #409eff;
  color: #409eff;
}

.upload-plus {
  font-size: 28px;
  line-height: 1;
}

.image-remove {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 999px;
  color: #fff;
  background: rgba(0, 0, 0, 0.55);
  cursor: pointer;
}

.cover-badge {
  position: absolute;
  left: 6px;
  top: 6px;
  padding: 2px 6px;
  border-radius: 999px;
  color: #fff;
  background: rgba(64, 158, 255, 0.92);
  font-size: 12px;
}

.continue-upload-button {
  align-self: flex-start;
}

.inline-upload,
.continue-upload {
  display: inline-flex;
}

.upload-tip,
.upload-count {
  margin: 0;
  color: #8a6d55;
  line-height: 1.6;
}

.upload-count {
  color: #8c6f5c;
}

.rich-editor {
  border: 1px solid #dcdfe6;
  min-height: 400px;
}

.editor-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-bottom: 1px solid #ebeef5;
  background: #fff;
}

.rich-editor :deep(textarea) {
  border: 0;
  border-radius: 0;
}

.unit-text {
  margin-left: 10px;
  color: #8a96aa;
}

.editor-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 18px;
}
</style>
