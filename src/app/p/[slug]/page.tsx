import { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/database/dbClient";
import { PublishedComponentRenderer } from "@/components/PublishedComponents/PublishedComponentRenderer";
import type { ComponentConfig } from "@/types/builder";

interface PublishedPageProps {
  params: Promise<{ slug: string }>;
}

// 生成元数据
export async function generateMetadata({ params }: PublishedPageProps): Promise<Metadata> {
  const { slug } = await params;

  const page = await prisma.page.findUnique({
    where: {
      slug,
      status: "PUBLISHED",
    },
  });

  if (!page) {
    return {
      title: "页面不存在",
    };
  }

  return {
    title: page.title,
    description: page.description || undefined,
  };
}

// 缓存配置 - ISR
export const revalidate = 60;

export default async function PublishedPage({ params }: PublishedPageProps) {
  const { slug } = await params;

  // 获取已发布的页面
  const page = await prisma.page.findUnique({
    where: {
      slug,
      status: "PUBLISHED",
    },
  });

  if (!page) {
    notFound();
  }

  // 解析组件
  let components: ComponentConfig[] = [];
  if (typeof page.components === "string") {
    try {
      components = JSON.parse(page.components) as ComponentConfig[];
    } catch {
      components = [];
    }
  } else if (Array.isArray(page.components)) {
    components = JSON.parse(JSON.stringify(page.components)) as ComponentConfig[];
  }

  // 异步记录访问（不阻塞渲染）
  recordPageView(page.id, slug).catch(console.error);

  return (
    <main className="min-h-screen bg-white">
      {components.map((component) => (
        <PublishedComponentRenderer
          key={component.id}
          component={component}
        />
      ))}
    </main>
  );
}

// 记录页面访问
async function recordPageView(pageId: string, slug: string) {
  try {
    // 创建访问记录
    await prisma.pageView.create({
      data: {
        pageId,
        slug,
      },
    });

    // 更新页面总访问次数
    await prisma.page.update({
      where: { id: pageId },
      data: { viewCount: { increment: 1 } },
    });
  } catch (error) {
    console.error("记录页面访问失败:", error);
  }
}
