"use server";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/database/dbClient";
import { validatePage } from "@/lib/builder/validation";
import type { ComponentConfig } from "@/types/builder";

// POST /api/builder/pages/[id]/publish - 发布页面
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: pageId } = await params;
    const body = await request.json();
    const { note = "" } = body;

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

    // 验证页面
    const validation = validatePage(components, page.title);
    if (!validation.isValid) {
      return NextResponse.json(
        {
          error: "页面验证失败",
          issues: validation.issues,
        },
        { status: 400 }
      );
    }

    // 执行发布
    const newVersion = page.version + 1;

    const updatedPage = await prisma.$transaction(async (tx) => {
      // 更新页面状态
      const updated = await tx.page.update({
        where: { id: pageId },
        data: {
          status: "PUBLISHED",
          version: newVersion,
          publishedAt: new Date(),
        },
      });

      // 创建发布历史记录
      await tx.publishHistory.create({
        data: {
          pageId: pageId,
          version: newVersion,
          status: "PUBLISHED",
          note: note || `版本 ${newVersion} 发布`,
        },
      });

      return updated;
    });

    // 生成分享链接
    const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/p/${page.slug}`;

    return NextResponse.json({
      success: true,
      message: "发布成功",
      page: {
        id: updatedPage.id,
        title: updatedPage.title,
        slug: updatedPage.slug,
        status: updatedPage.status,
        version: updatedPage.version,
        publishedAt: updatedPage.publishedAt,
      },
      shareUrl,
      qrCodeData: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(shareUrl)}`,
    });
  } catch (error) {
    console.error("发布页面失败:", error);
    return NextResponse.json(
      { error: "发布页面失败" },
      { status: 500 }
    );
  }
}

// DELETE /api/builder/pages/[id]/publish - 下线页面
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: pageId } = await params;

    // 获取页面数据
    const page = await prisma.page.findUnique({
      where: { id: pageId },
    });

    if (!page) {
      return NextResponse.json({ error: "页面不存在" }, { status: 404 });
    }

    if (page.status !== "PUBLISHED") {
      return NextResponse.json(
        { error: "页面当前不是已发布状态" },
        { status: 400 }
      );
    }

    // 执行下线
    const updatedPage = await prisma.$transaction(async (tx) => {
      // 更新页面状态
      const updated = await tx.page.update({
        where: { id: pageId },
        data: {
          status: "UNPUBLISHED",
          unpublishedAt: new Date(),
        },
      });

      // 创建发布历史记录
      await tx.publishHistory.create({
        data: {
          pageId: pageId,
          version: page.version,
          status: "UNPUBLISHED",
          note: "页面下线",
        },
      });

      return updated;
    });

    return NextResponse.json({
      success: true,
      message: "页面已下线",
      page: {
        id: updatedPage.id,
        title: updatedPage.title,
        slug: updatedPage.slug,
        status: updatedPage.status,
        unpublishedAt: updatedPage.unpublishedAt,
      },
    });
  } catch (error) {
    console.error("下线页面失败:", error);
    return NextResponse.json(
      { error: "下线页面失败" },
      { status: 500 }
    );
  }
}
