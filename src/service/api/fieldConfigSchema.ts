import request from '../request';

// 枚举类型定义
export const RequiredEnum = {
  REQUIRED: 1,
  NOT_REQUIRED: 0,
} as const;

export type RequiredEnum = (typeof RequiredEnum)[keyof typeof RequiredEnum];

// 字段配置模式实体类型
export interface FieldConfigSchema {
  id: number;
  componentCode: string;
  configKey: string;
  configLabel: string;
  configType: string;
  configOptions: string;
  defaultValue: string;
  isRequired: RequiredEnum;
  sort: number;
  description: string;
  createTime: string;
  updateTime: string;
}

// DTO 类型定义
export interface FieldConfigSchemaQueryDTO {
  componentCode: string;
}

// 按组件代码分组的响应数据结构
export interface SchemaGroupByComponentCode {
  [componentCode: string]: FieldConfigSchema[];
}

/**
 * 根据组件代码查询字段配置模式
 * @param params 查询参数
 */
export function fetchFieldConfigSchemaByComponent(params: FieldConfigSchemaQueryDTO) {
  return request.get<FieldConfigSchema[]>('/fieldConfigSchema', params);
}

/**
 * 获取字段配置模式列表
 */
export function fetchFieldConfigSchemaList() {
  return request.get<FieldConfigSchema[]>('/fieldConfigSchema/list');
}

/**
 * 按组件代码分组获取字段配置模式
 */
export function fetchFieldConfigSchemaGroupByComponentCode() {
  return request.get<SchemaGroupByComponentCode>('/fieldConfigSchema/groupByComponentCode');
}
