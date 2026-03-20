import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/database/dbClient";

// GET /api/builder/pages/[id]/history - 获取页面发布历史
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // 检查页面是否存在
    const page = await prisma.page.findUnique({
      where: { id },
    });

    if (!page) {
      return NextResponse.json(
        { error: "页面不存在" },
        { status: 404 }
      );
    }

    // 获取发布历史
    const histories = await prisma.pageHistory.findMany({
      where: { pageId: id },
      orderBy: { publishedAt: "desc" },
      select: {
        id: true,
        pageId: true,
        title: true,
        slug: true,
        description: true,
        version: true,
        publishedAt: true,
        publishedBy: true,
        validationResult: true,
      },
    });

    // 解析 JSON 字段
    const formattedHistories = histories.map((history) => ({
      ...history,
      validationResult: history.validationResult
        ? (typeof history.validationResult === "string"
          ? JSON.parse(history.validationResult)
          : history.validationResult)
        : null,
    }));

    return NextResponse.json(formattedHistories);
  } catch (error) {
    console.error("获取发布历史失败:", error);
    return NextResponse.json(
      { error: "获取发布历史失败" },
      { status: 500 }
    );
  }
}
