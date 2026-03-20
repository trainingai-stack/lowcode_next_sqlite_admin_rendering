"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { PublishedComponentRenderer } from "@/components/PublishedComponents/PublishedComponentRenderer";
import type { ComponentConfig } from "@/types/builder";

interface PreviewData {
  id: string;
  title: string;
  slug: string;
  description?: string;
  components: ComponentConfig[];
  status: string;
}

export default function PreviewPage() {
  const params = useParams();
  const pageId = params.pageId as string;

  const [previewData, setPreviewData] = useState<PreviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!pageId) return;

    const fetchPreviewData = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/builder/pages/${pageId}/preview`);

        if (!response.ok) {
          throw new Error("获取预览数据失败");
        }

        const data = await response.json();
        setPreviewData(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "获取预览数据失败");
      } finally {
        setLoading(false);
      }
    };

    fetchPreviewData();
  }, [pageId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">加载预览...</p>
        </div>
      </div>
    );
  }

  if (error || !previewData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || "页面不存在"}</p>
          <button
            onClick={() => window.close()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            关闭窗口
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* 预览模式指示器 */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-blue-600 text-white py-2 px-4 text-center">
        <div className="flex items-center justify-center gap-4">
          <span className="font-medium">🔍 预览模式</span>
          <span className="text-sm opacity-90">
            {previewData.title} ({previewData.status === "PUBLISHED" ? "已发布" : previewData.status === "OFFLINE" ? "已下线" : "草稿"})
          </span>
          <button
            onClick={() => window.close()}
            className="ml-4 px-3 py-1 bg-white text-blue-600 rounded text-sm hover:bg-gray-100 transition-colors"
          >
            关闭预览
          </button>
        </div>
      </div>

      {/* 页面内容 */}
      <main className="pt-12">
        {previewData.components.map((component) => (
          <PublishedComponentRenderer
            key={component.id}
            component={component}
          />
        ))}
      </main>
    </div>
  );
}
