<template>
  <div class="form-textarea-wrapper">
    <ElFormItem
      v-if="field.showLabel"
      :label="field.title"
      :required="field.rules.required"
      class="form-item"
    >
      <ElInput
        :model-value="modelValue"
        @update:model-value="updateValue"
        type="textarea"
        :placeholder="field.placeholder"
        :disabled="disabled || !field.editable"
        :readonly="!field.readable"
        :rows="field.rows || 4"
        :autosize="field.autosize"
        class="form-textarea"
      />
      <div v-if="field.tips && field.description" class="field-description">
        {{ field.description }}
      </div>
    </ElFormItem>

    <!-- 无标签模式 -->
    <div v-else class="no-label-wrapper">
      <ElInput
        :model-value="modelValue"
        @update:model-value="updateValue"
        type="textarea"
        :placeholder="field.placeholder"
        :disabled="disabled || !field.editable"
        :readonly="!field.readable"
        :rows="field.rows || 4"
        :autosize="field.autosize"
        class="form-textarea"
      />
      <div v-if="field.tips && field.description" class="field-description">
        {{ field.description }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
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
  rows?: number;
  autosize?: {
    minRows: number;
    maxRows: number;
  };
  rules: {
    required: boolean;
    message: string;
    trigger: string;
    max?: number;
    maxMessage?: string;
    min?: number;
    minMessage?: string;
    pattern?: string;
    patternMessage?: string;
  };
  defaultValue: string;
}

const props = defineProps<{
  field: FormField;
  modelValue?: string;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

// 更新值
const updateValue = (value: string) => {
  emit('update:modelValue', value);
};
</script>

<style scoped>
.form-textarea-wrapper {
  width: 100%;
}

.no-label-wrapper {
  width: 100%;
}

.field-description {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
  line-height: 1.4;
}

.form-item :deep(.el-form-item__label) {
  font-weight: 500;
  color: #374151;
}

.form-textarea :deep(.el-textarea__inner) {
  border-radius: 6px;
  transition: all 0.2s ease;
  font-family: inherit;
}

.form-textarea :deep(.el-textarea__inner):hover {
  border-color: #93c5fd;
}

.form-textarea :deep(.el-textarea__inner):focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
}
</style>
