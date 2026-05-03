<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';

import {
  createSystemNotice,
  deleteSystemNotice,
  fetchSystemNotices,
  updateSystemNotice,
} from '@/api/system-notices';
import { getBackendErrorMessage } from '@/api/http';
import type {
  CreateSystemNoticePayload,
  SystemNoticeItem,
  SystemNoticeQuery,
} from '@/types/admin';

const loading = ref(false);
const submitting = ref(false);
const dialogVisible = ref(false);
const editingNoticeId = ref('');
const selectedRows = ref<SystemNoticeItem[]>([]);
const rows = ref<SystemNoticeItem[]>([]);

const filters = reactive<SystemNoticeQuery>({
  title: '',
});

const form = reactive<CreateSystemNoticePayload>({
  title: '',
  imageUrl: '',
  jumpUrl: '',
  visible: true,
  startAt: '',
  endAt: '',
});

const total = computed(() => rows.value.length);
const dialogTitle = computed(() => (editingNoticeId.value ? '编辑系统公告' : '新增系统公告'));

async function load() {
  loading.value = true;
  try {
    const result = await fetchSystemNotices({ ...filters });
    rows.value = result.notices;
  } finally {
    loading.value = false;
  }
}

function resetFilters() {
  filters.title = '';
  void load();
}

function handleSelectionChange(selection: SystemNoticeItem[]) {
  selectedRows.value = selection;
}

function statusLabel(visible: boolean) {
  return visible ? '显示' : '隐藏';
}

function openCreateDialog() {
  editingNoticeId.value = '';
  Object.assign(form, {
    title: '',
    imageUrl: '',
    jumpUrl: '',
    visible: true,
    startAt: '',
    endAt: '',
  });
  dialogVisible.value = true;
}

function openEditDialog(row: SystemNoticeItem) {
  editingNoticeId.value = row.noticeId;
  Object.assign(form, {
    title: row.title,
    imageUrl: row.imageUrl,
    jumpUrl: row.jumpUrl,
    visible: row.visible,
    startAt: row.startAt,
    endAt: row.endAt,
  });
  dialogVisible.value = true;
}

async function submitNotice() {
  if (!form.title.trim()) {
    ElMessage.warning('请输入通知标题');
    return;
  }
  if (form.startAt && form.endAt && form.startAt > form.endAt) {
    ElMessage.warning('结束时间不能早于开始时间');
    return;
  }
  submitting.value = true;
  try {
    if (editingNoticeId.value) {
      await updateSystemNotice(editingNoticeId.value, { ...form });
      ElMessage.success('系统公告已更新');
    } else {
      await createSystemNotice({ ...form });
      ElMessage.success('系统公告已新增');
    }
    dialogVisible.value = false;
    await load();
  } catch (error) {
    ElMessage.error(getBackendErrorMessage(error));
  } finally {
    submitting.value = false;
  }
}

async function removeNotice(row: SystemNoticeItem) {
  try {
    await ElMessageBox.confirm(`确认删除系统公告 ${row.title}？`, '删除系统公告', {
      type: 'warning',
    });
    await deleteSystemNotice(row.noticeId);
    ElMessage.success('系统公告已删除');
    await load();
  } catch (error) {
    if (error === 'cancel') return;
    ElMessage.error(getBackendErrorMessage(error));
  }
}

async function removeSelectedNotices() {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先选择系统公告');
    return;
  }
  try {
    await ElMessageBox.confirm(`确认删除 ${selectedRows.value.length} 条系统公告？`, '批量删除', {
      type: 'warning',
    });
    await Promise.all(selectedRows.value.map((item) => deleteSystemNotice(item.noticeId)));
    ElMessage.success('已删除选中的系统公告');
    await load();
  } catch (error) {
    if (error === 'cancel') return;
    ElMessage.error(getBackendErrorMessage(error));
  }
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="system-notice-page">
    <el-card shadow="never" class="filter-card">
      <el-form :model="filters" label-width="74px" class="filter-form">
        <el-row :gutter="18">
          <el-col :span="5">
            <el-form-item label="通知标题">
              <el-input v-model="filters.title" clearable placeholder="请输入通知标题" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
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
        <el-button type="primary" @click="openCreateDialog">+ 新增</el-button>
        <el-button @click="removeSelectedNotices">删除</el-button>
      </div>

      <el-table
        :data="rows"
        v-loading="loading"
        class="notice-table"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="46" />
        <el-table-column prop="title" label="通知标题" min-width="220" />
        <el-table-column label="公告图片" min-width="180">
          <template #default="{ row }: { row: SystemNoticeItem }">
            <el-image :src="row.imageUrl" fit="cover" class="notice-thumb">
              <template #error>
                <div class="image-fallback">暂无数据</div>
              </template>
            </el-image>
          </template>
        </el-table-column>
        <el-table-column prop="jumpUrl" label="跳转地址" min-width="220" />
        <el-table-column label="显示状态" min-width="120">
          <template #default="{ row }: { row: SystemNoticeItem }">
            <el-tag :type="row.visible ? 'success' : 'info'" effect="light">
              {{ statusLabel(row.visible) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="startAt" label="开始显示时间" min-width="170" />
        <el-table-column prop="endAt" label="结束显示时间" min-width="170" />
        <el-table-column label="操作" fixed="right" width="120">
          <template #default="{ row }: { row: SystemNoticeItem }">
            <el-button link type="primary" @click="openEditDialog(row)">编辑</el-button>
            <el-button link type="danger" @click="removeNotice(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pager">
        <span>共 {{ total }} 条</span>
        <el-select model-value="15" class="page-size">
          <el-option label="15条/页" value="15" />
        </el-select>
        <el-pagination :total="total" :page-size="15" layout="prev, pager, next" />
        <span>前往</span>
        <el-input model-value="1" class="page-input" />
        <span>页</span>
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="520px">
      <el-form :model="form" label-width="88px">
        <el-form-item label="通知标题">
          <el-input v-model="form.title" placeholder="请输入通知标题" />
        </el-form-item>
        <el-form-item label="公告图片">
          <el-input v-model="form.imageUrl" placeholder="请输入公告图片地址" />
          <el-image v-if="form.imageUrl" :src="form.imageUrl" fit="cover" class="dialog-thumb" />
        </el-form-item>
        <el-form-item label="跳转地址">
          <el-input v-model="form.jumpUrl" placeholder="请输入跳转地址" />
        </el-form-item>
        <el-form-item label="显示状态">
          <el-radio-group v-model="form.visible">
            <el-radio :label="false">隐藏</el-radio>
            <el-radio :label="true">显示</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="开始时间">
          <el-date-picker
            v-model="form.startAt"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            placeholder="选择开始显示时间"
          />
        </el-form-item>
        <el-form-item label="结束时间">
          <el-date-picker
            v-model="form.endAt"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            placeholder="选择结束显示时间"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitNotice">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.system-notice-page {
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
  padding: 18px;
}

.toolbar {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
}

.notice-thumb,
.image-fallback {
  width: 92px;
  height: 44px;
  border-radius: 6px;
}

.dialog-thumb {
  margin-top: 12px;
  width: 120px;
  height: 80px;
  border-radius: 6px;
}

.image-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #8a96aa;
  background: #f5f7fa;
}

.pager {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 16px;
  color: #5c677a;
}

.page-size {
  width: 116px;
}

.page-input {
  width: 54px;
}
</style>
