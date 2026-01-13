<template>
  <div class="p-4">
    <h3 class="text-lg font-semibold mb-4 text-gray-800">组件库</h3>

    <!-- 加载状态 -->
    <div v-if="loading" class="text-center py-8">
      <ElIcon class="animate-spin text-2xl text-blue-500">
        <Loading />
      </ElIcon>
      <p class="text-gray-500 mt-2">加载中...</p>
    </div>

    <!-- 组件列表 -->
    <div v-else-if="componentList">
      <!-- 基础组件 -->
      <div v-if="componentList.base && componentList.base.length > 0" class="mb-6">
        <h4 class="text-md font-medium mb-3 text-gray-700 border-b pb-2">基础组件</h4>
        <div class="flex flex-wrap gap-2">
          <div
            v-for="component in componentList.base"
            :key="component.id"
            class="w-[calc(50%-0.25rem)] p-3 bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow cursor-pointer"
            :title="component.description"
            draggable="true"
            @click="selectComponent(component)"
            @dragstart="handleDragStart(component, $event)"
          >
            <div class="flex items-center space-x-2">
              <!-- 图标显示 -->
              <div
                class="w-4 h-4 rounded flex items-center justify-center"
                :class="getIconColor(component.componentType)"
              >
                <ElIcon v-if="getIcon(component.icon)" :size="12" class="text-white">
                  <component :is="getIcon(component.icon)" />
                </ElIcon>
                <span v-else class="text-xs text-white">{{
                  component.componentName.charAt(0)
                }}</span>
              </div>
              <span class="text-sm font-medium text-gray-700">{{ component.componentName }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 高级组件 -->
      <div v-if="componentList.advanced && componentList.advanced.length > 0">
        <h4 class="text-md font-medium mb-3 text-gray-700 border-b pb-2">高级组件</h4>
        <div class="flex flex-wrap gap-2">
          <div
            v-for="component in componentList.advanced"
            :key="component.id"
            class="w-[calc(50%-0.25rem)] p-3 bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow cursor-pointer"
            :title="component.description"
            draggable="true"
            @click="selectComponent(component)"
            @dragstart="handleDragStart(component, $event)"
          >
            <div class="flex items-center space-x-2">
              <!-- 图标显示 -->
              <div
                class="w-4 h-4 rounded flex items-center justify-center"
                :class="getIconColor(component.componentType)"
              >
                <ElIcon v-if="getIcon(component.icon)" :size="12" class="text-white">
                  <component :is="getIcon(component.icon)" />
                </ElIcon>
                <span v-else class="text-xs text-white">{{
                  component.componentName.charAt(0)
                }}</span>
              </div>
              <span class="text-sm font-medium text-gray-700">{{ component.componentName }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 错误状态 -->
    <div v-else class="text-center py-8">
      <ElIcon class="text-2xl text-red-500">
        <Warning />
      </ElIcon>
      <p class="text-gray-500 mt-2">加载组件失败</p>
      <ElButton type="primary" size="small" @click="getComponentList" class="mt-2">
        重新加载
      </ElButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Loading, Warning } from '@element-plus/icons-vue';
// 导入 @vicons 图标
import { TextT24Filled } from '@vicons/fluent';
import { TextSmallCaps } from '@vicons/carbon';
import {
  Document,
  Calendar,
  Select,
  CircleCheck,
  Grid,
  Link,
  Lock,
  Picture,
  Upload,
  Phone,
  CreditCard,
  Location,
} from '@element-plus/icons-vue';

import {
  fetchFieldComponentGroupByType,
  type ComponentGroupByType,
  type FieldComponent,
} from '@/service/api';

// 定义事件
const emit = defineEmits<{
  select: [component: FieldComponent];
  'drag-start': [component: FieldComponent];
}>();

// 响应式数据
const componentList = ref<ComponentGroupByType>();
const loading = ref(false);

// 图标映射
const iconMap: Record<string, any> = {
  TextT24Filled: TextT24Filled,
  TextSmallCaps: TextSmallCaps,
  'el-icon-number': Document,
  'el-icon-date': Calendar,
  'el-icon-radio': CircleCheck,
  'el-icon-checkbox': Grid,
  'el-icon-select': Select,
  'el-icon-divider': Grid,
  'el-icon-label': Document,
  'el-icon-cascader': Grid,
  'el-icon-lock': Lock,
  'el-icon-picture': Picture,
  'el-icon-upload': Upload,
  'el-icon-phone': Phone,
  'el-icon-idcard': CreditCard,
  'el-icon-location': Location,
  'el-icon-link': Link,
  'el-icon-calculator': Document,
};

// 获取组件列表
const getComponentList = async () => {
  loading.value = true;
  try {
    const { data, error } = await fetchFieldComponentGroupByType();
    if (error) {
      ElMessage.error(`获取组件列表失败: ${error.message}`);
    } else {
      componentList.value = data as ComponentGroupByType;
      console.log('组件列表:', data);
    }
  } catch (err) {
    ElMessage.error('获取组件列表异常');
    console.error('获取组件列表异常:', err);
  } finally {
    loading.value = false;
  }
};

// 选择组件
const selectComponent = (component: FieldComponent) => {
  emit('select', component);
};

// 拖拽开始处理
const handleDragStart = (component: FieldComponent, event: DragEvent) => {
  emit('drag-start', component);
  // 设置拖拽数据
  if (event.dataTransfer) {
    event.dataTransfer.setData('application/json', JSON.stringify(component));
    event.dataTransfer.effectAllowed = 'copy';
  }
};

// 根据组件类型获取图标颜色
const getIconColor = (componentType: string) => {
  const colorMap: Record<string, string> = {
    base: 'bg-blue-500',
    advanced: 'bg-purple-500',
  };
  return colorMap[componentType] || 'bg-gray-500';
};

// 获取图标组件
const getIcon = (iconName: string) => {
  const IconComponent = iconMap[iconName];
  if (IconComponent) {
    return h(IconComponent);
  }
  return null;
};

// 组件挂载时获取数据
onMounted(() => {
  getComponentList();
});
</script>

<style scoped>
.animate-spin {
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
</style>
