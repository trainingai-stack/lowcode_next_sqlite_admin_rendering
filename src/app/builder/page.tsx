"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Button from "@/components/shadcnui/button";
import type { PublishStatus } from "@/types/builder";

interface Page {
  id: string;
  title: string;
  slug: string;
  description?: string;
  status: PublishStatus;
  viewCount: number;
  publishCount: number;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export default function BuilderListPage() {
  const router = useRouter();
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/builder/pages");
      if (!response.ok) throw new Error("获取页面列表失败");
      const data = await response.json();
      setPages(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "获取页面列表失败");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, status: PublishStatus) => {
    if (status === "PUBLISHED") {
      alert("已发布的页面不能直接删除，请先下线后再删除");
      return;
    }
    if (!confirm("确定要删除这个页面吗？")) return;

    try {
      const response = await fetch(`/api/builder/pages/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("删除失败");
      setPages(pages.filter((p) => p.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "删除失败");
    }
  };

  const handleCreateNew = async () => {
    const title = prompt("请输入页面标题:");
    if (!title) return;

    const slug = prompt("请输入页面 slug (URL 路径):");
    if (!slug) return;

    try {
      const response = await fetch("/api/builder/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          components: [],
        }),
      });

      if (!response.ok) throw new Error("创建失败");
      const newPage = await response.json();
      router.push(`/builder/${newPage.id}`);
    } catch (err) {
      alert(err instanceof Error ? err.message : "创建失败");
    }
  };

  const getStatusBadge = (status: PublishStatus) => {
    switch (status) {
      case "PUBLISHED":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            已发布
          </span>
        );
      case "OFFLINE":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            已下线
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            草稿
          </span>
        );
    }
  };

  const getPublishedUrl = (slug: string) => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/p/${slug}`;
    }
    return `/p/${slug}`;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("链接已复制到剪贴板");
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 pt-24">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">页面搭建</h1>
            <p className="mt-2 text-gray-600">创建和管理你的个人页面</p>
          </div>
          <Button onClick={handleCreateNew} size="lg">
            + 新建页面
          </Button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">加载中...</p>
          </div>
        ) : pages.length === 0 ? (
          <div className="rounded-lg border-2 border-dashed border-gray-300 py-12 text-center">
            <p className="text-gray-600 mb-4">还没有创建任何页面</p>
            <Button onClick={handleCreateNew}>创建第一个页面</Button>
          </div>
        ) : (
          <div className="grid gap-4">
            {pages.map((page) => (
              <div
                key={page.id}
                className="rounded-lg border border-gray-200 bg-white p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {page.title}
                      </h3>
                      {getStatusBadge(page.status)}
                    </div>
                    <p className="mt-1 text-sm text-gray-600">
                      slug: <code className="bg-gray-100 px-2 py-1 rounded">{page.slug}</code>
                    </p>
                    {page.description && (
                      <p className="mt-2 text-gray-600">{page.description}</p>
                    )}
                    <div className="mt-2 text-xs text-gray-500 flex flex-wrap gap-x-4 gap-y-1">
                      <span>创建于: {new Date(page.createdAt).toLocaleDateString("zh-CN")}</span>
                      {page.status === "PUBLISHED" && (
                        <>
                          <span>浏览次数: {page.viewCount}</span>
                          <span>发布次数: {page.publishCount}</span>
                        </>
                      )}
                      {page.publishedAt && (
                        <span>发布于: {new Date(page.publishedAt).toLocaleDateString("zh-CN")}</span>
                      )}
                    </div>
                    
                    {page.status === "PUBLISHED" && (
                      <div className="mt-3 flex items-center gap-2">
                        <span className="text-sm text-gray-600">访问链接:</span>
                        <a
                          href={getPublishedUrl(page.slug)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:text-blue-800 underline"
                        >
                          {getPublishedUrl(page.slug)}
                        </a>
                        <button
                          onClick={() => copyToClipboard(getPublishedUrl(page.slug))}
                          className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded"
                        >
                          复制
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/builder/${page.id}`}>
                      <Button variant="outline">编辑</Button>
                    </Link>
                    <Button
                      variant="destructive"
                      onClick={() => handleDelete(page.id, page.status)}
                    >
                      删除
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
