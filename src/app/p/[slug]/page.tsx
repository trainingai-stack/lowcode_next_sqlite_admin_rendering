import { notFound } from "next/navigation";
import prisma from "@/lib/database/dbClient";
import type { ComponentConfig } from "@/types/builder";
import { PageRenderer } from "@/components/PageRenderer";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";
export const revalidate = 60;

export async function generateStaticParams() {
  const pages = await prisma.page.findMany({
    where: { status: "PUBLISHED" },
    select: { slug: true },
  });

  return pages.map((page) => ({
    slug: page.slug,
  }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const page = await prisma.page.findUnique({
    where: { slug },
  });

  if (!page) {
    return { title: "页面未找到" };
  }

  return {
    title: page.title,
    description: page.description || page.title,
  };
}

export default async function PublishedPage({ params }: Props) {
  const { slug } = await params;

  const page = await prisma.page.findUnique({
    where: { slug },
  });

  if (!page || page.status !== "PUBLISHED") {
    notFound();
  }

  await prisma.page.update({
    where: { id: page.id },
    data: { viewCount: { increment: 1 } },
  });

  const components: ComponentConfig[] = typeof page.components === "string"
    ? JSON.parse(page.components)
    : page.components;

  return (
    <div className="min-h-screen">
      <PageRenderer components={components} />
    </div>
  );
}
