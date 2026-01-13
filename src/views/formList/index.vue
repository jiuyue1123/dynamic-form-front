<template>
  <div class="w-full min-h-screen bg-gray-50 p-8">
    <div class="max-w-6xl mx-auto">
      <!-- 页面头部 -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-800 mb-2">表单列表</h1>
        <p class="text-gray-600">选择一个表单进行填写</p>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="flex justify-center items-center py-20">
        <ElIcon class="is-loading text-4xl text-blue-500"><Loading /></ElIcon>
      </div>

      <!-- 表单列表 -->
      <div
        v-else-if="formList.length > 0"
        class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <div
          v-for="form in formList"
          :key="form.id"
          class="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 cursor-pointer"
          @click="goToForm(form.formId)"
        >
          <div class="flex items-start justify-between mb-4">
            <div class="flex-1">
              <h3 class="text-lg font-semibold text-gray-800 mb-2">{{ form.formName }}</h3>
              <p v-if="form.formDesc" class="text-sm text-gray-600 line-clamp-2">
                {{ form.formDesc }}
              </p>
            </div>
            <ElTag :type="form.status === 1 ? 'success' : 'danger'" size="small">
              {{ form.status === 1 ? '启用' : '禁用' }}
            </ElTag>
          </div>

          <div class="space-y-2 text-sm text-gray-500">
            <div class="flex items-center gap-2">
              <span class="font-medium">表单ID:</span>
              <span class="truncate">{{ form.formId }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="font-medium">版本:</span>
              <span>{{ form.schemaVersion }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="font-medium">字段数:</span>
              <span>{{ getFieldCount(form.fields) }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="font-medium">创建时间:</span>
              <span>{{ formatDate(form.createTime) }}</span>
            </div>
          </div>

          <div class="mt-4 pt-4 border-t border-gray-200 space-y-2">
            <ElButton
              type="primary"
              size="small"
              class="w-full"
              @click.stop="goToForm(form.formId)"
            >
              填写表单
            </ElButton>
            <ElButton size="small" class="w-full" @click.stop="viewFormData(form.formId)">
              查看数据
            </ElButton>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="text-center py-20">
        <div class="text-6xl mb-4">📋</div>
        <p class="text-gray-500 text-lg mb-4">暂无表单</p>
        <ElButton type="primary" @click="loadFormList">刷新</ElButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Loading } from '@element-plus/icons-vue';
import { fetchlist, type FormSchema } from '@/service/api/formSchema';

const router = useRouter();

// 响应式数据
const loading = ref(false);
const formList = ref<FormSchema[]>([]);

// 获取字段数量
const getFieldCount = (fields: any) => {
  if (typeof fields === 'string') {
    try {
      const parsed = JSON.parse(fields);
      return Array.isArray(parsed) ? parsed.length : 0;
    } catch {
      return 0;
    }
  }
  return Array.isArray(fields) ? fields.length : 0;
};

// 格式化日期
const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
};

// 跳转到表单填写页面
const goToForm = (formId: string) => {
  router.push({
    path: '/formRender',
    query: { formId },
  });
};

// 查看表单数据
const viewFormData = (formId: string) => {
  router.push({
    path: '/formDataList',
    query: { formId },
  });
};

// 加载表单列表
const loadFormList = async () => {
  loading.value = true;

  try {
    const { data, error } = await fetchlist();

    if (error) {
      ElMessage.error(error.message || '加载表单列表失败');
      return;
    }

    if (data) {
      // 只显示启用状态的表单
      formList.value = data.filter((form) => form.status === 1);
    }
  } catch (e) {
    ElMessage.error('加载表单列表时发生错误');
    console.error('加载表单列表错误:', e);
  } finally {
    loading.value = false;
  }
};

// 组件挂载时加载表单列表
onMounted(() => {
  loadFormList();
});
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
