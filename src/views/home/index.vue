<template>
  <div class="w-full min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
    <div class="max-w-7xl mx-auto px-4 py-12">
      <!-- 页面头部 -->
      <div class="text-center mb-12">
        <h1 class="text-5xl font-bold text-gray-800 mb-4">动态表单系统</h1>
        <p class="text-xl text-gray-600">灵活、强大的表单设计与数据管理平台</p>
      </div>

      <!-- 功能导航卡片 -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        <!-- 表单设计器 -->
        <div
          class="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 p-8 cursor-pointer transform hover:-translate-y-2"
          @click="navigateTo('/formDesgin')"
        >
          <div
            class="flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-6 mx-auto"
          >
            <ElIcon class="text-4xl text-blue-600"><Edit /></ElIcon>
          </div>
          <h3 class="text-2xl font-semibold text-gray-800 mb-3 text-center">表单设计器</h3>
          <p class="text-gray-600 text-center mb-4">拖拽式设计表单，配置字段属性，导出JSON配置</p>
          <div class="flex flex-wrap gap-2 justify-center">
            <ElTag size="small">拖拽设计</ElTag>
            <ElTag size="small" type="success">字段配置</ElTag>
            <ElTag size="small" type="warning">JSON导出</ElTag>
          </div>
        </div>

        <!-- 表单列表 -->
        <div
          class="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 p-8 cursor-pointer transform hover:-translate-y-2"
          @click="navigateTo('/formList')"
        >
          <div
            class="flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-6 mx-auto"
          >
            <ElIcon class="text-4xl text-green-600"><List /></ElIcon>
          </div>
          <h3 class="text-2xl font-semibold text-gray-800 mb-3 text-center">表单列表</h3>
          <p class="text-gray-600 text-center mb-4">浏览所有可用表单，填写表单或查看提交数据</p>
          <div class="flex flex-wrap gap-2 justify-center">
            <ElTag size="small">表单浏览</ElTag>
            <ElTag size="small" type="success">在线填写</ElTag>
            <ElTag size="small" type="info">数据查看</ElTag>
          </div>
        </div>
      </div>

      <!-- 快速操作区域 -->
      <div class="bg-white rounded-xl shadow-lg p-8 mb-12">
        <h2 class="text-2xl font-semibold text-gray-800 mb-6 text-center">快速操作</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <ElButton type="primary" size="large" class="h-16" @click="navigateTo('/formDesgin')">
            <ElIcon class="mr-2"><Plus /></ElIcon>
            创建新表单
          </ElButton>
          <ElButton type="success" size="large" class="h-16" @click="navigateTo('/formList')">
            <ElIcon class="mr-2"><View /></ElIcon>
            浏览表单
          </ElButton>
          <ElButton type="warning" size="large" class="h-16" @click="showHelp">
            <ElIcon class="mr-2"><QuestionFilled /></ElIcon>
            使用帮助
          </ElButton>
        </div>
      </div>

      <!-- 功能特性介绍 -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center mb-4">
            <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
              <ElIcon class="text-2xl text-blue-600"><Setting /></ElIcon>
            </div>
            <h3 class="text-lg font-semibold text-gray-800">灵活配置</h3>
          </div>
          <p class="text-gray-600">支持多种字段类型，丰富的配置选项，满足各种表单需求</p>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center mb-4">
            <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
              <ElIcon class="text-2xl text-green-600"><Check /></ElIcon>
            </div>
            <h3 class="text-lg font-semibold text-gray-800">数据验证</h3>
          </div>
          <p class="text-gray-600">内置多种验证规则，支持自定义正则表达式，确保数据质量</p>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center mb-4">
            <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mr-4">
              <ElIcon class="text-2xl text-purple-600"><DataLine /></ElIcon>
            </div>
            <h3 class="text-lg font-semibold text-gray-800">数据管理</h3>
          </div>
          <p class="text-gray-600">完善的数据管理功能，支持查询、筛选、导出和状态管理</p>
        </div>
      </div>

      <!-- 统计信息（可选） -->
      <div class="mt-12 bg-white rounded-xl shadow-lg p-8">
        <h2 class="text-2xl font-semibold text-gray-800 mb-6 text-center">系统统计</h2>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div class="text-center">
            <div class="text-4xl font-bold text-blue-600 mb-2">{{ stats.totalForms }}</div>
            <div class="text-gray-600">表单总数</div>
          </div>
          <div class="text-center">
            <div class="text-4xl font-bold text-green-600 mb-2">{{ stats.activeForms }}</div>
            <div class="text-gray-600">启用表单</div>
          </div>
          <div class="text-center">
            <div class="text-4xl font-bold text-purple-600 mb-2">{{ stats.totalSubmissions }}</div>
            <div class="text-gray-600">提交总数</div>
          </div>
          <div class="text-center">
            <div class="text-4xl font-bold text-orange-600 mb-2">{{ stats.todaySubmissions }}</div>
            <div class="text-gray-600">今日提交</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 帮助对话框 -->
    <ElDialog v-model="helpVisible" title="使用帮助" width="600px">
      <div class="space-y-4">
        <div>
          <h3 class="text-lg font-semibold text-gray-800 mb-2">1. 表单设计器</h3>
          <p class="text-gray-600">
            从左侧组件库拖拽组件到中间设计区域，点击组件可在右侧配置属性，完成后可导出JSON配置或直接保存。
          </p>
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-800 mb-2">2. 表单列表</h3>
          <p class="text-gray-600">
            查看所有可用表单，点击"填写表单"进行在线填写，点击"查看数据"查看该表单的所有提交记录。
          </p>
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-800 mb-2">3. 数据管理</h3>
          <p class="text-gray-600">
            查看所有表单的提交数据，支持按表单ID、状态、时间范围筛选，可以查看详情、作废/恢复、删除数据。
          </p>
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-800 mb-2">4. 数据详情</h3>
          <p class="text-gray-600">
            查看单条数据的完整信息，包括所有字段值、扩展信息等，支持复制数据和状态管理。
          </p>
        </div>
      </div>
      <template #footer>
        <ElButton type="primary" @click="helpVisible = false">知道了</ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  Edit,
  List,
  Document,
  Plus,
  View,
  DataAnalysis,
  QuestionFilled,
  Setting,
  Check,
  DataLine,
} from '@element-plus/icons-vue';
import { fetchlist } from '@/service/api/formSchema';
import { fetchFormDataPage } from '@/service/api/formData';

const router = useRouter();
const helpVisible = ref(false);

// 统计数据
const stats = reactive({
  totalForms: 0,
  activeForms: 0,
  totalSubmissions: 0,
  todaySubmissions: 0,
});

// 导航到指定路径
const navigateTo = (path: string) => {
  router.push(path);
};

// 显示帮助
const showHelp = () => {
  helpVisible.value = true;
};

// 加载统计数据
const loadStats = async () => {
  try {
    // 加载表单统计
    const { data: formData } = await fetchlist();
    if (formData) {
      stats.totalForms = formData.length;
      stats.activeForms = formData.filter((form) => form.status === 1).length;
    }

    // 加载数据统计
    const { data: submissionData } = await fetchFormDataPage({ pageNum: 1, pageSize: 1 });
    if (submissionData) {
      stats.totalSubmissions = submissionData.total;
    }

    // 加载今日提交统计
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const { data: todayData } = await fetchFormDataPage({
      submitTimeStart: today.toISOString(),
      pageNum: 1,
      pageSize: 1,
    });
    if (todayData) {
      stats.todaySubmissions = todayData.total;
    }
  } catch (error) {
    console.error('加载统计数据失败:', error);
  }
};

// 组件挂载时加载统计数据
onMounted(() => {
  loadStats();
});
</script>

<style scoped>
/* 使用 UnoCSS 类名，无需额外样式 */
</style>
