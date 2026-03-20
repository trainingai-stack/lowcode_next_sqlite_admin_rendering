import type { ComponentConfig } from "@/types/builder";

export interface ValidationError {
  type: "required" | "image" | "link";
  message: string;
  componentId?: string;
  field?: string;
}

export interface ValidationWarning {
  message: string;
  componentId?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

// 安全获取字符串值
function getString(value: unknown): string {
  if (typeof value === "string") return value;
  return "";
}

// 检查URL是否是图片
function isImageUrl(url: string): boolean {
  if (!url) return false;
  const imageExtensions = [".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg", ".bmp", ".ico"];
  const lowerUrl = url.toLowerCase();
  return imageExtensions.some((ext) => lowerUrl.endsWith(ext) || lowerUrl.includes(ext + "?"));
}

// 检查URL是否是外部链接
function isExternalLink(url: string): boolean {
  if (!url) return false;
  return url.startsWith("http://") || url.startsWith("https://");
}

// 验证图片URL是否可访问
async function validateImageUrl(url: string): Promise<{ valid: boolean; message?: string }> {
  try {
    // 对于数据URI，直接认为有效
    if (url.startsWith("data:")) {
      return { valid: true };
    }

    // 对于相对路径，直接认为有效（无法验证）
    if (!isExternalLink(url)) {
      return { valid: true };
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(url, {
      method: "HEAD",
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return { valid: false, message: `图片链接返回状态码: ${response.status}` };
    }

    const contentType = response.headers.get("content-type");
    if (contentType && !contentType.startsWith("image/")) {
      return { valid: false, message: `链接返回的不是图片内容: ${contentType}` };
    }

    return { valid: true };
  } catch (error) {
    return { valid: false, message: `无法访问图片链接: ${error instanceof Error ? error.message : "未知错误"}` };
  }
}

// 验证外部链接是否可访问
async function validateExternalLink(url: string): Promise<{ valid: boolean; message?: string }> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(url, {
      method: "HEAD",
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok && response.status !== 405) {
      // 405 表示方法不允许，但链接可能存在
      return { valid: false, message: `链接返回状态码: ${response.status}` };
    }

    return { valid: true };
  } catch (error) {
    return { valid: false, message: `无法访问链接: ${error instanceof Error ? error.message : "未知错误"}` };
  }
}

// 验证单个组件
async function validateComponent(component: ComponentConfig): Promise<ValidationError[]> {
  const errors: ValidationError[] = [];
  const { type, props, id } = component;

  switch (type) {
    case "hero":
      if (getString(props.title).trim() === "") {
        errors.push({
          type: "required",
          message: "Hero组件需要标题",
          componentId: id,
          field: "title",
        });
      }
      if (props.backgroundImage) {
        const imageUrl = getString(props.backgroundImage);
        if (imageUrl) {
          const imageValid = await validateImageUrl(imageUrl);
          if (!imageValid.valid) {
            errors.push({
              type: "image",
              message: `背景图片验证失败: ${imageValid.message}`,
              componentId: id,
              field: "backgroundImage",
            });
          }
        }
      }
      if (props.ctaLink && isExternalLink(getString(props.ctaLink))) {
        const linkValid = await validateExternalLink(getString(props.ctaLink));
        if (!linkValid.valid) {
          errors.push({
            type: "link",
            message: `CTA链接验证失败: ${linkValid.message}`,
            componentId: id,
            field: "ctaLink",
          });
        }
      }
      break;

    case "avatar":
      if (getString(props.imageUrl).trim() === "") {
        errors.push({
          type: "required",
          message: "Avatar组件需要图片",
          componentId: id,
          field: "imageUrl",
        });
      } else {
        const imageUrl = getString(props.imageUrl);
        const imageValid = await validateImageUrl(imageUrl);
        if (!imageValid.valid) {
          errors.push({
            type: "image",
            message: `头像图片验证失败: ${imageValid.message}`,
            componentId: id,
            field: "imageUrl",
          });
        }
      }
      break;

    case "text":
      if (getString(props.content).trim() === "") {
        errors.push({
          type: "required",
          message: "Text组件需要内容",
          componentId: id,
          field: "content",
        });
      }
      break;

    case "button":
      if (getString(props.text).trim() === "") {
        errors.push({
          type: "required",
          message: "Button组件需要文本",
          componentId: id,
          field: "text",
        });
      }
      if (props.link && isExternalLink(getString(props.link))) {
        const linkValid = await validateExternalLink(getString(props.link));
        if (!linkValid.valid) {
          errors.push({
            type: "link",
            message: `按钮链接验证失败: ${linkValid.message}`,
            componentId: id,
            field: "link",
          });
        }
      }
      break;

    case "gallery":
      if (!Array.isArray(props.images) || props.images.length === 0) {
        errors.push({
          type: "required",
          message: "Gallery组件需要至少一张图片",
          componentId: id,
          field: "images",
        });
      } else {
        for (let i = 0; i < props.images.length; i++) {
          const image = props.images[i];
          const imageUrl = typeof image === "object" && image !== null ? getString(image.url) : "";
          if (imageUrl.trim() === "") {
            errors.push({
              type: "required",
              message: `Gallery第${i + 1}张图片缺少URL`,
              componentId: id,
              field: `images[${i}].url`,
            });
          } else {
            const imageValid = await validateImageUrl(imageUrl);
            if (!imageValid.valid) {
              errors.push({
                type: "image",
                message: `Gallery第${i + 1}张图片验证失败: ${imageValid.message}`,
                componentId: id,
                field: `images[${i}].url`,
              });
            }
          }
        }
      }
      break;

    case "card":
      if (getString(props.title).trim() === "") {
        errors.push({
          type: "required",
          message: "Card组件需要标题",
          componentId: id,
          field: "title",
        });
      }
      if (props.image) {
        const imageUrl = getString(props.image);
        if (imageUrl) {
          const imageValid = await validateImageUrl(imageUrl);
          if (!imageValid.valid) {
            errors.push({
              type: "image",
              message: `卡片图片验证失败: ${imageValid.message}`,
              componentId: id,
              field: "image",
            });
          }
        }
      }
      if (props.link && isExternalLink(getString(props.link))) {
        const linkValid = await validateExternalLink(getString(props.link));
        if (!linkValid.valid) {
          errors.push({
            type: "link",
            message: `卡片链接验证失败: ${linkValid.message}`,
            componentId: id,
            field: "link",
          });
        }
      }
      break;

    case "section":
      if (getString(props.title).trim() === "") {
        errors.push({
          type: "required",
          message: "Section组件需要标题",
          componentId: id,
          field: "title",
        });
      }
      break;

    case "social":
      if (!Array.isArray(props.links) || props.links.length === 0) {
        errors.push({
          type: "required",
          message: "Social组件需要至少一个社交链接",
          componentId: id,
          field: "links",
        });
      } else {
        for (let i = 0; i < props.links.length; i++) {
          const link = props.links[i];
          const linkUrl = typeof link === "object" && link !== null ? getString(link.url) : "";
          if (linkUrl.trim() === "") {
            errors.push({
              type: "required",
              message: `Social第${i + 1}个链接缺少URL`,
              componentId: id,
              field: `links[${i}].url`,
            });
          } else if (isExternalLink(linkUrl)) {
            const linkValid = await validateExternalLink(linkUrl);
            if (!linkValid.valid) {
              errors.push({
                type: "link",
                message: `Social第${i + 1}个链接验证失败: ${linkValid.message}`,
                componentId: id,
                field: `links[${i}].url`,
              });
            }
          }
        }
      }
      break;
  }

  return errors;
}

// 验证页面是否可以发布
export async function validatePageForPublish(components: ComponentConfig[]): Promise<ValidationResult> {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];

  if (!components || components.length === 0) {
    errors.push({
      type: "required",
      message: "页面需要至少一个组件",
    });
    return { valid: false, errors, warnings };
  }

  // 验证每个组件
  for (const component of components) {
    const componentErrors = await validateComponent(component);
    errors.push(...componentErrors);
  }

  // 检查是否有hero组件
  const hasHero = components.some((c) => c.type === "hero");
  if (!hasHero) {
    warnings.push({
      message: "建议添加Hero组件作为页面头部",
    });
  }

  // 检查是否有section组件
  const hasSection = components.some((c) => c.type === "section");
  if (!hasSection) {
    warnings.push({
      message: "建议使用Section组件组织内容",
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
