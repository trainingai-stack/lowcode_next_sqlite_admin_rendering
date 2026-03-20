"use server";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/database/dbClient";
import type { ComponentConfig, ValidationResult, ValidationError } from "@/types/builder";

async function validateImageUrl(url: string): Promise<boolean> {
  if (!url) return false;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(url, { 
      method: "HEAD", 
      signal: controller.signal,
      headers: { "User-Agent": "Mozilla/5.0" }
    });
    clearTimeout(timeoutId);
    
    const contentType = response.headers.get("content-type");
    return response.ok && contentType ? contentType.startsWith("image/") : false;
  } catch {
    return false;
  }
}

async function validateLink(url: string): Promise<boolean> {
  if (!url) return false;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(url, { 
      method: "HEAD", 
      signal: controller.signal,
      headers: { "User-Agent": "Mozilla/5.0" }
    });
    clearTimeout(timeoutId);
    
    return response.ok;
  } catch {
    return false;
  }
}

async function validateComponent(component: ComponentConfig): Promise<ValidationError[]> {
  const errors: ValidationError[] = [];
  const { type, props, id } = component;

  switch (type) {
    case "hero":
      if (!props.title || props.title.trim() === "") {
        errors.push({
          type: "required",
          componentId: id,
          componentType: type,
          field: "title",
          message: "Hero 组件缺少标题",
        });
      }
      if (props.backgroundImage && !(await validateImageUrl(props.backgroundImage))) {
        errors.push({
          type: "invalid_image",
          componentId: id,
          componentType: type,
          field: "backgroundImage",
          message: `Hero 组件的背景图片链接无效: ${props.backgroundImage}`,
        });
      }
      if (props.ctaLink && !(await validateLink(props.ctaLink))) {
        errors.push({
          type: "invalid_link",
          componentId: id,
          componentType: type,
          field: "ctaLink",
          message: `Hero 组件的 CTA 链接无效: ${props.ctaLink}`,
        });
      }
      break;

    case "avatar":
      if (!props.imageUrl || props.imageUrl.trim() === "") {
        errors.push({
          type: "required",
          componentId: id,
          componentType: type,
          field: "imageUrl",
          message: "Avatar 组件缺少图片链接",
        });
      } else if (!(await validateImageUrl(props.imageUrl))) {
        errors.push({
          type: "invalid_image",
          componentId: id,
          componentType: type,
          field: "imageUrl",
          message: `Avatar 组件的图片链接无效: ${props.imageUrl}`,
        });
      }
      break;

    case "text":
      if (!props.content || props.content.trim() === "") {
        errors.push({
          type: "required",
          componentId: id,
          componentType: type,
          field: "content",
          message: "Text 组件缺少内容",
        });
      }
      break;

    case "button":
      if (!props.text || props.text.trim() === "") {
        errors.push({
          type: "required",
          componentId: id,
          componentType: type,
          field: "text",
          message: "Button 组件缺少按钮文字",
        });
      }
      if (props.link && !(await validateLink(props.link))) {
        errors.push({
          type: "invalid_link",
          componentId: id,
          componentType: type,
          field: "link",
          message: `Button 组件的链接无效: ${props.link}`,
        });
      }
      break;

    case "gallery":
      if (!props.images || props.images.length === 0) {
        errors.push({
          type: "required",
          componentId: id,
          componentType: type,
          field: "images",
          message: "Gallery 组件缺少图片",
        });
      } else {
        for (let i = 0; i < props.images.length; i++) {
          const img = props.images[i];
          if (img.url && !(await validateImageUrl(img.url))) {
            errors.push({
              type: "invalid_image",
              componentId: id,
              componentType: type,
              field: `images[${i}].url`,
              message: `Gallery 组件第 ${i + 1} 张图片链接无效: ${img.url}`,
            });
          }
        }
      }
      break;

    case "contact":
      if (!props.email && !props.phone && !props.address) {
        errors.push({
          type: "required",
          componentId: id,
          componentType: type,
          field: "contact",
          message: "Contact 组件至少需要填写一项联系方式",
        });
      }
      break;

    case "social":
      if (!props.links || props.links.length === 0) {
        errors.push({
          type: "required",
          componentId: id,
          componentType: type,
          field: "links",
          message: "Social 组件缺少社交链接",
        });
      } else {
        for (let i = 0; i < props.links.length; i++) {
          const link = props.links[i];
          if (link.url && !(await validateLink(link.url))) {
            errors.push({
              type: "invalid_link",
              componentId: id,
              componentType: type,
              field: `links[${i}].url`,
              message: `Social 组件 ${link.platform} 链接无效: ${link.url}`,
            });
          }
        }
      }
      break;

    case "card":
      if (!props.title || props.title.trim() === "") {
        errors.push({
          type: "required",
          componentId: id,
          componentType: type,
          field: "title",
          message: "Card 组件缺少标题",
        });
      }
      if (props.image && !(await validateImageUrl(props.image))) {
        errors.push({
          type: "invalid_image",
          componentId: id,
          componentType: type,
          field: "image",
          message: `Card 组件的图片链接无效: ${props.image}`,
        });
      }
      if (props.link && !(await validateLink(props.link))) {
        errors.push({
          type: "invalid_link",
          componentId: id,
          componentType: type,
          field: "link",
          message: `Card 组件的链接无效: ${props.link}`,
        });
      }
      break;

    case "section":
      if (!props.title || props.title.trim() === "") {
        errors.push({
          type: "required",
          componentId: id,
          componentType: type,
          field: "title",
          message: "Section 组件缺少标题",
        });
      }
      break;
  }

  return errors;
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const page = await prisma.page.findUnique({
      where: { id },
    });

    if (!page) {
      return NextResponse.json({ error: "页面不存在" }, { status: 404 });
    }

    const components: ComponentConfig[] = typeof page.components === "string"
      ? JSON.parse(page.components)
      : page.components;

    if (!components || components.length === 0) {
      const result: ValidationResult = {
        valid: false,
        errors: [{
          type: "required",
          componentId: "page",
          componentType: "page",
          field: "components",
          message: "页面没有任何组件，请先添加组件",
        }],
      };
      return NextResponse.json(result);
    }

    const allErrors: ValidationError[] = [];
    for (const component of components) {
      const errors = await validateComponent(component);
      allErrors.push(...errors);
    }

    const result: ValidationResult = {
      valid: allErrors.length === 0,
      errors: allErrors,
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("验证页面失败:", error);
    return NextResponse.json({ error: "验证页面失败" }, { status: 500 });
  }
}
