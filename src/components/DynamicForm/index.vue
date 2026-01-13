<template>
  <div class="dynamic-form-container">
    <ElContainer class="h-screen">
      <!-- 左侧栏 - 组件库 -->
      <ElAside width="400px" class="bg-gray-50 border-r border-gray-200">
        <DynamicFormComponent @select="selectComponent"></DynamicFormComponent>
      </ElAside>

      <!-- 中间区域 - 表单设计器 -->
      <ElMain class="bg-white border-r border-gray-200">
        <div class="p-4">
          <h3 class="text-lg font-semibold mb-4 text-gray-800">表单设计器</h3>
          <div class="min-h-96 border-2 border-dashed border-gray-300 rounded-lg p-4 bg-gray-50">
            <div class="text-center text-gray-500 mt-20">
              <div class="text-4xl mb-2">📝</div>
              <p>拖拽左侧组件到此处开始设计表单</p>
            </div>
          </div>
        </div>
      </ElMain>

      <!-- 右侧栏 - 属性配置 -->
      <ElAside width="320px" class="bg-gray-50">
        <div v-if="currentComponent" class="h-full">
          <DynamicFormConfig :component="currentComponent"></DynamicFormConfig>
        </div>
        <div v-else class="p-4">
          <h3 class="text-lg font-semibold mb-4 text-gray-800">属性配置</h3>
          <div class="text-center py-8">
            <div class="text-4xl mb-2">⚙️</div>
            <p class="text-gray-500">请先选择一个组件</p>
          </div>
        </div>
      </ElAside>
    </ElContainer>
  </div>
</template>

<script setup lang="ts">
import { type FieldComponent } from '@/service/api';
const currentComponent = ref<FieldComponent>();

// 动态表单组件逻辑
const selectComponent = (component: FieldComponent) => {
  console.log('选择组件:', component);
  currentComponent.value = component;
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
</style>
