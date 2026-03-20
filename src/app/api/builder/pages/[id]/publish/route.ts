import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/database/dbClient";
import { publishPageSchema } from "@/lib/builder/schemas";
import { validatePageForPublish } from "@/lib/builder/validation";
import type { ComponentConfig } from "@/types/builder";
import { z } from "zod";

// POST /api/builder/pages/[id]/publish - 发布页面
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // 验证请求数据
    const validatedData = publishPageSchema.parse(body);

    // 获取页面
    const page = await prisma.page.findUnique({
      where: { id },
      include: {
        histories: {
          orderBy: { version: "desc" },
          take: 1,
        },
      },
    });

    if (!page) {
      return NextResponse.json(
        { error: "页面不存在" },
        { status: 404 }
      );
    }

    // 解析组件
    let components: ComponentConfig[] = [];
    if (typeof page.components === "string") {
      try {
        components = JSON.parse(page.components) as ComponentConfig[];
      } catch {
        components = [];
      }
    } else if (Array.isArray(page.components)) {
      components = JSON.parse(JSON.stringify(page.components)) as ComponentConfig[];
    }

    // 验证页面
    const validationResult = await validatePageForPublish(components);

    if (!validationResult.valid) {
      return NextResponse.json(
        {
          error: "页面验证失败",
          validationResult,
        },
        { status: 400 }
      );
    }

    // 计算新版本号
    const nextVersion = page.histories.length > 0 ? page.histories[0].version + 1 : 1;

    // 创建发布历史记录
    await prisma.pageHistory.create({
      data: {
        pageId: id,
        title: page.title,
        slug: page.slug,
        description: page.description,
        components: JSON.stringify(components),
        version: nextVersion,
        publishedBy: validatedData.publishedBy,
        validationResult: JSON.parse(JSON.stringify(validationResult)),
      },
    });

    // 更新页面状态为已发布
    const updatedPage = await prisma.page.update({
      where: { id },
      data: {
        status: "PUBLISHED",
        publishedAt: new Date(),
        publishedBy: validatedData.publishedBy,
      },
    });

    return NextResponse.json({
      success: true,
      page: updatedPage,
      validationResult,
      version: nextVersion,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "数据验证失败", details: error.issues },
        { status: 400 }
      );
    }

    console.error("发布页面失败:", error);
    return NextResponse.json(
      { error: "发布页面失败" },
      { status: 500 }
    );
  }
}

// GET /api/builder/pages/[id]/publish/validate - 验证页面
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // 获取页面
    const page = await prisma.page.findUnique({
      where: { id },
    });

    if (!page) {
      return NextResponse.json(
        { error: "页面不存在" },
        { status: 404 }
      );
    }

    // 解析组件
    let components: ComponentConfig[] = [];
    if (typeof page.components === "string") {
      try {
        components = JSON.parse(page.components) as ComponentConfig[];
      } catch {
        components = [];
      }
    } else if (Array.isArray(page.components)) {
      components = JSON.parse(JSON.stringify(page.components)) as ComponentConfig[];
    }

    // 验证页面
    const validationResult = await validatePageForPublish(components);

    return NextResponse.json({
      valid: validationResult.valid,
      validationResult,
    });
  } catch (error) {
    console.error("验证页面失败:", error);
    return NextResponse.json(
      { error: "验证页面失败" },
      { status: 500 }
    );
  }
}
