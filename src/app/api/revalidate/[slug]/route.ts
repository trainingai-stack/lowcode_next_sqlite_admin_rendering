"use server";

import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import prisma from "@/lib/database/dbClient";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const page = await prisma.page.findUnique({
      where: { slug },
    });

    if (!page) {
      return NextResponse.json({ error: "页面不存在" }, { status: 404 });
    }

    revalidatePath(`/p/${slug}`);

    return NextResponse.json({ success: true, message: "缓存已更新" });
  } catch (error) {
    console.error("重新验证缓存失败:", error);
    return NextResponse.json({ error: "重新验证缓存失败" }, { status: 500 });
  }
}
