<template>
  <div class="dynamic-form-container">
    <ElContainer class="h-screen">
      <!-- 左侧栏 - 组件库 -->
      <ElAside width="400px" class="bg-gray-50 border-r border-gray-200">
        <DynamicFormComponent
          @select="selectComponent"
          @drag-start="handleDragStart"
        ></DynamicFormComponent>
      </ElAside>

      <!-- 中间区域 - 表单设计器 -->
      <ElMain class="bg-white border-r border-gray-200">
        <div class="p-4">
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-lg font-semibold text-gray-800">表单设计器</h3>
            <div class="flex space-x-2">
              <ElButton size="small" @click="previewForm">预览</ElButton>
              <ElButton size="small" @click="exportFormJson">导出JSON</ElButton>
              <ElButton size="small" @click="clearForm" type="danger">清空</ElButton>
            </div>
          </div>

          <!-- 拖拽区域 -->
          <div
            class="form-designer-area min-h-96 border-2 border-dashed rounded-lg p-4"
            :class="[
              isDragOver ? 'border-blue-400 bg-blue-50' : 'border-gray-300 bg-gray-50',
              formFields.length > 0 ? 'bg-white border-solid border-gray-200' : '',
            ]"
            @drop="handleDrop"
            @dragover.prevent="handleDragOver"
            @dragleave="handleDragLeave"
          >
            <!-- 空状态 -->
            <div v-if="formFields.length === 0" class="text-center text-gray-500 mt-20">
              <div class="text-4xl mb-2">📝</div>
              <p>拖拽左侧组件到此处开始设计表单</p>
            </div>

            <!-- 表单字段列表 -->
            <div v-else class="space-y-3">
              <div
                v-for="(field, index) in formFields"
                :key="field.id"
                class="form-field-item p-3 border rounded-lg bg-white hover:shadow-md transition-shadow cursor-pointer"
                :class="{ 'ring-2 ring-blue-500': selectedFieldId === field.id }"
                @click="selectField(field)"
              >
                <div class="flex items-center justify-between">
                  <div class="flex-1">
                    <!-- 渲染具体的表单组件 -->
                    <component
                      :is="getFieldComponent(field.type)"
                      :field="field"
                      :disabled="true"
                    />
                  </div>
                  <div class="flex items-center space-x-2 ml-4">
                    <ElButton
                      size="small"
                      type="text"
                      @click.stop="moveFieldUp(index)"
                      :disabled="index === 0"
                    >
                      <ElIcon><ArrowUp /></ElIcon>
                    </ElButton>
                    <ElButton
                      size="small"
                      type="text"
                      @click.stop="moveFieldDown(index)"
                      :disabled="index === formFields.length - 1"
                    >
                      <ElIcon><ArrowDown /></ElIcon>
                    </ElButton>
                    <ElButton size="small" type="text" @click.stop="duplicateField(field)">
                      <ElIcon><CopyDocument /></ElIcon>
                    </ElButton>
                    <ElButton
                      size="small"
                      type="text"
                      @click.stop="removeField(index)"
                      class="text-red-500"
                    >
                      <ElIcon><Delete /></ElIcon>
                    </ElButton>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ElMain>

      <!-- 右侧栏 -->
      <ElAside width="320px" class="bg-gray-50">
        <ElTabs v-model="activeName" type="card" default-value="fieldConfig">
          <ElTabPane label="字段属性配置" name="fieldConfig">
            <div v-if="selectedField" class="h-full">
              <DynamicFieldConfig
                :component="selectedField.component"
                :field-config="selectedField"
                @update="updateFieldConfig"
              />
            </div>
            <div v-else class="p-4">
              <h3 class="text-lg font-semibold mb-4 text-gray-800">属性配置</h3>
              <div class="text-center py-8">
                <div class="text-4xl mb-2">⚙️</div>
                <p class="text-gray-500">请先选择一个组件</p>
              </div>
            </div>
          </ElTabPane>
          <ElTabPane label="表单配置" name="formConfig">
            <DynamicFormConfig @update="updateFormConfighandle"></DynamicFormConfig>
          </ElTabPane>
        </ElTabs>
      </ElAside>
    </ElContainer>

    <!-- 预览对话框 -->
    <ElDialog v-model="previewVisible" title="表单预览" width="60%" :before-close="closePreview">
      <div class="preview-container">
        <ElForm :model="previewData" label-position="top">
          <div v-for="field in formFields" :key="field.id" class="mb-4">
            <component
              v-if="field.readable"
              :is="getFieldComponent(field.type)"
              :field="field"
              v-model="previewData[field.id]"
            />
          </div>
        </ElForm>
      </div>
      <template #footer>
        <ElButton @click="closePreview">关闭</ElButton>
        <ElButton type="primary" @click="submitFormSchema">提交表单配置</ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
import { ArrowUp, ArrowDown, CopyDocument, Delete } from '@element-plus/icons-vue';
import {
  fetchFieldConfigSchemaByComponent,
  type FieldComponent,
  type FieldConfigSchema,
} from '@/service/api';
import { createFormSchema, type CreateFormSchemaDTO } from '@/service/api/formSchema';

// 表单Config接口定义
interface FormConfig {
  formName: string;
  formDesc?: string;
  status: number;
}
// 表单字段接口定义
export interface FormField {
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
  component: FieldComponent; // 保存原始组件信息
}
const router = useRouter();

// 响应式数据
const formFields = ref<FormField[]>([]);
const formConfig = ref<FormConfig>({
  formName: '',
  formDesc: '',
  status: 1,
});
const selectedFieldId = ref<string>('');
const isDragOver = ref(false);
const draggedComponent = ref<FieldComponent | null>(null);
const previewVisible = ref(false);
const previewData = reactive<Record<string, any>>({});
const activeName = ref('fieldConfig');

// 计算属性
const selectedField = computed(() => {
  return formFields.value.find((field) => field.id === selectedFieldId.value);
});

// 生成唯一ID
const generateId = () => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
};

// 创建默认字段配置
const createDefaultField = (component: FieldComponent): FormField => {
  const id = generateId();

  const baseField: FormField = {
    id,
    title: component.componentName,
    type: component.componentCode,
    showLabel: true,
    placeholder: `请输入${component.componentName}`,
    tips: true,
    description: component.description || `请输入${component.componentName}`,
    readable: true,
    editable: true,
    fieldWidth: 1.0,
    rules: {},
    defaultValue: '',
    component,
  };

  // 根据组件类型设置特定配置
  if (component.componentCode === 'input') {
    baseField.prefixIcon = '';
    baseField.suffixIcon = '';
  } else if (component.componentCode === 'textarea') {
    baseField.rows = 4;
    baseField.autosize = {
      minRows: 4,
      maxRows: 8,
    };
  }

  return baseField;
};

// 拖拽开始处理
const handleDragStart = (component: FieldComponent) => {
  draggedComponent.value = component;
};

// 拖拽悬停处理
const handleDragOver = (e: DragEvent) => {
  e.preventDefault();
  isDragOver.value = true;
};

// 拖拽离开处理
const handleDragLeave = () => {
  isDragOver.value = false;
};

// 拖拽放置处理
const handleDrop = async (e: DragEvent) => {
  e.preventDefault();
  isDragOver.value = false;

  if (draggedComponent.value) {
    // 如果正在拖拽的组件配置列表为空，则提示暂不支持
    const configList = (
      await fetchFieldConfigSchemaByComponent({
        componentCode: draggedComponent.value.componentCode,
      })
    ).data as FieldConfigSchema[];
    if (configList.length === 0) {
      ElMessage.warning('暂不支持该组件');
      return;
    }
    const newField = createDefaultField(draggedComponent.value);
    formFields.value.push(newField);

    // 自动选中新添加的字段
    nextTick(() => {
      selectField(newField);
    });

    draggedComponent.value = null;
  }
};

// 选择组件（从左侧组件库点击）
const selectComponent = (component: FieldComponent) => {
  // 可以在这里添加其他逻辑，比如显示组件信息等
};

// 选择字段
const selectField = (field: FormField) => {
  selectedFieldId.value = field.id;
};

// 更新字段配置
const updateFieldConfig = (config: any) => {
  const field = selectedField.value;
  if (field) {
    // 更新字段配置
    Object.assign(field, config);
  }
};

const updateFormConfighandle = (config: FormConfig) => {
  formConfig.value = config;
};

// 移动字段位置
const moveFieldUp = (index: number) => {
  if (index > 0) {
    const field = formFields.value.splice(index, 1)[0];
    formFields.value.splice(index - 1, 0, field);
  }
};

const moveFieldDown = (index: number) => {
  if (index < formFields.value.length - 1) {
    const field = formFields.value.splice(index, 1)[0];
    formFields.value.splice(index + 1, 0, field);
  }
};

// 复制字段
const duplicateField = (field: FormField) => {
  const newField = { ...field, id: generateId() };
  const index = formFields.value.findIndex((f) => f.id === field.id);
  formFields.value.splice(index + 1, 0, newField);
};

// 删除字段
const removeField = (index: number) => {
  ElMessageBox.confirm('确定要删除这个字段吗？', '确认删除', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      const removedField = formFields.value.splice(index, 1)[0];
      if (selectedFieldId.value === removedField.id) {
        selectedFieldId.value = '';
      }
    })
    .catch(() => {
      // 用户取消删除
    });
};

// 获取字段组件
const getFieldComponent = (type: string) => {
  const componentMap: Record<string, string> = {
    input: 'FormInput',
    textarea: 'FormTextarea',
  };
  return componentMap[type] || 'div';
};

// 预览表单
const previewForm = () => {
  if (formFields.value.length === 0) {
    ElMessage.warning('请先添加表单字段');
    return;
  }

  // 初始化预览数据
  formFields.value.forEach((field) => {
    previewData[field.id] = field.defaultValue;
  });

  previewVisible.value = true;
};

// 关闭预览
const closePreview = () => {
  previewVisible.value = false;
  // 清空预览数据
  Object.keys(previewData).forEach((key) => {
    delete previewData[key];
  });
};

// 提交表单配置
const submitFormSchema = async () => {
  // 校验表单
  if (!formConfig.value.formName) {
    closePreview();
    // 切换tabs
    activeName.value = 'formConfig';
    ElMessage.error('请填写表单名称');
    return;
  }
  const formSchema = {
    ...formConfig.value,
    fields: formFields.value,
  } as CreateFormSchemaDTO;
  const { data, error } = await createFormSchema(formSchema);
  if (error) {
    ElMessage.error(error.message);
  } else {
    if (data != null) {
      console.log('表单配置:', formSchema);
      ElMessage.success('提交成功');
      router.push('/formList');
      return;
    }
    ElMessage.error('保单保存失败');
  }
};

// 导出表单JSON
const exportFormJson = () => {
  if (formFields.value.length === 0) {
    ElMessage.warning('请先添加表单字段');
    return;
  }

  const formJson = formFields.value.map((field) => ({
    id: field.id,
    title: field.title,
    type: field.type,
    showLabel: field.showLabel,
    placeholder: field.placeholder,
    tips: field.tips,
    description: field.description,
    readable: field.readable,
    editable: field.editable,
    fieldWidth: field.fieldWidth,
    ...(field.prefixIcon && { prefixIcon: field.prefixIcon }),
    ...(field.suffixIcon && { suffixIcon: field.suffixIcon }),
    ...(field.rows && { rows: field.rows }),
    ...(field.autosize && { autosize: field.autosize }),
    rules: field.rules,
    defaultValue: field.defaultValue,
  }));

  console.log('表单JSON:', JSON.stringify(formJson, null, 2));

  // 复制到剪贴板
  navigator.clipboard
    .writeText(JSON.stringify(formJson, null, 2))
    .then(() => {
      ElMessage.success('表单JSON已复制到剪贴板');
    })
    .catch(() => {
      ElMessage.error('复制失败，请手动复制控制台输出');
    });
};

// 清空表单
const clearForm = () => {
  ElMessageBox.confirm('确定要清空所有表单字段吗？', '确认清空', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      formFields.value = [];
      selectedFieldId.value = '';
      ElMessage.success('表单已清空');
    })
    .catch(() => {
      // 用户取消清空
    });
};
</script>

<style scoped>
/* Element Plus 容器样式调整 */
.el-container {
  height: 100vh;
}

.el-aside {
  overflow-y: auto;
}

.el-main {
  overflow-y: auto;
}

:deep(.Eltabs__header) {
  margin-bottom: 0;
}
</style>
