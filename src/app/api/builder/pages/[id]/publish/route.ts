"use server";

import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/database/dbClient";
import type { ComponentConfig } from "@/types/builder";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const page = await prisma.page.findUnique({
      where: { id },
      include: {
        publishHistory: {
          orderBy: { version: "desc" },
          take: 1,
        },
      },
    });

    if (!page) {
      return NextResponse.json({ error: "页面不存在" }, { status: 404 });
    }

    const components: ComponentConfig[] = typeof page.components === "string"
      ? JSON.parse(page.components)
      : page.components;

    if (!components || components.length === 0) {
      return NextResponse.json({ error: "页面没有任何组件，无法发布" }, { status: 400 });
    }

    const currentVersion = page.publishHistory.length > 0 ? page.publishHistory[0].version : 0;
    const newVersion = currentVersion + 1;

    const updatedPage = await prisma.$transaction(async (tx) => {
      await tx.publishHistory.create({
        data: {
          pageId: id,
          version: newVersion,
          components: JSON.stringify(components),
        },
      });

      return tx.page.update({
        where: { id },
        data: {
          status: "PUBLISHED",
          publishedAt: new Date(),
        },
      });
    });

    revalidatePath(`/p/${page.slug}`);

    return NextResponse.json({
      ...updatedPage,
      version: newVersion,
      message: "页面发布成功",
    });
  } catch (error) {
    console.error("发布页面失败:", error);
    return NextResponse.json({ error: "发布页面失败" }, { status: 500 });
  }
}
