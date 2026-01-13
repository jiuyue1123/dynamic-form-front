<template>
  <div class="w-full min-h-screen bg-gray-50 p-8">
    <div class="max-w-7xl mx-auto">
      <!-- 页面头部 -->
      <div class="mb-8">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-3xl font-bold text-gray-800 mb-2">
              {{ currentFormSchema ? currentFormSchema.formName : '表单数据管理' }}
            </h1>
            <p class="text-gray-600">
              {{
                currentFormSchema
                  ? currentFormSchema.formDesc || '查看该表单的所有提交数据'
                  : '查看和管理已提交的表单数据'
              }}
            </p>
          </div>
          <ElButton v-if="route.query.formId" @click="goBack">返回表单列表</ElButton>
        </div>
      </div>

      <!-- 搜索筛选区域 -->
      <div class="bg-white rounded-lg shadow-sm p-6 mb-6">
        <ElForm :model="searchForm" inline>
          <ElFormItem label="表单ID">
            <ElInput
              v-model="searchForm.formId"
              placeholder="请输入表单ID"
              clearable
              style="width: 200px"
            />
          </ElFormItem>
          <ElFormItem label="状态">
            <ElSelect
              v-model="searchForm.status"
              placeholder="请选择状态"
              clearable
              style="width: 120px"
            >
              <ElOption label="有效" :value="1" />
              <ElOption label="作废" :value="0" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="提交时间">
            <ElDatePicker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 240px"
              @change="handleDateChange"
            />
          </ElFormItem>
          <ElFormItem>
            <ElButton type="primary" @click="handleSearch">搜索</ElButton>
            <ElButton @click="handleReset">重置</ElButton>
          </ElFormItem>
        </ElForm>
      </div>

      <!-- 数据表格 -->
      <div class="bg-white rounded-lg shadow-sm">
        <ElTable :data="dataList" v-loading="loading" stripe>
          <ElTableColumn prop="id" label="ID" width="80" />
          <ElTableColumn prop="formId" label="表单ID" min-width="200" show-overflow-tooltip />
          <ElTableColumn prop="schemaVersion" label="版本" width="100" />
          <ElTableColumn label="提交数据" min-width="200">
            <template #default="{ row }">
              <div class="text-sm text-gray-600 truncate">
                {{ formatFormData(row.formDataJson) }}
              </div>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="submitTime" label="提交时间" width="180" />
          <ElTableColumn prop="status" label="状态" width="80">
            <template #default="{ row }">
              <ElTag :type="row.status === 1 ? 'success' : 'danger'" size="small">
                {{ row.status === 1 ? '有效' : '作废' }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <ElButton size="small" @click="viewDetail(row)">详情</ElButton>
              <ElButton
                size="small"
                :type="row.status === 1 ? 'warning' : 'success'"
                @click="toggleStatus(row)"
              >
                {{ row.status === 1 ? '作废' : '恢复' }}
              </ElButton>
              <ElButton size="small" type="danger" @click="deleteData(row)">删除</ElButton>
            </template>
          </ElTableColumn>
        </ElTable>

        <!-- 分页 -->
        <div class="flex justify-center py-4">
          <ElPagination
            v-model:current-page="pagination.pageNum"
            v-model:page-size="pagination.pageSize"
            :total="pagination.total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import {
  fetchFormDataPage,
  updateFormDataStatus,
  deleteFormData,
  parseFormDataVO,
  type FormData,
  type FormDataQueryDTO,
  type FormDataVO,
} from '@/service/api/formData';
import { fetchFormSchemaByFormId, type FormSchema } from '@/service/api/formSchema';

const router = useRouter();
const route = useRoute();

// 响应式数据
const loading = ref(false);
const dataList = ref<FormData[]>([]);
const dateRange = ref<[Date, Date] | null>(null);
const currentFormSchema = ref<FormSchema | null>(null);

// 搜索表单
const searchForm = reactive<FormDataQueryDTO>({
  formId: '',
  status: undefined,
  submitTimeStart: '',
  submitTimeEnd: '',
});

// 分页数据
const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0,
});

// 格式化表单数据显示
const formatFormData = (data: Record<string, any>) => {
  if (!data) return '-';
  const entries = Object.entries(data);
  if (entries.length === 0) return '-';
  const preview = entries
    .slice(0, 2)
    .map(([key, value]) => `${key}: ${value}`)
    .join(', ');
  return entries.length > 2 ? `${preview}...` : preview;
};

// 日期范围变化处理
const handleDateChange = (value: [Date, Date] | null) => {
  if (value) {
    searchForm.submitTimeStart = value[0].toISOString();
    searchForm.submitTimeEnd = value[1].toISOString();
  } else {
    searchForm.submitTimeStart = '';
    searchForm.submitTimeEnd = '';
  }
};

// 搜索处理
const handleSearch = () => {
  pagination.pageNum = 1;
  loadDataList();
};

// 重置搜索
const handleReset = () => {
  searchForm.formId = '';
  searchForm.status = undefined;
  searchForm.submitTimeStart = '';
  searchForm.submitTimeEnd = '';
  dateRange.value = null;
  pagination.pageNum = 1;
  loadDataList();
};

// 加载数据列表
const loadDataList = async () => {
  loading.value = true;

  try {
    const params: FormDataQueryDTO = {
      ...searchForm,
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize,
    };

    const { data, error } = await fetchFormDataPage(params);

    if (error) {
      ElMessage.error(error.message || '加载数据失败');
      return;
    }

    if (data) {
      // 解析VO为前端使用的数据格式
      dataList.value = data.records.map((vo: FormDataVO) => parseFormDataVO(vo));
      pagination.total = data.total;
    }
  } catch (e) {
    ElMessage.error('加载数据时发生错误');
    console.error('加载数据错误:', e);
  } finally {
    loading.value = false;
  }
};

// 查看详情
const viewDetail = (row: FormData) => {
  router.push({
    path: '/formDataDetail',
    query: { id: row.id },
  });
};

// 切换状态
const toggleStatus = async (row: FormData) => {
  const action = row.status === 1 ? '作废' : '恢复';
  try {
    await ElMessageBox.confirm(`确定要${action}这条数据吗？`, '确认操作', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });

    const newStatus = row.status === 1 ? 0 : 1;
    const { error } = await updateFormDataStatus(row.id, newStatus);

    if (error) {
      ElMessage.error(error.message || `${action}失败`);
      return;
    }

    row.status = newStatus;
    ElMessage.success(`${action}成功`);
  } catch {
    // 用户取消操作
  }
};

// 删除数据
const deleteData = async (row: FormData) => {
  try {
    await ElMessageBox.confirm('确定要删除这条数据吗？删除后无法恢复！', '确认删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error',
    });

    const { error } = await deleteFormData(row.id);

    if (error) {
      ElMessage.error(error.message || '删除失败');
      return;
    }

    ElMessage.success('删除成功');
    loadDataList();
  } catch {
    // 用户取消操作
  }
};

// 分页处理
const handleSizeChange = (size: number) => {
  pagination.pageSize = size;
  loadDataList();
};

const handleCurrentChange = (page: number) => {
  pagination.pageNum = page;
  loadDataList();
};

// 返回表单列表
const goBack = () => {
  router.push('/formList');
};

// 加载表单Schema信息
const loadFormSchema = async (formId: string) => {
  try {
    const { data, error } = await fetchFormSchemaByFormId(formId);

    if (error || !data) {
      console.warn('加载表单Schema失败');
      return;
    }

    // 解析 fields 字段
    if (typeof data.fields === 'string') {
      try {
        data.fields = JSON.parse(data.fields);
      } catch (e) {
        console.warn('解析表单字段失败');
      }
    }

    currentFormSchema.value = data;
  } catch (e) {
    console.warn('加载表单Schema时发生错误:', e);
  }
};

// 组件挂载时加载数据
onMounted(() => {
  // 如果URL中有formId参数，自动设置搜索条件
  const formIdFromQuery = route.query.formId as string;
  if (formIdFromQuery) {
    searchForm.formId = formIdFromQuery;
    loadFormSchema(formIdFromQuery);
  }

  loadDataList();
});
</script>

<style scoped>
/* 使用 UnoCSS 类名，无需额外样式 */
</style>
