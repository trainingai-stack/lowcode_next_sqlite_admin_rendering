import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/database/dbClient";

// GET /api/builder/pages/[id]/preview - 获取页面预览数据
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
    let components: unknown[] = [];
    if (typeof page.components === "string") {
      try {
        components = JSON.parse(page.components);
      } catch {
        components = [];
      }
    } else if (Array.isArray(page.components)) {
      components = page.components;
    }

    return NextResponse.json({
      id: page.id,
      title: page.title,
      slug: page.slug,
      description: page.description,
      components,
      status: page.status,
      publishedAt: page.publishedAt,
    });
  } catch (error) {
    console.error("获取预览数据失败:", error);
    return NextResponse.json(
      { error: "获取预览数据失败" },
      { status: 500 }
    );
  }
}
