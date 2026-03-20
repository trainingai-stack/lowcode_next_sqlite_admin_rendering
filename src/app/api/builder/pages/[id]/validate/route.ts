"use server";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/database/dbClient";
import { validatePage, checkLinksAccessibility } from "@/lib/builder/validation";
import type { ComponentConfig } from "@/types/builder";

// POST /api/builder/pages/[id]/validate - 验证页面是否可以发布
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: pageId } = await params;

    // 获取页面数据
    const page = await prisma.page.findUnique({
      where: { id: pageId },
    });

    if (!page) {
      return NextResponse.json({ error: "页面不存在" }, { status: 404 });
    }

    // 解析组件数据
    let components: ComponentConfig[] = [];
    try {
      components =
        typeof page.components === "string"
          ? JSON.parse(page.components)
          : page.components;
    } catch (error) {
      return NextResponse.json(
        { error: "组件数据解析失败" },
        { status: 400 }
      );
    }

    // 基本验证
    const basicValidation = validatePage(components, page.title);

    // 链接可访问性检查（可选，因为可能会有CORS问题）
    let linkIssues: Awaited<ReturnType<typeof checkLinksAccessibility>> = [];
    try {
      linkIssues = await checkLinksAccessibility(components);
    } catch (error) {
      console.log("链接检查失败，跳过:", error);
    }

    // 合并所有问题
    const allIssues = [...basicValidation.issues, ...linkIssues];
    const hasErrors = allIssues.some((issue) => issue.type === "error");

    return NextResponse.json({
      isValid: !hasErrors,
      issues: allIssues,
      basicCheck: basicValidation,
      linkCheck: {
        isValid: linkIssues.length === 0,
        issues: linkIssues,
      },
    });
  } catch (error) {
    console.error("验证页面失败:", error);
    return NextResponse.json(
      { error: "验证页面失败" },
      { status: 500 }
    );
  }
}
