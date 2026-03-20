"use client";

import { useEffect, useState } from "react";
import type { ComponentConfig } from "@/types/builder";
import { HeroComponent } from "@/components/BuilderComponents/HeroComponent";
import { AvatarComponent } from "@/components/BuilderComponents/AvatarComponent";
import { TextComponent } from "@/components/BuilderComponents/TextComponent";
import { ButtonComponent } from "@/components/BuilderComponents/ButtonComponent";
import { GalleryComponent } from "@/components/BuilderComponents/GalleryComponent";
import { ContactComponent } from "@/components/BuilderComponents/ContactComponent";
import { SocialComponent } from "@/components/BuilderComponents/SocialComponent";
import { DividerComponent } from "@/components/BuilderComponents/DividerComponent";
import { CardComponent } from "@/components/BuilderComponents/CardComponent";
import { SectionComponent } from "@/components/BuilderComponents/SectionComponent";

interface PreviewComponentProps {
  component: ComponentConfig;
}

function PreviewComponent({ component }: PreviewComponentProps) {
  switch (component.type) {
    case "hero":
      return <HeroComponent component={component} isSelected={false} onSelect={() => {}} />;
    case "avatar":
      return <AvatarComponent component={component} isSelected={false} onSelect={() => {}} />;
    case "text":
      return <TextComponent component={component} isSelected={false} onSelect={() => {}} />;
    case "button":
      return <ButtonComponent component={component} isSelected={false} onSelect={() => {}} />;
    case "gallery":
      return <GalleryComponent component={component} isSelected={false} onSelect={() => {}} />;
    case "contact":
      return <ContactComponent component={component} isSelected={false} onSelect={() => {}} />;
    case "social":
      return <SocialComponent component={component} isSelected={false} onSelect={() => {}} />;
    case "divider":
      return <DividerComponent component={component} isSelected={false} onSelect={() => {}} />;
    case "card":
      return <CardComponent component={component} isSelected={false} onSelect={() => {}} />;
    case "section":
      return <SectionComponent component={component} isSelected={false} onSelect={() => {}} />;
    default:
      return null;
  }
}

interface PageData {
  id: string;
  title: string;
  slug: string;
  description?: string;
  components: ComponentConfig[];
  status: string;
}

export default function PreviewPage({ params }: { params: Promise<{ pageId: string }> }) {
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

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => window.history.back()}
            className="text-blue-600 hover:underline"
          >
            返回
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
    <div className="min-h-screen bg-white">
      <div className="fixed top-4 left-4 z-50">
        <button
          onClick={() => {
            if (window.history.length > 1) {
              window.history.back();
            } else {
              window.location.href = `/builder/${pageId}`;
            }
          }}
          className="bg-gray-800 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-gray-700 transition-colors"
        >
          ← 返回编辑器
        </button>
      </div>
      <div className="fixed top-4 right-4 z-50">
        <div className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg">
          👁️ 预览模式
        </div>
      </div>
      <div className="max-w-6xl mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">{pageData.title}</h1>
        <div className="space-y-4">
          {pageData.components.map((component) => (
            <div key={component.id} className="preview-component">
              <PreviewComponent component={component} />
            </div>
          ))}
          {pageData.components.length === 0 && (
            <div className="text-center text-gray-500 py-20">
              <p className="text-xl">页面暂无内容</p>
              <p className="mt-2">请在编辑器中添加组件</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
