import { notFound } from "next/navigation";
import prisma from "@/lib/database/dbClient";
import type { ComponentConfig } from "@/types/builder";
import { PageRenderer } from "@/components/PageRenderer";

interface Props {
  params: Promise<{ id: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const page = await prisma.page.findUnique({
    where: { id },
  });

  if (!page) {
    return { title: "页面未找到" };
  }

  return {
    title: `预览: ${page.title}`,
  };
}

export default async function PreviewPage({ params }: Props) {
  const { id } = await params;

  const page = await prisma.page.findUnique({
    where: { id },
  });

  if (!page) {
    notFound();
  }

  const components: ComponentConfig[] = typeof page.components === "string"
    ? JSON.parse(page.components)
    : page.components;

  return (
    <div className="min-h-screen">
      <div className="fixed top-0 left-0 right-0 bg-yellow-100 border-b border-yellow-300 px-4 py-2 text-center text-sm z-50">
        <span className="font-medium">预览模式</span>
        <span className="mx-2">|</span>
        <span>{page.title}</span>
        <span className="mx-2">|</span>
        <span className="text-gray-600">此页面仅用于预览，尚未发布</span>
      </div>
      <div className="pt-10">
        <PageRenderer components={components} />
      </div>
    </div>
  );
}
