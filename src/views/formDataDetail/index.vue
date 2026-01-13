<template>
  <div class="w-full min-h-screen bg-gray-50 py-8">
    <div class="max-w-5xl mx-auto px-4">
      <!-- 返回按钮 -->
      <div class="mb-6">
        <ElButton @click="goBack" class="mb-4">
          <ElIcon class="mr-2"><ArrowLeft /></ElIcon>
          返回列表
        </ElButton>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="flex justify-center items-center py-20">
        <ElIcon class="is-loading text-4xl text-blue-500"><Loading /></ElIcon>
      </div>

      <!-- 错误状态 -->
      <div v-else-if="error" class="text-center py-20">
        <div class="text-6xl mb-4">⚠️</div>
        <p class="text-red-500 text-lg mb-4">{{ error }}</p>
        <ElButton type="primary" @click="loadFormData">重新加载</ElButton>
      </div>

      <!-- 表单数据详情 -->
      <div v-else-if="formData" class="space-y-6">
        <!-- 基本信息卡片 -->
        <div class="bg-white rounded-lg shadow-md p-6">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-2xl font-bold text-gray-800">表单数据详情</h2>
            <div class="flex items-center gap-3">
              <ElTag :type="formData.status === 1 ? 'success' : 'danger'" size="large">
                {{ formData.status === 1 ? '有效' : '作废' }}
              </ElTag>
              <ElButton size="small" @click="copyAllData">
                <ElIcon class="mr-1"><CopyDocument /></ElIcon>
                复制全部
              </ElButton>
            </div>
          </div>

          <ElDescriptions :column="2" border>
            <ElDescriptionsItem label="数据ID" label-class-name="font-semibold">
              {{ formData.id }}
            </ElDescriptionsItem>
            <ElDescriptionsItem label="表单ID" label-class-name="font-semibold">
              <span class="font-mono text-sm">{{ formData.formId }}</span>
            </ElDescriptionsItem>
            <ElDescriptionsItem label="Schema版本" label-class-name="font-semibold">
              {{ formData.schemaVersion }}
            </ElDescriptionsItem>
            <ElDescriptionsItem label="提交时间" label-class-name="font-semibold">
              {{ formatDateTime(formData.submitTime) }}
            </ElDescriptionsItem>
          </ElDescriptions>
        </div>

        <!-- 表单字段数据卡片 -->
        <div class="bg-white rounded-lg shadow-md p-6">
          <div class="flex items-center justify-between mb-6">
            <h3 class="text-xl font-semibold text-gray-800">表单字段数据</h3>
            <ElButton size="small" @click="copyFormData">
              <ElIcon class="mr-1"><CopyDocument /></ElIcon>
              复制字段数据
            </ElButton>
          </div>

          <!-- 如果有表单Schema，按字段渲染 -->
          <div v-if="formSchema && formSchema.fields" class="space-y-4">
            <div
              v-for="field in renderableFields"
              :key="field.id"
              class="border-b border-gray-200 pb-4 last:border-b-0"
            >
              <div class="flex items-start justify-between">
                <div class="flex-1">
                  <div class="flex items-center gap-2 mb-2">
                    <span class="font-semibold text-gray-700">{{ field.title }}</span>
                    <ElTag size="small" type="info">{{ getFieldTypeLabel(field.type) }}</ElTag>
                  </div>
                  <div class="text-gray-900 bg-gray-50 rounded px-3 py-2">
                    {{ getFieldValue(field.id) || '-' }}
                  </div>
                  <div v-if="field.description" class="text-sm text-gray-500 mt-1">
                    {{ field.description }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 如果没有Schema，显示原始JSON -->
          <div v-else class="bg-gray-50 rounded-lg p-4">
            <pre class="text-sm text-gray-700 whitespace-pre-wrap overflow-x-auto">{{
              JSON.stringify(formData.formDataJson, null, 2)
            }}</pre>
          </div>
        </div>

        <!-- 扩展信息卡片 -->
        <div v-if="formData.extInfo" class="bg-white rounded-lg shadow-md p-6">
          <div class="flex items-center justify-between mb-6">
            <h3 class="text-xl font-semibold text-gray-800">扩展信息</h3>
            <ElButton size="small" @click="copyExtInfo">
              <ElIcon class="mr-1"><CopyDocument /></ElIcon>
              复制扩展信息
            </ElButton>
          </div>

          <div class="bg-gray-50 rounded-lg p-4">
            <pre class="text-sm text-gray-700 whitespace-pre-wrap overflow-x-auto">{{
              JSON.stringify(formData.extInfo, null, 2)
            }}</pre>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="bg-white rounded-lg shadow-md p-6">
          <div class="flex justify-center gap-4">
            <ElButton :type="formData.status === 1 ? 'warning' : 'success'" @click="toggleStatus">
              {{ formData.status === 1 ? '作废数据' : '恢复数据' }}
            </ElButton>
            <ElButton type="danger" @click="deleteData">删除数据</ElButton>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="text-center py-20">
        <div class="text-6xl mb-4">📝</div>
        <p class="text-gray-500 text-lg">未找到表单数据</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowLeft, Loading, CopyDocument } from '@element-plus/icons-vue';
import {
  fetchFormDataById,
  updateFormDataStatus,
  deleteFormData,
  parseFormDataVO,
  type FormData,
} from '@/service/api/formData';
import { fetchFormSchemaByFormId, type FormSchema } from '@/service/api/formSchema';

// 表单字段接口
interface FormField {
  id: string;
  title: string;
  type: string;
  description?: string;
  readable: boolean;
}

const route = useRoute();
const router = useRouter();

// 响应式数据
const loading = ref(false);
const error = ref('');
const formData = ref<FormData | null>(null);
const formSchema = ref<FormSchema | null>(null);

// 计算可渲染的字段
const renderableFields = computed(() => {
  if (!formSchema.value?.fields) return [];
  return (formSchema.value.fields as FormField[]).filter((field) => field.readable);
});

// 获取字段类型标签
const getFieldTypeLabel = (type: string) => {
  const typeMap: Record<string, string> = {
    input: '单行文本',
    textarea: '多行文本',
    select: '下拉选择',
    radio: '单选',
    checkbox: '多选',
    date: '日期',
    datetime: '日期时间',
    number: '数字',
  };
  return typeMap[type] || type;
};

// 获取字段值
const getFieldValue = (fieldId: string) => {
  if (!formData.value?.formDataJson) return '';
  return formData.value.formDataJson[fieldId];
};

// 格式化日期时间
const formatDateTime = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

// 加载表单数据
const loadFormData = async () => {
  const id = route.query.id as string;

  if (!id) {
    error.value = '缺少数据ID参数';
    return;
  }

  loading.value = true;
  error.value = '';

  try {
    const { data, error: apiError } = await fetchFormDataById(Number(id));

    if (apiError) {
      error.value = apiError.message || '加载数据失败';
      return;
    }

    if (!data) {
      error.value = '未找到数据';
      return;
    }

    // 解析VO为前端使用的数据格式
    formData.value = parseFormDataVO(data);

    // 加载对应的表单Schema
    await loadFormSchema(formData.value.formId);
  } catch (e) {
    error.value = '加载数据时发生错误';
    console.error('加载数据错误:', e);
  } finally {
    loading.value = false;
  }
};

// 加载表单Schema
const loadFormSchema = async (formId: string) => {
  try {
    const { data, error: apiError } = await fetchFormSchemaByFormId(formId);

    if (apiError || !data) {
      console.warn('加载表单Schema失败，将显示原始JSON数据');
      return;
    }

    // 解析 fields 字段
    if (typeof data.fields === 'string') {
      try {
        data.fields = JSON.parse(data.fields);
      } catch (e) {
        console.warn('解析表单字段失败');
        return;
      }
    }

    formSchema.value = data;
  } catch (e) {
    console.warn('加载表单Schema时发生错误:', e);
  }
};

// 返回列表
const goBack = () => {
  // 返回上级页面
  router.go(-1);
};

// 复制全部数据
const copyAllData = async () => {
  if (!formData.value) return;

  try {
    const dataText = JSON.stringify(formData.value, null, 2);
    await navigator.clipboard.writeText(dataText);
    ElMessage.success('全部数据已复制到剪贴板');
  } catch {
    ElMessage.error('复制失败');
  }
};

// 复制表单数据
const copyFormData = async () => {
  if (!formData.value?.formDataJson) return;

  try {
    const dataText = JSON.stringify(formData.value.formDataJson, null, 2);
    await navigator.clipboard.writeText(dataText);
    ElMessage.success('字段数据已复制到剪贴板');
  } catch {
    ElMessage.error('复制失败');
  }
};

// 复制扩展信息
const copyExtInfo = async () => {
  if (!formData.value?.extInfo) return;

  try {
    const dataText = JSON.stringify(formData.value.extInfo, null, 2);
    await navigator.clipboard.writeText(dataText);
    ElMessage.success('扩展信息已复制到剪贴板');
  } catch {
    ElMessage.error('复制失败');
  }
};

// 切换状态
const toggleStatus = async () => {
  if (!formData.value) return;

  const action = formData.value.status === 1 ? '作废' : '恢复';
  try {
    await ElMessageBox.confirm(`确定要${action}这条数据吗？`, '确认操作', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });

    const newStatus = formData.value.status === 1 ? 0 : 1;
    const { error: apiError } = await updateFormDataStatus(formData.value.id, newStatus);

    if (apiError) {
      ElMessage.error(apiError.message || `${action}失败`);
      return;
    }

    formData.value.status = newStatus;
    ElMessage.success(`${action}成功`);
  } catch {
    // 用户取消操作
  }
};

// 删除数据
const deleteData = async () => {
  if (!formData.value) return;

  try {
    await ElMessageBox.confirm('确定要删除这条数据吗？删除后无法恢复！', '确认删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error',
    });

    const { error: apiError } = await deleteFormData(formData.value.id);

    if (apiError) {
      ElMessage.error(apiError.message || '删除失败');
      return;
    }

    ElMessage.success('删除成功');
    setTimeout(() => {
      router.push('/formDataList');
    }, 1000);
  } catch {
    // 用户取消操作
  }
};

// 组件挂载时加载数据
onMounted(() => {
  loadFormData();
});
</script>

<style scoped>
/* 使用 UnoCSS 类名，无需额外样式 */
</style>
