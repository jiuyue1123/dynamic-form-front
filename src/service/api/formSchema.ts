import type { FormField } from '@/components/DynamicForm/index.vue';
import request from '../request';

// 表单状态枚举
export const FormStatusEnum = {
  ENABLED: 1,
  DISABLED: 0,
} as const;

export type FormStatusEnum = (typeof FormStatusEnum)[keyof typeof FormStatusEnum];

// 表单Schema实体类型
export interface FormSchema {
  id: number;
  formId: string;
  formName: string;
  schemaVersion: string;
  formDesc?: string;
  fields: FormField[];
  status: FormStatusEnum;
  createTime: string;
  updateTime: string;
}

// 创建表单Schema DTO
export interface CreateFormSchemaDTO {
  formName: string;
  formDesc?: string;
  fields: FormField[] | string;
  status: FormStatusEnum;
}

/**
 * 创建表单Schema
 * @param data 表单Schema数据
 */
export function createFormSchema(data: CreateFormSchemaDTO) {
  // 序列化
  data.fields = JSON.stringify(data.fields);
  return request.post<FormSchema>('/formSchema', data);
}

/**
 * 更新表单Schema
 * @param data 表单Schema数据
 */
export function modifyFormSchemaStatus(data: { formId: string; status: FormStatusEnum }) {
  return request.put<FormSchema>('/formSchema', data);
}

/**
 * 根据ID获取表单Schema详情
 * @param id 表单Schema ID
 */
export function fetchFormSchemaByFormId(formId: string) {
  return request.get<FormSchema>(`/formSchema?formId=${formId}`);
}

/**
 * 获取所有表单Schema列表（不分页）
 */
export function fetchlist() {
  return request.get<FormSchema[]>('/formSchema/list');
}

/**
 * 更新表单Schema状态
 * @param id 表单Schema ID
 * @param status 状态值
 */
export function updateFormSchemaStatus(id: number, status: FormStatusEnum) {
  return request.put('/formSchema/status', { id, status });
}
