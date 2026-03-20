import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/database/dbClient";

// GET /api/p/[slug] - 获取已发布页面数据（用于公开访问）
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    // 获取已发布的页面
    const page = await prisma.page.findUnique({
      where: {
        slug,
        status: "PUBLISHED",
      },
    });

    if (!page) {
      return NextResponse.json(
        { error: "页面不存在或已下线" },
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

    // 记录访问（异步，不阻塞响应）
    recordPageView(page.id, slug, request).catch(console.error);

    return NextResponse.json({
      id: page.id,
      title: page.title,
      slug: page.slug,
      description: page.description,
      components,
      publishedAt: page.publishedAt,
      viewCount: page.viewCount,
    });
  } catch (error) {
    console.error("获取页面失败:", error);
    return NextResponse.json(
      { error: "获取页面失败" },
      { status: 500 }
    );
  }
}

// 记录页面访问
async function recordPageView(pageId: string, slug: string, request: NextRequest) {
  try {
    const headers = request.headers;
    const userAgent = headers.get("user-agent");
    const referer = headers.get("referer");

    // 获取IP（考虑代理）
    const forwardedFor = headers.get("x-forwarded-for");
    const realIp = headers.get("x-real-ip");
    const ip = forwardedFor?.split(",")[0]?.trim() ||
               realIp ||
               "unknown";

    // 创建访问记录
    await prisma.pageView.create({
      data: {
        pageId,
        slug,
        ip: ip === "unknown" ? null : ip,
        userAgent,
        referer,
      },
    });

    // 更新页面访问计数
    await prisma.page.update({
      where: { id: pageId },
      data: {
        viewCount: {
          increment: 1,
        },
      },
    });
  } catch (error) {
    console.error("记录页面访问失败:", error);
  }
}
