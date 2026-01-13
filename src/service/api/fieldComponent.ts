import request from '../request';

// 枚举类型定义
export const ComponentType = {
  BASE: 'base',
  ADVANCED: 'advanced',
} as const;

export type ComponentType = (typeof ComponentType)[keyof typeof ComponentType];

export const StatusEnum = {
  ENABLED: '1',
  DISABLED: '0',
} as const;

export type StatusEnum = (typeof StatusEnum)[keyof typeof StatusEnum];

// 字段组件实体类型
export interface FieldComponent {
  id: number;
  componentCode: string;
  componentName: string;
  componentType: ComponentType;
  sort: number;
  icon: string;
  description: string;
  status: StatusEnum;
  createTime: string;
  updateTime: string;
}

// 按类型分组的响应数据结构
export interface ComponentGroupByType {
  base?: FieldComponent[];
  advanced?: FieldComponent[];
}

/**
 * 获取字段组件列表
 */
export function fetchFieldComponentList() {
  return request.get<FieldComponent[]>('/fieldComponent/list');
}

/**
 * 按类型分组获取字段组件
 */
export function fetchFieldComponentGroupByType() {
  return request.get<ComponentGroupByType>('/fieldComponent/groupByType');
}
