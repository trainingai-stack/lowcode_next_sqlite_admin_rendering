"use server";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/database/dbClient";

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

    if (page.status !== "PUBLISHED") {
      return NextResponse.json({ error: "只有已发布的页面才能下线" }, { status: 400 });
    }

    const updatedPage = await prisma.page.update({
      where: { id },
      data: {
        status: "OFFLINE",
      },
    });

    return NextResponse.json({
      ...updatedPage,
      message: "页面已下线",
    });
  } catch (error) {
    console.error("下线页面失败:", error);
    return NextResponse.json({ error: "下线页面失败" }, { status: 500 });
  }
}
