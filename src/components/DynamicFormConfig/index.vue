<template>
  <div class="component-config-panel p-4 bg-white rounded-lg shadow-sm border border-gray-100">
    <h3 class="text-lg font-semibold mb-5 text-gray-800 flex items-center">
      <svg
        class="w-5 h-5 mr-2 text-blue-600"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M19 4H5C3.89543 4 3 4.89543 3 6V18C3 19.1046 3.89543 20 5 20H19C20.1046 20 21 19.1046 21 18V6C21 4.89543 20.1046 4 19 4Z"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M16 2V6"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M8 2V6"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M3 10H21"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      属性配置
    </h3>

    <!-- 组件信息 -->
    <div
      class="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-100 transition-all hover:shadow-sm"
    >
      <div class="flex items-center space-x-3">
        <div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center shadow-sm">
          <span class="text-sm text-white font-bold">{{
            props.component.componentName.charAt(0)
          }}</span>
        </div>
        <div>
          <h4 class="font-medium text-blue-800">{{ props.component.componentName }}</h4>
          <p class="text-xs text-blue-600 opacity-80">{{ props.component.componentCode }}</p>
        </div>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="text-center py-10">
      <div
        class="animate-spin w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full mx-auto mb-3"
      ></div>
      <p class="text-gray-500 text-sm">加载配置中...</p>
    </div>

    <!-- 配置表单 -->
    <div v-else-if="fieldConfigSchemaList && fieldConfigSchemaList.length > 0" class="space-y-6">
      <ElForm :model="formData" label-position="top" size="small" class="config-form">
        <div
          v-for="config in sortedConfigs"
          :key="config.id"
          class="config-item mb-1 last:mb-0 p-1 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <!-- 输入框 -->
          <ElFormItem
            v-if="config.configType === 'input'"
            :label="config.configLabel"
            :required="config.isRequired === 1"
            class="form-item"
          >
            <div class="flex items-center space-x-2">
              <ElInput
                v-model="formData[config.configKey]"
                :placeholder="getPlaceholder(config)"
                clearable
                class="flex-1 input-custom"
                :class="{ 'input-required': config.isRequired === 1 }"
              />
              <ElTooltip v-if="config.description" placement="top" effect="dark">
                <template #content>
                  <div class="tooltip-content">{{ config.description }}</div>
                </template>
                <ElIcon class="text-gray-400 cursor-help hover:text-blue-500 transition-colors">
                  <QuestionFilled />
                </ElIcon>
              </ElTooltip>
            </div>
          </ElFormItem>

          <!-- 文本域 -->
          <ElFormItem
            v-else-if="config.configType === 'textarea'"
            :label="config.configLabel"
            :required="config.isRequired === 1"
            class="form-item"
          >
            <div class="flex items-start space-x-2">
              <ElInput
                v-model="formData[config.configKey]"
                type="textarea"
                :rows="3"
                :placeholder="getPlaceholder(config)"
                class="flex-1 input-custom"
                :class="{ 'input-required': config.isRequired === 1 }"
              />
              <ElTooltip v-if="config.description" placement="top" effect="dark">
                <template #content>
                  <div class="tooltip-content">{{ config.description }}</div>
                </template>
                <ElIcon
                  class="text-gray-400 cursor-help hover:text-blue-500 transition-colors mt-1"
                >
                  <QuestionFilled />
                </ElIcon>
              </ElTooltip>
            </div>
          </ElFormItem>

          <!-- 开关 -->
          <ElFormItem
            v-else-if="config.configType === 'switch'"
            :label="config.configLabel"
            class="form-item"
          >
            <div class="flex items-center space-x-2 pt-1">
              <ElSwitch
                v-model="formData[config.configKey]"
                :active-value="true"
                :inactive-value="false"
                class="switch-custom"
              />
              <ElTooltip v-if="config.description" placement="top" effect="dark">
                <template #content>
                  <div class="tooltip-content">{{ config.description }}</div>
                </template>
                <ElIcon class="text-gray-400 cursor-help hover:text-blue-500 transition-colors">
                  <QuestionFilled />
                </ElIcon>
              </ElTooltip>
            </div>
          </ElFormItem>

          <!-- 选择器 -->
          <ElFormItem
            v-else-if="config.configType === 'select'"
            :label="config.configLabel"
            :required="config.isRequired === 1"
            class="form-item"
          >
            <div class="flex items-center space-x-2 w-2xl">
              <ElSelect
                v-model="formData[config.configKey]"
                placeholder="Select"
                clearable
                :class="{ 'input-required': config.isRequired === 1 }"
              >
                <ElOption
                  v-for="option in getSelectOptions(config.configOptions)"
                  :key="option.value"
                  :label="option.label || option.value"
                  :value="option.value"
                >
                  <div class="flex items-center space-x-2">
                    <!-- 图标显示 -->
                    <component v-if="option.icon" :is="option.icon" class="text-gray-600" />
                    <span>{{ option.label || option.value }}</span>
                  </div>
                </ElOption>
              </ElSelect>
              <ElTooltip v-if="config.description" placement="top" effect="dark">
                <template #content>
                  <div class="tooltip-content">{{ config.description }}</div>
                </template>
                <ElIcon class="text-gray-400 cursor-help hover:text-blue-500 transition-colors">
                  <QuestionFilled />
                </ElIcon>
              </ElTooltip>
            </div>
          </ElFormItem>

          <!-- 分段选择器 -->
          <ElFormItem
            v-else-if="config.configType === 'segment'"
            :label="config.configLabel"
            :required="config.isRequired === 1"
            class="form-item"
          >
            <div class="flex items-center space-x-2">
              <div class="flex-1 segment-wrapper">
                <ElRadioGroup v-model="formData[config.configKey]" class="segment-group">
                  <ElRadioButton
                    v-for="option in getSelectOptions(config.configOptions)"
                    :key="option.value"
                    :value="option.value"
                    class="segment-button"
                  >
                    <div class="flex items-center space-x-1">
                      <ElIcon v-if="option.icon" class="text-current">
                        <component :is="option.icon" />
                      </ElIcon>
                      <span>{{ option.label }}</span>
                    </div>
                  </ElRadioButton>
                </ElRadioGroup>
              </div>
              <ElTooltip v-if="config.description" placement="top" effect="dark">
                <template #content>
                  <div class="tooltip-content">{{ config.description }}</div>
                </template>
                <ElIcon class="text-gray-400 cursor-help hover:text-blue-500 transition-colors">
                  <QuestionFilled />
                </ElIcon>
              </ElTooltip>
            </div>
          </ElFormItem>

          <!-- JSON 编辑器 -->
          <ElFormItem
            v-else-if="config.configType === 'json'"
            :label="config.configLabel"
            :required="config.isRequired === 1"
            class="form-item"
          >
            <div class="flex items-start space-x-2">
              <div class="flex-1">
                <div class="json-editor-container">
                  <ElInput
                    v-model="formData[config.configKey]"
                    type="textarea"
                    :rows="8"
                    placeholder='请输入JSON格式，例如：{"key": "value"}'
                    class="input-custom json-input"
                    :class="{
                      'input-required': config.isRequired === 1,
                      'json-error': getJsonError(config.configKey),
                    }"
                    @blur="validateAndFormatJson(config.configKey)"
                  />
                  <div class="json-toolbar mt-2 flex items-center justify-between">
                    <div class="flex items-center space-x-2">
                      <ElButton
                        size="small"
                        type="primary"
                        @click="formatJson(config.configKey)"
                        :disabled="!!getJsonError(config.configKey)"
                      >
                        格式化
                      </ElButton>
                      <ElButton
                        size="small"
                        @click="compressJson(config.configKey)"
                        :disabled="!!getJsonError(config.configKey)"
                      >
                        压缩
                      </ElButton>
                      <ElButton size="small" @click="clearJson(config.configKey)"> 清空 </ElButton>
                    </div>
                    <div class="text-xs text-gray-500">
                      {{ getJsonStats(config.configKey) }}
                    </div>
                  </div>
                </div>
                <div
                  v-if="getJsonError(config.configKey)"
                  class="text-xs text-red-500 mt-1 flex items-center"
                >
                  <svg
                    class="w-3 h-3 mr-1"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M12 8V12"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M12 16H12.01"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                  {{ getJsonError(config.configKey) }}
                </div>
                <div v-else class="text-xs text-green-600 mt-1 flex items-center">
                  <svg
                    class="w-3 h-3 mr-1"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M9 12L11 14L15 10"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                  JSON 格式正确
                </div>
              </div>
              <ElTooltip v-if="config.description" placement="top" effect="dark">
                <template #content>
                  <div class="tooltip-content">{{ config.description }}</div>
                </template>
                <ElIcon
                  class="text-gray-400 cursor-help hover:text-blue-500 transition-colors mt-1"
                >
                  <QuestionFilled />
                </ElIcon>
              </ElTooltip>
            </div>
          </ElFormItem>
        </div>
      </ElForm>

      <!-- 操作按钮 -->
      <div class="pt-4 border-t border-gray-100 flex justify-end">
        <div class="flex space-x-3">
          <ElButton size="small" @click="resetConfig" class="reset-btn" type="default">
            重置
          </ElButton>
        </div>
      </div>
    </div>

    <!-- 无配置项 -->
    <div v-else class="text-center py-12 bg-gray-50 rounded-lg">
      <div class="text-5xl mb-4 opacity-60">⚙️</div>
      <p class="text-gray-500 text-base">该组件暂无可配置项</p>
      <p class="text-gray-400 text-sm mt-2">请选择其他组件进行配置</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, h, onUnmounted } from 'vue';
import { ElMessage } from 'element-plus';
// 导入 @vicons 图标
import { User, Search } from '@vicons/tabler';
import { IosPhonePortrait } from '@vicons/ionicons4';
import {
  fetchFieldConfigSchemaByComponent,
  type FieldComponent,
  type FieldConfigSchema,
} from '@/service/api';

// 定义选项类型
interface SelectOption {
  value: any;
  label: string;
  icon?: any;
}

// 定义props
const props = defineProps<{
  component: FieldComponent;
  fieldConfig?: any; // 当前字段的配置
}>();

// 定义事件
const emit = defineEmits<{
  update: [config: any];
}>();

// 响应式数据
const fieldConfigSchemaList = ref<FieldConfigSchema[]>([]);
const loading = ref(false);
const formData = ref<Record<string, any>>({});
const jsonErrors = ref<Record<string, string>>({});

// 按排序字段排序的配置项
const sortedConfigs = computed(() => {
  return [...fieldConfigSchemaList.value].sort((a, b) => a.sort - b.sort);
});

// 获取配置列表
const getFieldConfigSchemaList = async () => {
  if (!props.component?.componentCode) {
    return;
  }

  loading.value = true;
  try {
    const { data, error } = await fetchFieldConfigSchemaByComponent({
      componentCode: props.component.componentCode,
    });
    if (error) {
      ElMessage.error(`获取配置列表失败: ${error.message}`);
    } else {
      fieldConfigSchemaList.value = data || [];
      initFormData();
      console.log('配置列表:', data);
    }
  } catch (err) {
    ElMessage.error('获取配置列表异常');
    console.error('获取配置列表异常:', err);
  } finally {
    loading.value = false;
  }
};

// 初始化表单数据
const initFormData = () => {
  const data: Record<string, any> = {};

  // 如果有字段配置，使用字段配置的值
  if (props.fieldConfig) {
    fieldConfigSchemaList.value.forEach((config) => {
      const fieldValue = props.fieldConfig[config.configKey];
      if (fieldValue !== undefined) {
        // 特殊处理JSON类型的配置
        if (config.configType === 'json') {
          if (typeof fieldValue === 'object') {
            // 如果是对象，转换为JSON字符串
            data[config.configKey] = JSON.stringify(fieldValue, null, 2);
          } else if (typeof fieldValue === 'string') {
            // 如果已经是字符串，直接使用
            data[config.configKey] = fieldValue;
          } else {
            // 其他类型转换为JSON字符串
            data[config.configKey] = JSON.stringify(fieldValue);
          }
        } else {
          data[config.configKey] = fieldValue;
        }
      } else {
        // 使用默认值
        setDefaultValue(data, config);
      }
    });
  } else {
    // 使用配置项的默认值
    fieldConfigSchemaList.value.forEach((config) => {
      setDefaultValue(data, config);
    });
  }

  formData.value = data;
};

// 设置默认值的辅助函数
const setDefaultValue = (data: Record<string, any>, config: FieldConfigSchema) => {
  try {
    // 尝试解析默认值
    if (config.defaultValue) {
      if (config.configType === 'switch') {
        data[config.configKey] = config.defaultValue === 'true';
      } else if (config.configType === 'json') {
        data[config.configKey] = config.defaultValue;
      } else if (config.defaultValue.startsWith('"') && config.defaultValue.endsWith('"')) {
        // 去掉字符串的引号
        data[config.configKey] = config.defaultValue.slice(1, -1);
      } else {
        data[config.configKey] = config.defaultValue;
      }
    } else {
      // 设置默认值
      switch (config.configType) {
        case 'switch':
          data[config.configKey] = false;
          break;
        case 'input':
        case 'textarea':
          data[config.configKey] = '';
          break;
        case 'select':
        case 'segment':
          data[config.configKey] = '';
          break;
        case 'json':
          data[config.configKey] = '{}';
          break;
        default:
          data[config.configKey] = '';
      }
    }
  } catch (e) {
    console.warn(`解析配置项 ${config.configKey} 的默认值失败:`, e);
    data[config.configKey] = '';
  }
};

// 获取占位符文本
const getPlaceholder = (config: FieldConfigSchema) => {
  if (config.configKey === 'placeholder') {
    return '请输入占位提示语';
  }
  return `请输入${config.configLabel}`;
};

// 解析选择器选项
const getSelectOptions = (configOptions: string | null): SelectOption[] => {
  if (!configOptions) return [];
  try {
    const options = JSON.parse(configOptions);
    return options.map((option: any) => {
      // 如果选项包含图标名称，转换为对应的图标组件
      if (option.icon && typeof option.icon === 'string') {
        const iconComponent = getIconComponent(option.icon);
        console.log(`解析图标: ${option.icon} ->`, iconComponent);
        option.icon = iconComponent;
      }
      return option as SelectOption;
    });
  } catch (e) {
    console.warn('解析选项失败:', e);
    return [];
  }
};

// 获取图标组件
const getIconComponent = (iconName: string) => {
  const iconMap: Record<string, any> = {
    User,
    Search,
    IosPhonePortrait,
  };

  const IconComponent = iconMap[iconName];
  if (IconComponent) {
    return h(IconComponent);
  }
  return null;
};

// JSON 处理函数
const validateJson = (jsonString: string): { valid: boolean; error?: string } => {
  if (!jsonString || jsonString.trim() === '') {
    return { valid: true }; // 空值视为有效
  }

  try {
    JSON.parse(jsonString);
    return { valid: true };
  } catch (error) {
    return {
      valid: false,
      error: `JSON 格式错误: ${(error as Error).message}`,
    };
  }
};

const getJsonError = (configKey: string): string => {
  return jsonErrors.value[configKey] || '';
};

const validateAndFormatJson = (configKey: string) => {
  const value = formData.value[configKey];
  const result = validateJson(value);

  if (result.valid) {
    jsonErrors.value[configKey] = '';
    // 自动格式化有效的 JSON
    if (value && value.trim()) {
      try {
        const parsed = JSON.parse(value);
        formData.value[configKey] = JSON.stringify(parsed, null, 2);
      } catch (e) {
        // 忽略格式化错误
      }
    }
  } else {
    jsonErrors.value[configKey] = result.error || 'JSON 格式错误';
  }
};

const formatJson = (configKey: string) => {
  const value = formData.value[configKey];
  if (!value) return;

  try {
    const parsed = JSON.parse(value);
    formData.value[configKey] = JSON.stringify(parsed, null, 2);
    jsonErrors.value[configKey] = '';
    ElMessage.success('JSON 格式化成功');
  } catch (error) {
    ElMessage.error('JSON 格式错误，无法格式化');
  }
};

const compressJson = (configKey: string) => {
  const value = formData.value[configKey];
  if (!value) return;

  try {
    const parsed = JSON.parse(value);
    formData.value[configKey] = JSON.stringify(parsed);
    jsonErrors.value[configKey] = '';
    ElMessage.success('JSON 压缩成功');
  } catch (error) {
    ElMessage.error('JSON 格式错误，无法压缩');
  }
};

const clearJson = (configKey: string) => {
  formData.value[configKey] = '{}';
  jsonErrors.value[configKey] = '';
};

const getJsonStats = (configKey: string): string => {
  const value = formData.value[configKey];
  if (!value) return '0 字符';

  try {
    const parsed = JSON.parse(value);
    const keys = Object.keys(parsed).length;
    return `${value.length} 字符, ${keys} 个键`;
  } catch (error) {
    return `${value.length} 字符`;
  }
};

// 重置配置
const resetConfig = () => {
  initFormData();
  ElMessage.info('配置已重置');
};

// 监听 props.component 的变化
watch(
  () => props.component,
  (newComponent) => {
    if (newComponent) {
      getFieldConfigSchemaList();
    }
  },
  { immediate: true }, // 立即执行一次
);

// 监听 props.fieldConfig 的变化
watch(
  () => props.fieldConfig,
  () => {
    if (fieldConfigSchemaList.value.length > 0) {
      initFormData();
    }
  },
  { deep: true },
);

// 使用防抖来避免频繁更新
let updateTimer: NodeJS.Timeout | null = null;

// 监听表单数据变化，实时更新字段配置
watch(
  formData,
  (newData) => {
    // 清除之前的定时器
    if (updateTimer) {
      clearTimeout(updateTimer);
    }

    // 设置新的定时器，防抖处理
    updateTimer = setTimeout(() => {
      // 处理JSON类型的数据
      const processedData = { ...newData };
      fieldConfigSchemaList.value.forEach((config) => {
        if (config.configType === 'json' && processedData[config.configKey]) {
          try {
            // 尝试解析JSON字符串为对象
            const jsonValue = processedData[config.configKey];
            if (typeof jsonValue === 'string') {
              processedData[config.configKey] = JSON.parse(jsonValue);
            }
          } catch (e) {
            // 如果解析失败，保持原值
            console.warn(`JSON解析失败: ${config.configKey}`, e);
          }
        }
      });
      emit('update', processedData);
    }, 100); // 100ms防抖
  },
  { deep: true },
);

// 组件卸载时清理定时器
onUnmounted(() => {
  if (updateTimer) {
    clearTimeout(updateTimer);
  }
});
</script>

<style scoped>
/* 基础容器样式 */
.component-config-panel {
  min-height: 100%;
  box-sizing: border-box;
}

/* 表单项目样式 */
.config-item {
  position: relative;
}

.form-item :deep(.el-form-item__label) {
  font-weight: 500;
  color: #374151;
  padding-bottom: 6px;
}

.form-item :deep(.el-form-item__label-required) {
  color: #ef4444;
  margin-right: 2px;
}

/* 输入框样式优化 */
.input-custom :deep(.el-input__wrapper) {
  border-radius: 8px;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  transition: all 0.2s ease;
  background: #ffffff;
}

.input-custom :deep(.el-input__wrapper):hover {
  border-color: #93c5fd;
  box-shadow:
    0 1px 3px 0 rgba(0, 0, 0, 0.1),
    0 0 0 1px rgba(147, 197, 253, 0.3);
}

.input-custom :deep(.el-input__wrapper).is-focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.input-required :deep(.el-input__wrapper) {
  border-left: 3px solid #ef4444;
}

/* JSON输入框样式 */
.json-input :deep(.el-textarea__inner) {
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.6;
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
}

.json-input.json-error :deep(.el-textarea__inner) {
  border-color: #dc3545;
  background-color: #fff5f5;
}

.json-editor-container {
  position: relative;
}

.json-toolbar {
  background: #f8f9fa;
  padding: 8px;
  border: 1px solid #e9ecef;
  border-top: none;
  border-radius: 0 0 6px 6px;
}

/* 开关样式 */
.switch-custom :deep(.el-switch__core) {
  border-radius: 12px;
}

.switch-custom :deep(.el-switch__label) {
  font-size: 12px;
}

/* 分段选择器样式优化 */
.segment-wrapper {
  background: #f8fafc;
  border-radius: 10px;
  padding: 4px;
  border: 1px solid #e2e8f0;
}

.segment-group {
  display: flex;
  width: 100%;
  gap: 2px;
}

.segment-button :deep(.el-radio-button__inner) {
  border: none;
  background: transparent;
  border-radius: 6px;
  padding: 8px 16px;
  font-weight: 500;
  font-size: 13px;
  color: #64748b;
  transition: all 0.2s ease;
  min-height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  text-align: center;
}

.segment-button :deep(.el-radio-button__inner):hover {
  background: #e2e8f0;
  color: #475569;
}

.segment-button :deep(.el-radio-button__original:checked + .el-radio-button__inner) {
  background: #ffffff;
  color: #3b82f6;
  box-shadow:
    0 1px 3px 0 rgba(0, 0, 0, 0.1),
    0 1px 2px 0 rgba(0, 0, 0, 0.06);
  border: 1px solid #e5e7eb;
}

.segment-button :deep(.el-radio-button:first-child .el-radio-button__inner) {
  border-radius: 6px;
}

.segment-button :deep(.el-radio-button:last-child .el-radio-button__inner) {
  border-radius: 6px;
}

/* 按钮样式优化 */
.save-btn {
  padding: 6px 16px;
  border-radius: 6px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.reset-btn {
  padding: 6px 16px;
  border-radius: 6px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.save-btn:hover {
  transform: translateY(-1px);
  box-shadow:
    0 4px 6px -1px rgba(59, 130, 246, 0.1),
    0 2px 4px -1px rgba(59, 130, 246, 0.06);
}

.reset-btn:hover {
  background-color: #f9fafb;
}

/* 响应式适配 */
@media (max-width: 640px) {
  .config-item {
    padding: 2px;
  }

  .form-item :deep(.el-form-item__label) {
    font-size: 14px;
  }

  .save-btn,
  .reset-btn {
    padding: 4px 12px;
    font-size: 12px;
  }
}

/* 加载状态优化 */
:deep(.animate-spin) {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* Tooltip 样式优化 */
:deep(.el-tooltip__popper.is-light) {
  background: #ffffff !important;
  border: 1px solid #e5e7eb !important;
  color: #374151 !important;
  box-shadow:
    0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06) !important;
  border-radius: 6px !important;
  padding: 8px 12px !important;
  font-size: 13px !important;
  line-height: 1.4 !important;
  max-width: 250px !important;
}

:deep(.el-tooltip__popper.is-light .el-popper__arrow::before) {
  background: #ffffff !important;
  border: 1px solid #e5e7eb !important;
}

:deep(.el-tooltip__popper.is-light .el-popper__arrow::after) {
  background: #ffffff !important;
  border: 1px solid #e5e7eb !important;
}

/* 问号图标样式 */
.cursor-help {
  font-size: 14px !important;
  width: 16px !important;
  height: 16px !important;
  color: #9ca3af !important;
}

.cursor-help:hover {
  color: #3b82f6 !important;
}

/* Tooltip 内容样式 */
.tooltip-content {
  font-size: 13px;
  line-height: 1.4;
  color: #ffffff;
  white-space: pre-wrap;
  word-break: break-word;
  max-width: 200px;
}
</style>
