"use server";

import { NextResponse } from "next/server";
import prisma from "@/lib/database/dbClient";

// GET /api/p/[slug] - 获取已发布页面数据
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const page = await prisma.page.findUnique({
      where: { slug },
    });

    if (!page || page.status !== "PUBLISHED") {
      return NextResponse.json(
        { error: "页面不存在或未发布" },
        { status: 404 }
      );
    }

    // 更新访问次数
    await prisma.page.update({
      where: { slug },
      data: { viewCount: { increment: 1 } },
    });

    // 解析组件数据
    let components = [];
    try {
      components =
        typeof page.components === "string"
          ? JSON.parse(page.components)
          : page.components;
    } catch (error) {
      console.error("解析组件数据失败:", error);
      components = [];
    }

    return NextResponse.json({
      id: page.id,
      title: page.title,
      description: page.description,
      components,
      viewCount: page.viewCount + 1, // 包含本次访问
      publishedAt: page.publishedAt,
    });
  } catch (error) {
    console.error("获取页面失败:", error);
    return NextResponse.json(
      { error: "获取页面失败" },
      { status: 500 }
    );
  }
}
