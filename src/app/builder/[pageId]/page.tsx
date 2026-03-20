"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { BuilderProvider } from "@/components/Builder/BuilderProvider";
import { Toolbar } from "@/components/Builder/Toolbar";
import { ComponentPanel } from "@/components/Builder/ComponentPanel";
import { Canvas } from "@/components/Builder/Canvas";
import { PropertyPanel } from "@/components/Builder/PropertyPanel";
import { useBuilderContext } from "@/components/Builder/BuilderProvider";
import type { ComponentConfig, PublishStatus } from "@/types/builder";

interface PageData {
  id: string;
  title: string;
  slug: string;
  description?: string;
  components: ComponentConfig[];
  status: PublishStatus;
  viewCount: number;
}

function BuilderEditorContent({ pageId, pageData }: { pageId: string; pageData: PageData }) {
  const { components } = useBuilderContext();
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedComponents, setLastSavedComponents] = useState<string>("");
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const saveToDatabase = useCallback(async (componentsToSave: ComponentConfig[]) => {
    const componentsJson = JSON.stringify(componentsToSave);
    if (componentsJson === lastSavedComponents) return;

    setIsSaving(true);
    try {
      const saveData = {
        title: pageData.title,
        description: pageData.description,
        components: componentsJson,
      };

      const response = await fetch(`/api/builder/pages/${pageId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(saveData),
      });

      const responseData = await response.json();
      if (!response.ok) {
        const errorMsg = responseData.error || "保存失败";
        throw new Error(errorMsg);
      }

      setLastSavedComponents(componentsJson);
    } catch (error) {
      console.error("自动保存失败:", error);
    } finally {
      setIsSaving(false);
    }
  }, [pageId, pageData.title, pageData.description, lastSavedComponents]);

  useEffect(() => {
    if (components.length === 0 && lastSavedComponents === "") return;

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      saveToDatabase(components);
    }, 1000);

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [components, saveToDatabase]);

  const handleManualSave = async () => {
    await saveToDatabase(components);
  };

  return (
    <div className="flex h-screen flex-col">
      <Toolbar
        pageTitle={pageData.title}
        pageId={pageId}
        pageSlug={pageData.slug}
        pageStatus={pageData.status}
        viewCount={pageData.viewCount}
        onSave={handleManualSave}
        isSaving={isSaving}
      />
      <div className="flex flex-1 overflow-hidden">
        <div className="w-64 border-r border-gray-200 overflow-y-auto">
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
            className="text-blue-600 hover:underline">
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
