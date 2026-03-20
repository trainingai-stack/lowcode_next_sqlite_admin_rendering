import type { ComponentConfig } from "@/types/builder";
import { componentDefaults } from "./defaults";

export interface ValidationIssue {
  type: "error" | "warning";
  componentId: string;
  componentType: string;
  message: string;
  field?: string;
}

export interface ValidationResult {
  isValid: boolean;
  issues: ValidationIssue[];
}

// 检查URL是否有效（基本格式检查）
const isValidUrl = (url: string): boolean => {
  if (!url || !url.trim()) return false;
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// 检查图片URL是否可能有效
const isValidImageUrl = (url: string): boolean => {
  if (!isValidUrl(url)) return false;
  // 检查是否是占位图片
  const placeholderPatterns = [
    "placeholder.com",
    "placehold.it",
    "via.placeholder.com",
    "dummyimage.com",
  ];
  return !placeholderPatterns.some((pattern) => url.toLowerCase().includes(pattern));
};

// 验证单个组件
const validateComponent = (component: ComponentConfig): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];
  const defaults = componentDefaults[component.type];
  const props = component.props;

  switch (component.type) {
    case "hero":
      if (!props.title || !props.title.trim() || props.title === defaults?.props.title) {
        issues.push({
          type: "error",
          componentId: component.id,
          componentType: "hero",
          message: "标题不能为空或使用默认值",
          field: "title",
        });
      }
      if (props.imageUrl && !isValidImageUrl(props.imageUrl)) {
        issues.push({
          type: "error",
          componentId: component.id,
          componentType: "hero",
          message: "背景图片链接无效",
          field: "imageUrl",
        });
      }
      break;

    case "avatar":
      if (props.imageUrl && !isValidImageUrl(props.imageUrl)) {
        issues.push({
          type: "warning",
          componentId: component.id,
          componentType: "avatar",
          message: "头像图片链接无效",
          field: "imageUrl",
        });
      }
      break;

    case "text":
      if (!props.content || !props.content.trim()) {
        issues.push({
          type: "error",
          componentId: component.id,
          componentType: "text",
          message: "文本内容不能为空",
          field: "content",
        });
      }
      break;

    case "button":
      if (!props.text || !props.text.trim()) {
        issues.push({
          type: "error",
          componentId: component.id,
          componentType: "button",
          message: "按钮文字不能为空",
          field: "text",
        });
      }
      if (props.link && !isValidUrl(props.link)) {
        issues.push({
          type: "error",
          componentId: component.id,
          componentType: "button",
          message: "按钮链接无效",
          field: "link",
        });
      }
      break;

    case "gallery":
      if (!props.images || props.images.length === 0) {
        issues.push({
          type: "warning",
          componentId: component.id,
          componentType: "gallery",
          message: "图片画廊没有图片",
        });
      } else {
        props.images.forEach((img: any, index: number) => {
          if (!img.url || !isValidImageUrl(img.url)) {
            issues.push({
              type: "error",
              componentId: component.id,
              componentType: "gallery",
              message: `第 ${index + 1} 张图片链接无效`,
              field: `images[${index}].url`,
            });
          }
        });
      }
      break;

    case "contact":
      if (props.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(props.email)) {
        issues.push({
          type: "error",
          componentId: component.id,
          componentType: "contact",
          message: "邮箱格式无效",
          field: "email",
        });
      }
      if (props.phone && !/^[\d\s\-\+\(\)]+$/.test(props.phone)) {
        issues.push({
          type: "warning",
          componentId: component.id,
          componentType: "contact",
          message: "电话号码格式可能不正确",
          field: "phone",
        });
      }
      break;

    case "social":
      if (props.links && props.links.length > 0) {
        props.links.forEach((link: any, index: number) => {
          if (link.url && !isValidUrl(link.url)) {
            issues.push({
              type: "error",
              componentId: component.id,
              componentType: "social",
              message: `${link.platform || "第 " + (index + 1) + " 个"}社交链接无效`,
              field: `links[${index}].url`,
            });
          }
        });
      }
      break;

    case "card":
      if (!props.title || !props.title.trim()) {
        issues.push({
          type: "error",
          componentId: component.id,
          componentType: "card",
          message: "卡片标题不能为空",
          field: "title",
        });
      }
      if (props.imageUrl && !isValidImageUrl(props.imageUrl)) {
        issues.push({
          type: "warning",
          componentId: component.id,
          componentType: "card",
          message: "卡片图片链接无效",
          field: "imageUrl",
        });
      }
      if (props.link && !isValidUrl(props.link)) {
        issues.push({
          type: "error",
          componentId: component.id,
          componentType: "card",
          message: "卡片链接无效",
          field: "link",
        });
      }
      break;

    case "section":
      if (!props.title || !props.title.trim()) {
        issues.push({
          type: "error",
          componentId: component.id,
          componentType: "section",
          message: "章节标题不能为空",
          field: "title",
        });
      }
      break;
  }

  return issues;
};

// 验证整个页面
export const validatePage = (
  components: ComponentConfig[],
  pageTitle?: string
): ValidationResult => {
  const issues: ValidationIssue[] = [];

  // 检查页面基本信息
  if (!pageTitle || !pageTitle.trim()) {
    issues.push({
      type: "error",
      componentId: "page",
      componentType: "page",
      message: "页面标题不能为空",
      field: "title",
    });
  }

  // 检查是否有组件
  if (!components || components.length === 0) {
    issues.push({
      type: "error",
      componentId: "page",
      componentType: "page",
      message: "页面至少需要一个组件",
    });
  } else {
    // 验证每个组件
    components.forEach((component) => {
      const componentIssues = validateComponent(component);
      issues.push(...componentIssues);
    });
  }

  const hasErrors = issues.some((issue) => issue.type === "error");

  return {
    isValid: !hasErrors,
    issues,
  };
};

// 批量检查链接可访问性（服务端使用）
export const checkLinksAccessibility = async (
  components: ComponentConfig[]
): Promise<ValidationIssue[]> => {
  const issues: ValidationIssue[] = [];
  const urlsToCheck: Set<string> = new Set();

  // 收集所有需要检查的URL
  components.forEach((component) => {
    const props = component.props;

    // 图片URL
    if (props.imageUrl) urlsToCheck.add(props.imageUrl);
    if (props.backgroundImage) urlsToCheck.add(props.backgroundImage);

    // 链接URL
    if (props.link) urlsToCheck.add(props.link);

    // 画廊图片
    if (props.images && Array.isArray(props.images)) {
      props.images.forEach((img: any) => {
        if (img.url) urlsToCheck.add(img.url);
      });
    }

    // 社交链接
    if (props.links && Array.isArray(props.links)) {
      props.links.forEach((link: any) => {
        if (link.url) urlsToCheck.add(link.url);
      });
    }
  });

  // 并发检查URL可访问性
  const checkPromises = Array.from(urlsToCheck).map(async (url) => {
    try {
      const response = await fetch(url, {
        method: "HEAD",
        mode: "no-cors",
        timeout: 5000,
      } as any);
      return { url, accessible: true };
    } catch (error) {
      // HEAD请求失败，尝试GET
      try {
        const response = await fetch(url, {
          method: "GET",
          mode: "no-cors",
          timeout: 5000,
        } as any);
        return { url, accessible: true };
      } catch {
        return { url, accessible: false };
      }
    }
  });

  const results = await Promise.all(checkPromises);

  // 找出不可访问的URL
  const inaccessibleUrls = results.filter((r) => !r.accessible).map((r) => r.url);

  // 将不可访问的URL映射回组件
  if (inaccessibleUrls.length > 0) {
    components.forEach((component) => {
      const props = component.props;

      inaccessibleUrls.forEach((url) => {
        if (props.imageUrl === url || props.backgroundImage === url) {
          issues.push({
            type: "warning",
            componentId: component.id,
            componentType: component.type,
            message: `图片链接无法访问: ${url}`,
          });
        }

        if (props.link === url) {
          issues.push({
            type: "warning",
            componentId: component.id,
            componentType: component.type,
            message: `链接无法访问: ${url}`,
          });
        }

        if (props.images && Array.isArray(props.images)) {
          props.images.forEach((img: any, index: number) => {
            if (img.url === url) {
              issues.push({
                type: "warning",
                componentId: component.id,
                componentType: component.type,
                message: `画廊图片 ${index + 1} 无法访问: ${url}`,
              });
            }
          });
        }

        if (props.links && Array.isArray(props.links)) {
          props.links.forEach((link: any) => {
            if (link.url === url) {
              issues.push({
                type: "warning",
                componentId: component.id,
                componentType: component.type,
                message: `${link.platform || "社交"}链接无法访问: ${url}`,
              });
            }
          });
        }
      });
    });
  }

  return issues;
};
