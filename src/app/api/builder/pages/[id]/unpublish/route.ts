import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/database/dbClient";

// POST /api/builder/pages/[id]/unpublish - 下线页面
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // 检查页面是否存在
    const existingPage = await prisma.page.findUnique({
      where: { id },
    });

    if (!existingPage) {
      return NextResponse.json(
        { error: "页面不存在" },
        { status: 404 }
      );
    }

    // 更新页面状态为已下线
    const updatedPage = await prisma.page.update({
      where: { id },
      data: {
        status: "OFFLINE",
      },
    });

    return NextResponse.json({
      success: true,
      page: updatedPage,
    });
  } catch (error) {
    console.error("下线页面失败:", error);
    return NextResponse.json(
      { error: "下线页面失败" },
      { status: 500 }
    );
  }
}
