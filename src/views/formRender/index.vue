<template>
  <div class="w-full min-h-screen bg-gray-50 py-8">
    <div class="max-w-4xl mx-auto px-4">
      <!-- 加载状态 -->
      <div v-if="loading" class="flex justify-center items-center py-20">
        <ElIcon class="is-loading text-4xl text-blue-500"><Loading /></ElIcon>
      </div>

      <!-- 错误状态 -->
      <div v-else-if="error" class="text-center py-20">
        <div class="text-6xl mb-4">⚠️</div>
        <p class="text-red-500 text-lg mb-4">{{ error }}</p>
        <ElButton type="primary" @click="loadFormSchema">重新加载</ElButton>
      </div>

      <!-- 表单渲染 -->
      <div v-else-if="formSchema" class="bg-white rounded-lg shadow-md p-8">
        <!-- 表单头部 -->
        <div class="mb-8 pb-6 border-b border-gray-200">
          <h1 class="text-2xl font-bold text-gray-800 mb-2">{{ formSchema.formName }}</h1>
          <p v-if="formSchema.formDesc" class="text-gray-600">{{ formSchema.formDesc }}</p>
          <div class="flex items-center gap-4 mt-4 text-sm text-gray-500">
            <span>表单ID: {{ formSchema.formId }}</span>
            <span>版本: {{ formSchema.schemaVersion }}</span>
            <ElTag :type="formSchema.status === 1 ? 'success' : 'danger'" size="small">
              {{ formSchema.status === 1 ? '启用' : '禁用' }}
            </ElTag>
          </div>
        </div>

        <!-- 表单内容 -->
        <ElForm
          ref="formRef"
          :model="formData"
          :rules="formRules"
          label-position="top"
          class="space-y-6"
        >
          <div v-for="field in renderableFields" :key="field.id">
            <ElFormItem
              :label="field.showLabel ? field.title : ''"
              :prop="field.id"
              :class="getFieldWidthClass(field.fieldWidth)"
            >
              <!-- 字段描述 -->
              <template v-if="field.tips && field.description" #label>
                <div class="flex items-center gap-2">
                  <span>{{ field.title }}</span>
                  <ElTooltip :content="field.description" placement="top">
                    <ElIcon class="text-gray-400 cursor-help"><QuestionFilled /></ElIcon>
                  </ElTooltip>
                </div>
              </template>

              <!-- 单行文本输入 -->
              <ElInput
                v-if="field.type === 'input'"
                v-model="formData[field.id]"
                :placeholder="field.placeholder"
                :disabled="!field.editable"
                :prefix-icon="field.prefixIcon"
                :suffix-icon="field.suffixIcon"
                size="large"
                clearable
              />

              <!-- 多行文本输入 -->
              <ElInput
                v-else-if="field.type === 'textarea'"
                v-model="formData[field.id]"
                type="textarea"
                :placeholder="field.placeholder"
                :disabled="!field.editable"
                :rows="field.rows || 4"
                :autosize="field.autosize"
                resize="none"
              />

              <!-- 其他组件类型可以在这里扩展 -->
            </ElFormItem>
          </div>
        </ElForm>

        <!-- 表单操作按钮 -->
        <div class="flex justify-center gap-4 mt-8 pt-6 border-t border-gray-200">
          <ElButton size="large" @click="resetForm">重置</ElButton>
          <ElButton type="primary" size="large" @click="submitForm" :loading="submitting">
            提交
          </ElButton>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="text-center py-20">
        <div class="text-6xl mb-4">📝</div>
        <p class="text-gray-500 text-lg">未找到表单</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Loading, QuestionFilled } from '@element-plus/icons-vue';
import { fetchFormSchemaByFormId, type FormSchema } from '@/service/api/formSchema';
import { submitFormData } from '@/service/api/formData';

// 表单字段接口
interface FormField {
  id: string;
  title: string;
  type: string;
  showLabel: boolean;
  placeholder: string;
  tips: boolean;
  description: string;
  readable: boolean;
  editable: boolean;
  fieldWidth: number;
  prefixIcon?: string;
  suffixIcon?: string;
  rows?: number;
  autosize?: {
    minRows: number;
    maxRows: number;
  };
  rules: {
    required?: boolean;
    message?: string;
    trigger?: string;
    max?: number;
    maxMessage?: string;
    min?: number;
    minMessage?: string;
    pattern?: string;
    patternMessage?: string;
  };
  defaultValue: string;
}

const route = useRoute();
const router = useRouter();
const formRef = ref();

// 响应式数据
const loading = ref(false);
const submitting = ref(false);
const error = ref('');
const formSchema = ref<FormSchema | null>(null);
const formData = reactive<Record<string, any>>({});
const formRules = reactive<Record<string, any>>({});

// 计算可渲染的字段（只显示 readable 为 true 的字段）
const renderableFields = computed(() => {
  if (!formSchema.value?.fields) return [];
  return formSchema.value.fields.filter((field: FormField) => field.readable);
});

// 获取字段宽度类名
const getFieldWidthClass = (width: number) => {
  if (width >= 1) return 'w-full';
  if (width >= 0.5) return 'w-1/2';
  if (width >= 0.33) return 'w-1/3';
  return 'w-full';
};

// 构建表单验证规则
const buildFormRules = (fields: FormField[]) => {
  fields.forEach((field) => {
    if (!field.rules || Object.keys(field.rules).length === 0) return;

    const rules: any[] = [];
    const fieldRules = field.rules;

    // 必填验证
    if (fieldRules.required) {
      rules.push({
        required: true,
        message: fieldRules.message || `请输入${field.title}`,
        trigger: fieldRules.trigger || 'blur',
      });
    }

    // 长度验证
    if (fieldRules.min !== undefined || fieldRules.max !== undefined) {
      const lengthRule: any = {
        trigger: fieldRules.trigger || 'blur',
      };

      if (fieldRules.min !== undefined) {
        lengthRule.min = fieldRules.min;
        lengthRule.message = fieldRules.minMessage || `长度不能少于${fieldRules.min}个字符`;
      }

      if (fieldRules.max !== undefined) {
        lengthRule.max = fieldRules.max;
        lengthRule.message = fieldRules.maxMessage || `长度不能超过${fieldRules.max}个字符`;
      }

      rules.push(lengthRule);
    }

    // 正则验证
    if (fieldRules.pattern) {
      rules.push({
        pattern: new RegExp(fieldRules.pattern),
        message: fieldRules.patternMessage || '格式不正确',
        trigger: fieldRules.trigger || 'blur',
      });
    }

    if (rules.length > 0) {
      formRules[field.id] = rules;
    }
  });
};

// 初始化表单数据
const initFormData = (fields: FormField[]) => {
  fields.forEach((field) => {
    formData[field.id] = field.defaultValue || '';
  });
};

// 加载表单Schema
const loadFormSchema = async () => {
  const formId = route.query.formId as string;

  if (!formId) {
    error.value = '缺少表单ID参数';
    return;
  }

  loading.value = true;
  error.value = '';

  try {
    const { data, error: apiError } = await fetchFormSchemaByFormId(formId);

    if (apiError) {
      error.value = apiError.message || '加载表单失败';
      return;
    }

    if (!data) {
      error.value = '未找到表单数据';
      return;
    }

    // 解析 fields 字段（后端返回的是 JSON 字符串）
    if (typeof data.fields === 'string') {
      try {
        data.fields = JSON.parse(data.fields);
      } catch (e) {
        error.value = '表单字段数据格式错误';
        return;
      }
    }

    formSchema.value = data;

    // 初始化表单数据和验证规则
    initFormData(data.fields as FormField[]);
    buildFormRules(data.fields as FormField[]);
  } catch (e) {
    error.value = '加载表单时发生错误';
    console.error('加载表单错误:', e);
  } finally {
    loading.value = false;
  }
};

// 重置表单
const resetForm = () => {
  formRef.value?.resetFields();
  if (formSchema.value?.fields) {
    initFormData(formSchema.value.fields as FormField[]);
  }
  ElMessage.success('表单已重置');
};

// 提交表单
const submitForm = async () => {
  if (!formRef.value || !formSchema.value) return;

  try {
    await formRef.value.validate();

    submitting.value = true;

    // 调用提交API（API内部会自动序列化JSON）
    const { data, error: apiError } = await submitFormData({
      formId: formSchema.value.formId,
      schemaVersion: formSchema.value.schemaVersion,
      formDataJson: { ...formData },
    });

    if (apiError) {
      ElMessage.error(apiError.message || '提交失败');
      return;
    }

    if (data) {
      ElMessage.success('提交成功');
      console.log('提交成功，返回数据:', data);

      // 提交成功后跳转到表单列表
      setTimeout(() => {
        router.push('/formList');
      }, 1500);
    } else {
      ElMessage.error('提交失败，请重试');
    }
  } catch (error) {
    ElMessage.error('请检查表单填写是否正确');
    console.error('表单验证失败:', error);
  } finally {
    submitting.value = false;
  }
};

// 组件挂载时加载表单
onMounted(() => {
  loadFormSchema();
});
</script>

<style scoped>
/* 使用 UnoCSS 类名，无需额外样式 */
</style>
