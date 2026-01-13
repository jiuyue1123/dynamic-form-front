import request from '../request';

// 表单数据状态枚举
export const FormDataStatusEnum = {
  VALID: 1,
  INVALID: 0,
} as const;

export type FormDataStatusEnum = (typeof FormDataStatusEnum)[keyof typeof FormDataStatusEnum];

// 表单数据VO类型（后端返回的数据）
export interface FormDataVO {
  id: number;
  formId: string;
  schemaVersion: string;
  formDataJson: string; // 后端返回的是JSON字符串
  submitTime: string;
  status: FormDataStatusEnum;
  extInfo?: string; // 后端返回的是JSON字符串
}

// 表单数据实体类型（前端使用）
export interface FormData {
  id: number;
  formId: string;
  schemaVersion: string;
  formDataJson: Record<string, any>;
  submitTime: string;
  status: FormDataStatusEnum;
  extInfo?: Record<string, any>;
}

// 保存表单数据 DTO
export interface FormDataSaveDTO {
  formId: string;
  schemaVersion: string;
  formDataJson: string; // 需要序列化为JSON字符串
  status: FormDataStatusEnum;
  extInfo?: string; // 需要序列化为JSON字符串
}

// 更新表单数据 DTO
export interface FormDataUpdateDTO {
  id: number;
  formDataJson: string; // 需要序列化为JSON字符串
  status?: FormDataStatusEnum;
  extInfo?: string; // 需要序列化为JSON字符串
}

// 查询表单数据 DTO
export interface FormDataQueryDTO {
  formId?: string;
  schemaVersion?: string;
  status?: FormDataStatusEnum;
  submitTimeStart?: string;
  submitTimeEnd?: string;
  pageNum?: number;
  pageSize?: number;
}

// 分页响应数据结构
export interface PageResult<T> {
  records: T[];
  total: number;
  size: number;
  current: number;
  pages: number;
}

/**
 * 提交表单数据
 * @param data 表单数据
 */
export function submitFormData(data: {
  formId: string;
  schemaVersion: string;
  formDataJson: Record<string, any>;
  extInfo?: Record<string, any>;
}) {
  const dto: FormDataSaveDTO = {
    formId: data.formId,
    schemaVersion: data.schemaVersion,
    formDataJson: JSON.stringify(data.formDataJson),
    status: 1,
    extInfo: data.extInfo ? JSON.stringify(data.extInfo) : undefined,
  };
  return request.post<FormDataVO>('/formData', dto);
}

/**
 * 更新表单数据
 * @param data 表单数据
 */
export function updateFormData(data: {
  id: number;
  formDataJson: Record<string, any>;
  status?: FormDataStatusEnum;
  extInfo?: Record<string, any>;
}) {
  const dto: FormDataUpdateDTO = {
    id: data.id,
    formDataJson: JSON.stringify(data.formDataJson),
    status: data.status,
    extInfo: data.extInfo ? JSON.stringify(data.extInfo) : undefined,
  };
  return request.put<boolean>('/formData', dto);
}

/**
 * 根据ID获取表单数据详情
 * @param id 表单数据ID
 */
export function fetchFormDataById(id: number) {
  return request.get<FormDataVO>(`/formData/${id}`);
}

/**
 * 分页查询表单数据列表
 * @param params 查询参数
 */
export function fetchFormDataPage(params?: FormDataQueryDTO) {
  return request.post<PageResult<FormDataVO>>('/formData/page', params);
}

/**
 * 根据formId获取表单数据列表（不分页）
 * @param formId 表单业务标识
 */
export function fetchFormDataListByFormId(formId: string) {
  return request.get<FormDataVO[]>(`/formData/list/${formId}`);
}

/**
 * 更新表单数据状态
 * @param id 表单数据ID
 * @param status 状态值
 */
export function updateFormDataStatus(id: number, status: FormDataStatusEnum) {
  return request.put<boolean>(`/formData/${id}/status/${status}`);
}

/**
 * 删除表单数据（逻辑删除）
 * @param id 表单数据ID
 */
export function deleteFormData(id: number) {
  return request.delete<boolean>(`/formData/${id}`);
}

/**
 * 解析FormDataVO为FormData（将JSON字符串转换为对象）
 * @param vo 后端返回的VO对象
 */
export function parseFormDataVO(vo: FormDataVO): FormData {
  return {
    ...vo,
    formDataJson:
      typeof vo.formDataJson === 'string' ? JSON.parse(vo.formDataJson) : vo.formDataJson,
    extInfo: vo.extInfo && typeof vo.extInfo === 'string' ? JSON.parse(vo.extInfo) : vo.extInfo,
  };
}
