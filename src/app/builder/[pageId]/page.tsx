"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { BuilderProvider } from "@/components/Builder/BuilderProvider";
import { Toolbar } from "@/components/Builder/Toolbar";
import { ComponentPanel } from "@/components/Builder/ComponentPanel";
import { Canvas } from "@/components/Builder/Canvas";
import { PropertyPanel } from "@/components/Builder/PropertyPanel";
import { useBuilderContext } from "@/components/Builder/BuilderProvider";
import type { ComponentConfig } from "@/types/builder";

interface PageData {
  id: string;
  title: string;
  slug: string;
  description?: string;
  components: ComponentConfig[];
  status: string;
  publishedAt?: string;
  viewCount: number;
}

function BuilderEditorContent({ pageId, pageData }: { pageId: string; pageData: PageData }) {
  const { components } = useBuilderContext();
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [currentPageData, setCurrentPageData] = useState<PageData>(pageData);
  const lastSavedComponents = useRef<string>(JSON.stringify(pageData.components));
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const saveToDatabase = useCallback(async (componentsToSave: ComponentConfig[]) => {
    if (!pageData) return;

    try {
      setSaveStatus("saving");
      const saveData = {
        title: currentPageData.title,
        slug: currentPageData.slug,
        description: currentPageData.description,
        components: JSON.stringify(componentsToSave),
      };

      const response = await fetch(`/api/builder/pages/${pageId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(saveData),
      });

      if (!response.ok) {
        throw new Error("保存失败");
      }

      lastSavedComponents.current = JSON.stringify(componentsToSave);
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2000);
    } catch (err) {
      console.error("Auto save error:", err);
      setSaveStatus("error");
    }
  }, [pageId, currentPageData]);

  useEffect(() => {
    const currentComponentsStr = JSON.stringify(components);
    if (currentComponentsStr !== lastSavedComponents.current) {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      saveTimeoutRef.current = setTimeout(() => {
        saveToDatabase(components);
      }, 500);
    }

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [components, saveToDatabase]);

  const handleSave = async () => {
    if (!pageData) return;

    try {
      setIsSaving(true);
      await saveToDatabase(components);
      alert("页面已保存");
    } catch (err) {
      console.error("Save error:", err);
      alert(err instanceof Error ? err.message : "保存失败");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    try {
      setIsPublishing(true);
      const response = await fetch(`/api/builder/pages/${pageId}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publishedBy: "user" }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "发布失败");
      }

      const data = await response.json();
      setCurrentPageData({
        ...currentPageData,
        status: "PUBLISHED",
        publishedAt: new Date().toISOString(),
      });
      alert(`页面发布成功！版本: ${data.version}`);
      router.refresh();
    } catch (err) {
      console.error("Publish error:", err);
      alert(err instanceof Error ? err.message : "发布失败");
    } finally {
      setIsPublishing(false);
    }
  };

  const handleUnpublish = async () => {
    try {
      setIsPublishing(true);
      const response = await fetch(`/api/builder/pages/${pageId}/unpublish`, {
        method: "POST",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "下线失败");
      }

      setCurrentPageData({
        ...currentPageData,
        status: "OFFLINE",
      });
      alert("页面已下线");
      router.refresh();
    } catch (err) {
      console.error("Unpublish error:", err);
      alert(err instanceof Error ? err.message : "下线失败");
    } finally {
      setIsPublishing(false);
    }
  };

  if (!pageData) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-gray-600">加载中...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col pt-16">
      <Toolbar
        pageTitle={currentPageData.title}
        pageId={pageId}
        pageSlug={currentPageData.slug}
        pageStatus={currentPageData.status}
        onSave={handleSave}
        isSaving={isSaving}
        onPublish={handlePublish}
        onUnpublish={handleUnpublish}
        isPublishing={isPublishing}
      />
      <div className="flex flex-1 overflow-hidden">
        <div className="w-64 overflow-y-auto">
          <ComponentPanel />
        </div>
        <div className="flex-1 overflow-y-auto">
          <Canvas />
        </div>
        <div className="w-80 overflow-y-auto">
          <PropertyPanel />
        </div>
      </div>
    </div>
  );
}

export default function BuilderEditorPage({
  params,
}: {
  params: Promise<{ pageId: string }>;
}) {
  const [pageId, setPageId] = useState<string | null>(null);
  const [pageData, setPageData] = useState<PageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    params.then((p) => setPageId(p.pageId));
  }, [params]);

  useEffect(() => {
    if (!pageId) return;

    const fetchPage = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/builder/pages/${pageId}`);
        if (!response.ok) throw new Error("获取页面失败");
        const data = await response.json();

        // 解析 components JSON 字符串
        const parsedData = {
          ...data,
          components: typeof data.components === "string"
            ? JSON.parse(data.components)
            : data.components,
        };

        setPageData(parsedData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "获取页面失败");
      } finally {
        setLoading(false);
      }
    };

    fetchPage();
  }, [pageId]);

  if (!pageId) {
    return <div>加载中...</div>;
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.href = "/builder"}
            className="text-blue-600 hover:underline"
          >
            返回列表
          </button>
        </div>
      </div>
    );
  }

  if (loading || !pageData) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-gray-600">加载中...</p>
      </div>
    );
  }

  return (
    <BuilderProvider initialComponents={pageData.components}>
      <BuilderEditorContent pageId={pageId} pageData={pageData} />
    </BuilderProvider>
  );
}
