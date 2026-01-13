<template>
  <div class="form-input-wrapper">
    <ElFormItem
      v-if="field.showLabel"
      :label="field.title"
      :required="field.rules.required"
      class="form-item"
    >
      <ElInput
        :model-value="modelValue"
        @update:model-value="updateValue"
        :placeholder="field.placeholder"
        :disabled="disabled || !field.editable"
        :readonly="!field.readable"
        clearable
        class="form-input"
      >
        <template v-if="field.prefixIcon" #prefix>
          <ElIcon>
            <component :is="getIcon(field.prefixIcon)" />
          </ElIcon>
        </template>
        <template v-if="field.suffixIcon" #suffix>
          <ElIcon>
            <component :is="getIcon(field.suffixIcon)" />
          </ElIcon>
        </template>
      </ElInput>
      <div v-if="field.tips && field.description" class="field-description">
        {{ field.description }}
      </div>
    </ElFormItem>

    <!-- 无标签模式 -->
    <div v-else class="no-label-wrapper">
      <ElInput
        :model-value="modelValue"
        @update:model-value="updateValue"
        :placeholder="field.placeholder"
        :disabled="disabled || !field.editable"
        :readonly="!field.readable"
        clearable
        class="form-input"
      >
        <template v-if="field.prefixIcon" #prefix>
          <ElIcon>
            <component :is="getIcon(field.prefixIcon)" />
          </ElIcon>
        </template>
        <template v-if="field.suffixIcon" #suffix>
          <ElIcon>
            <component :is="getIcon(field.suffixIcon)" />
          </ElIcon>
        </template>
      </ElInput>
      <div v-if="field.tips && field.description" class="field-description">
        {{ field.description }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { User, Search, Phone, CreditCard, Location } from '@element-plus/icons-vue';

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

// 图标映射
const iconMap: Record<string, any> = {
  'el-icon-user': User,
  'el-icon-search': Search,
  'el-icon-phone': Phone,
  'el-icon-idcard': CreditCard,
  'el-icon-location': Location,
};

// 获取图标组件
const getIcon = (iconName: string) => {
  return iconMap[iconName] || User;
};
</script>

<style scoped>
.form-input-wrapper {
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

.form-input :deep(.el-input__wrapper) {
  border-radius: 6px;
  transition: all 0.2s ease;
}

.form-input :deep(.el-input__wrapper):hover {
  border-color: #93c5fd;
}

.form-input :deep(.el-input__wrapper).is-focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
}
</style>
