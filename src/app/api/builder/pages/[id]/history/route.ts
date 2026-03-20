"use server";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/database/dbClient";
import type { ComponentConfig } from "@/types/builder";

export async function GET(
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

    const history = await prisma.publishHistory.findMany({
      where: { pageId: id },
      orderBy: { version: "desc" },
      take: 20,
    });

    const formattedHistory = history.map((record) => ({
      ...record,
      components: typeof record.components === "string"
        ? JSON.parse(record.components)
        : record.components,
    }));

    return NextResponse.json(formattedHistory);
  } catch (error) {
    console.error("获取发布历史失败:", error);
    return NextResponse.json({ error: "获取发布历史失败" }, { status: 500 });
  }
}
