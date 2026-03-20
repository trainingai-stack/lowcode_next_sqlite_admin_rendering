"use server";

import { NextResponse } from "next/server";
import prisma from "@/lib/database/dbClient";

// GET /api/builder/pages/[id]/history - 获取页面发布历史
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: pageId } = await params;

    // 获取发布历史记录
    const histories = await prisma.publishHistory.findMany({
      where: { pageId: pageId },
      orderBy: { publishedAt: "desc" },
      take: 20, // 最多返回20条记录
    });

    // 获取页面基本信息
    const page = await prisma.page.findUnique({
      where: { id: pageId },
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        version: true,
        publishedAt: true,
      },
    });

    if (!page) {
      return NextResponse.json({ error: "页面不存在" }, { status: 404 });
    }

    return NextResponse.json({
      page,
      histories: histories.map((h) => ({
        id: h.id,
        version: h.version,
        status: h.status,
        publishedAt: h.publishedAt,
        note: h.note,
      })),
    });
  } catch (error) {
    console.error("获取发布历史失败:", error);
    return NextResponse.json(
      { error: "获取发布历史失败" },
      { status: 500 }
    );
  }
}
