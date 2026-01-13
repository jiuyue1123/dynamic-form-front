<template>
  <div class="test-page">
    <el-card class="mb-4">
      <template #header>
        <div class="card-header">
          <span>API 接口测试</span>
        </div>
      </template>

      <!-- Field Config Schema 接口测试 -->
      <el-divider content-position="left">Field Config Schema 接口</el-divider>

      <div class="api-section">
        <el-row :gutter="20" class="mb-4">
          <el-col :span="8">
            <el-button
              type="primary"
              @click="testFieldConfigSchemaList"
              :loading="loading.schemaList"
            >
              获取配置模式列表
            </el-button>
          </el-col>
          <el-col :span="8">
            <el-button
              type="primary"
              @click="testFieldConfigSchemaGroupBy"
              :loading="loading.schemaGroup"
            >
              按组件代码分组
            </el-button>
          </el-col>
          <el-col :span="8">
            <div class="flex items-center gap-2">
              <el-input v-model="componentCode" placeholder="输入组件代码" style="width: 150px" />
              <el-button
                type="primary"
                @click="testFieldConfigSchemaByComponent"
                :loading="loading.schemaByComponent"
                :disabled="!componentCode"
              >
                按组件查询
              </el-button>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- Field Component 接口测试 -->
      <el-divider content-position="left">Field Component 接口</el-divider>

      <div class="api-section">
        <el-row :gutter="20" class="mb-4">
          <el-col :span="12">
            <el-button
              type="success"
              @click="testFieldComponentList"
              :loading="loading.componentList"
            >
              获取组件列表
            </el-button>
          </el-col>
          <el-col :span="12">
            <el-button
              type="success"
              @click="testFieldComponentGroupByType"
              :loading="loading.componentGroup"
            >
              按类型分组
            </el-button>
          </el-col>
        </el-row>
      </div>

      <!-- 响应结果展示 -->
      <el-divider content-position="left">响应结果</el-divider>

      <div class="result-section">
        <el-tabs v-model="activeTab" type="card">
          <el-tab-pane label="配置模式列表" name="schemaList">
            <pre class="result-content">{{ JSON.stringify(results.schemaList, null, 2) }}</pre>
          </el-tab-pane>
          <el-tab-pane label="配置模式分组" name="schemaGroup">
            <pre class="result-content">{{ JSON.stringify(results.schemaGroup, null, 2) }}</pre>
          </el-tab-pane>
          <el-tab-pane label="按组件查询" name="schemaByComponent">
            <pre class="result-content">{{
              JSON.stringify(results.schemaByComponent, null, 2)
            }}</pre>
          </el-tab-pane>
          <el-tab-pane label="组件列表" name="componentList">
            <pre class="result-content">{{ JSON.stringify(results.componentList, null, 2) }}</pre>
          </el-tab-pane>
          <el-tab-pane label="组件分组" name="componentGroup">
            <pre class="result-content">{{ JSON.stringify(results.componentGroup, null, 2) }}</pre>
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { ElMessage } from 'element-plus';
import {
  fetchFieldConfigSchemaList,
  fetchFieldConfigSchemaGroupByComponentCode,
  fetchFieldConfigSchemaByComponent,
  fetchFieldComponentList,
  fetchFieldComponentGroupByType,
  type FieldConfigSchemaQueryDTO,
} from '@/service/api';

// 响应式数据
const componentCode = ref('');
const activeTab = ref('schemaList');

// 加载状态
const loading = reactive({
  schemaList: false,
  schemaGroup: false,
  schemaByComponent: false,
  componentList: false,
  componentGroup: false,
});

// 结果存储
const results = reactive({
  schemaList: null as any,
  schemaGroup: null as any,
  schemaByComponent: null as any,
  componentList: null as any,
  componentGroup: null as any,
});

// 测试获取配置模式列表
const testFieldConfigSchemaList = async () => {
  loading.schemaList = true;
  try {
    const { data, error } = await fetchFieldConfigSchemaList();
    if (error) {
      ElMessage.error(`请求失败: ${error.message}`);
      results.schemaList = { error: error.message };
    } else {
      ElMessage.success('获取配置模式列表成功');
      results.schemaList = data;
      activeTab.value = 'schemaList';
    }
  } catch (err) {
    ElMessage.error('请求异常');
    results.schemaList = { error: '请求异常' };
  } finally {
    loading.schemaList = false;
  }
};

// 测试按组件代码分组
const testFieldConfigSchemaGroupBy = async () => {
  loading.schemaGroup = true;
  try {
    const { data, error } = await fetchFieldConfigSchemaGroupByComponentCode();
    if (error) {
      ElMessage.error(`请求失败: ${error.message}`);
      results.schemaGroup = { error: error.message };
    } else {
      ElMessage.success('按组件代码分组成功');
      results.schemaGroup = data;
      activeTab.value = 'schemaGroup';
    }
  } catch (err) {
    ElMessage.error('请求异常');
    results.schemaGroup = { error: '请求异常' };
  } finally {
    loading.schemaGroup = false;
  }
};

// 测试按组件查询
const testFieldConfigSchemaByComponent = async () => {
  if (!componentCode.value.trim()) {
    ElMessage.warning('请输入组件代码');
    return;
  }

  loading.schemaByComponent = true;
  try {
    const params: FieldConfigSchemaQueryDTO = {
      componentCode: componentCode.value.trim(),
    };
    const { data, error } = await fetchFieldConfigSchemaByComponent(params);
    if (error) {
      ElMessage.error(`请求失败: ${error.message}`);
      results.schemaByComponent = { error: error.message };
    } else {
      ElMessage.success('按组件查询成功');
      results.schemaByComponent = data;
      activeTab.value = 'schemaByComponent';
    }
  } catch (err) {
    ElMessage.error('请求异常');
    results.schemaByComponent = { error: '请求异常' };
  } finally {
    loading.schemaByComponent = false;
  }
};

// 测试获取组件列表
const testFieldComponentList = async () => {
  loading.componentList = true;
  try {
    const { data, error } = await fetchFieldComponentList();
    if (error) {
      ElMessage.error(`请求失败: ${error.message}`);
      results.componentList = { error: error.message };
    } else {
      ElMessage.success('获取组件列表成功');
      results.componentList = data;
      activeTab.value = 'componentList';
    }
  } catch (err) {
    ElMessage.error('请求异常');
    results.componentList = { error: '请求异常' };
  } finally {
    loading.componentList = false;
  }
};

// 测试按类型分组
const testFieldComponentGroupByType = async () => {
  loading.componentGroup = true;
  try {
    const { data, error } = await fetchFieldComponentGroupByType();
    if (error) {
      ElMessage.error(`请求失败: ${error.message}`);
      results.componentGroup = { error: error.message };
    } else {
      ElMessage.success('按类型分组成功');
      results.componentGroup = data;
      activeTab.value = 'componentGroup';
    }
  } catch (err) {
    ElMessage.error('请求异常');
    results.componentGroup = { error: '请求异常' };
  } finally {
    loading.componentGroup = false;
  }
};
</script>

<style scoped>
.test-page {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
  font-size: 16px;
}

.api-section {
  margin-bottom: 20px;
}

.result-section {
  margin-top: 20px;
}

.result-content {
  background-color: #f5f5f5;
  padding: 15px;
  border-radius: 4px;
  max-height: 400px;
  overflow-y: auto;
  font-family: 'Courier New', monospace;
  font-size: 12px;
  line-height: 1.4;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.flex {
  display: flex;
}

.items-center {
  align-items: center;
}

.gap-2 {
  gap: 8px;
}

.mb-4 {
  margin-bottom: 16px;
}
</style>
