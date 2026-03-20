import { cache } from "react";
import prisma from "@/lib/database/dbClient";
import type { ComponentConfig } from "@/types/builder";
import { SSRComponentRenderer } from "@/components/SSRComponents/SSRComponentRenderer";

// 缓存页面数据 - React Cache
const getPageData = cache(async (slug: string) => {
  const page = await prisma.page.findUnique({
    where: { slug },
  });

  if (!page || page.status !== "PUBLISHED") {
    return null;
  }

  // 解析组件数据
  let components: ComponentConfig[] = [];
  try {
    components =
      typeof page.components === "string"
        ? JSON.parse(page.components)
        : page.components;
  } catch (error) {
    console.error("解析组件数据失败:", error);
    components = [];
  }

  return {
    id: page.id,
    title: page.title,
    description: page.description,
    components,
    viewCount: page.viewCount,
    publishedAt: page.publishedAt,
  };
});

// 异步更新访问次数（不阻塞渲染）
const incrementViewCount = async (slug: string) => {
  try {
    await prisma.page.update({
      where: { slug },
      data: { viewCount: { increment: 1 } },
    });
  } catch (error) {
    console.error("更新访问次数失败:", error);
  }
};

// 生成页面元数据
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pageData = await getPageData(slug);

  if (!pageData) {
    return {
      title: "页面不存在",
      description: "请求的页面不存在或未发布",
    };
  }

  return {
    title: pageData.title,
    description:
      pageData.description || `${pageData.title} - 由低代码平台搭建`,
  };
}

// 页面缓存配置 - Next.js 增量静态再生
export const revalidate = 3600; // 1小时缓存

export default async function PublishedPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pageData = await getPageData(slug);

  // 异步更新访问次数，不阻塞渲染
  incrementViewCount(slug);

  if (!pageData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">404</h1>
          <p className="text-xl text-gray-600 mb-8">页面不存在或未发布</p>
          <a
            href="/"
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            返回首页
          </a>
        </div>
      </div>
    );
  }

  const components: ComponentConfig[] = pageData.components;

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-6xl mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
          {pageData.title}
        </h1>
        <div className="space-y-4">
          {components.map((component) => (
            <div key={component.id}>
              <SSRComponentRenderer component={component} />
            </div>
          ))}
          {components.length === 0 && (
            <div className="text-center text-gray-500 py-20">
              <p className="text-xl">页面暂无内容</p>
            </div>
          )}
        </div>
        <div className="mt-12 pt-8 border-t border-gray-200 text-center text-gray-500 text-sm">
          <p>由低代码平台搭建 • 访问次数: {pageData.viewCount + 1}</p>
          {pageData.publishedAt && (
            <p className="mt-1">
              发布时间: {new Date(pageData.publishedAt).toLocaleDateString("zh-CN")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
