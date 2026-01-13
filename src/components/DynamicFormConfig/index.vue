<template>
  <div class="w-full max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-sm border border-gray-100">
    <div class="mb-6">
      <h3 class="text-lg font-semibold text-gray-800 mb-2">表单配置</h3>
      <p class="text-sm text-gray-500">配置表单的基本信息和状态</p>
    </div>

    <ElForm
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="80px"
      label-position="top"
      class="space-y-6"
    >
      <ElFormItem label="表单名称" prop="formName">
        <ElInput
          v-model="formData.formName"
          placeholder="请输入表单名称"
          maxlength="128"
          show-word-limit
          size="large"
          class="w-full"
        />
      </ElFormItem>

      <ElFormItem label="表单描述" prop="formDesc">
        <ElInput
          v-model="formData.formDesc"
          type="textarea"
          :rows="4"
          placeholder="请输入表单描述（可选）"
          maxlength="512"
          show-word-limit
          resize="none"
          class="w-full"
        />
      </ElFormItem>

      <ElFormItem label="状态" prop="status">
        <ElRadioGroup v-model="formData.status" size="large">
          <ElRadio :value="1" class="mr-6">
            <span class="flex items-center">
              <span class="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
              启用
            </span>
          </ElRadio>
          <ElRadio :value="0">
            <span class="flex items-center">
              <span class="w-2 h-2 bg-gray-400 rounded-full mr-2"></span>
              禁用
            </span>
          </ElRadio>
        </ElRadioGroup>
      </ElFormItem>
    </ElForm>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue';

// 表单Schema接口定义
interface FormSchema {
  formName: string;
  formDesc?: string;
  status: number;
}

// Props定义
interface Props {
  modelValue?: FormSchema;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: () => ({
    formName: '',
    formDesc: '',
    fields: [],
    status: 1,
  }),
  fields: () => [],
});

// Emits定义
const emit = defineEmits<{
  update: [value: FormSchema];
}>();

// 表单数据
const formData = reactive<FormSchema>({
  formName: '',
  formDesc: '',
  status: 1,
});

// 表单引用
const formRef = ref();

// 表单验证规则
const formRules = {
  formName: [
    { required: true, message: '请输入表单名称', trigger: 'blur' },
    { min: 1, max: 128, message: '表单名称长度在1-128个字符', trigger: 'blur' },
  ],
  formDesc: [{ max: 512, message: '表单描述不能超过512个字符', trigger: 'blur' }],
};

// 监听props变化
watch(
  () => props.modelValue,
  (newValue) => {
    if (newValue) {
      Object.assign(formData, newValue);
    }
  },
  { immediate: true, deep: true },
);

// 监听表单数据变化，发出更新事件
watch(
  formData,
  (newData) => {
    emit('update', { ...newData });
  },
  { deep: true },
);

// 计算属性：表单是否有效
const isFormValid = computed(() => {
  return (
    formData.formName.trim() &&
    formData.formName.length <= 128 &&
    (!formData.formDesc || formData.formDesc.length <= 512)
  );
});

// 暴露的方法
const validate = async () => {
  if (!formRef.value) return false;

  try {
    await formRef.value.validate();
    return true;
  } catch {
    return false;
  }
};

const resetFields = () => {
  formData.formName = '';
  formData.formDesc = '';
  formData.status = 1;
  formRef.value?.resetFields();
  emit('update', { ...formData });
};

const getFormData = () => {
  return {
    ...formData,
    isValid: isFormValid.value,
  };
};

// 暴露给父组件的方法
defineExpose({
  validate,
  resetFields,
  getFormData,
  isFormValid,
});
</script>

<style scoped>
/* 使用 UnoCSS 类名，无需额外样式 */
</style>
