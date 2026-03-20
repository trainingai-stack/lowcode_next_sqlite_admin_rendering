"use client";

import { useState } from "react";
import { useBuilderContext } from "./BuilderProvider";
import Button from "@/components/shadcnui/button";
import { PublishSuccessModal } from "@/components/PublishSuccessModal";
import type { PublishStatus, ValidationError } from "@/types/builder";

interface ToolbarProps {
  pageTitle: string;
  pageId: string;
  pageSlug: string;
  pageStatus: PublishStatus;
  viewCount: number;
  onSave: () => void;
  isSaving: boolean;
}

export function Toolbar({ 
  pageTitle, 
  pageId, 
  pageSlug, 
  pageStatus, 
  viewCount,
  onSave, 
  isSaving 
}: ToolbarProps) {
  const { canUndo, canRedo, undo, redo, components } = useBuilderContext();
  const [isValidating, setIsValidating] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [showErrors, setShowErrors] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<PublishStatus>(pageStatus);

  const handlePreview = () => {
    window.open(`/preview/${pageId}`, "_blank");
  };

  const handleValidate = async () => {
    setIsValidating(true);
    setValidationErrors([]);
    setShowErrors(false);

    try {
      const response = await fetch(`/api/builder/pages/${pageId}/validate`, {
        method: "POST",
      });
      const result = await response.json();

      if (result.valid) {
        return true;
      } else {
        setValidationErrors(result.errors);
        setShowErrors(true);
        return false;
      }
    } catch (error) {
      console.error("验证失败:", error);
      return false;
    } finally {
      setIsValidating(false);
    }
  };

  const handlePublish = async () => {
    const isValid = await handleValidate();
    if (!isValid) return;

    setIsPublishing(true);

    try {
      const response = await fetch(`/api/builder/pages/${pageId}/publish`, {
        method: "POST",
      });
      const result = await response.json();

      if (response.ok) {
        setCurrentStatus("PUBLISHED");
        setShowPublishModal(true);
      } else {
        alert(result.error || "发布失败");
      }
    } catch (error) {
      console.error("发布失败:", error);
      alert("发布失败");
    } finally {
      setIsPublishing(false);
    }
  };

  const handleOffline = async () => {
    if (!confirm("确定要下线这个页面吗？")) return;

    setIsOffline(true);
    try {
      const response = await fetch(`/api/builder/pages/${pageId}/offline`, {
        method: "POST",
      });
      const result = await response.json();

      if (response.ok) {
        setCurrentStatus("OFFLINE");
      } else {
        alert(result.error || "下线失败");
      }
    } catch (error) {
      console.error("下线失败:", error);
      alert("下线失败");
    } finally {
      setIsOffline(false);
    }
  };

  const getStatusBadge = () => {
    switch (currentStatus) {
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

  const getPublishedUrl = () => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/p/${pageSlug}`;
    }
    return `/p/${pageSlug}`;
  };

  return (
    <div className="mt-[50] border-b border-gray-200 bg-white px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-gray-900">{pageTitle}</h1>
              {getStatusBadge()}
            </div>
            <p className="text-sm text-gray-600">
              {components.length} 个组件
              {currentStatus === "PUBLISHED" && (
                <span className="ml-3 text-gray-500">
                  浏览次数: {viewCount}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {currentStatus === "PUBLISHED" && (
            <a
              href={getPublishedUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-600 hover:text-blue-800 underline"
            >
              查看已发布页面
            </a>
          )}
          
          <Button
            variant="outline"
            onClick={undo}
            disabled={!canUndo}
            title="撤销 (Ctrl+Z)"
          >
            ↶ 撤销
          </Button>
          <Button
            variant="outline"
            onClick={redo}
            disabled={!canRedo}
            title="重做 (Ctrl+Y)"
          >
            ↷ 重做
          </Button>
          <Button
            variant="outline"
            onClick={handlePreview}
          >
            👁 预览
          </Button>
          <Button
            onClick={onSave}
            disabled={isSaving}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold"
          >
            {isSaving ? "保存中..." : "💾 保存"}
          </Button>
          
          {currentStatus === "PUBLISHED" ? (
            <Button
              variant="outline"
              onClick={handleOffline}
              disabled={isOffline}
              className="border-orange-500 text-orange-600 hover:bg-orange-50"
            >
              {isOffline ? "下线中..." : "下线"}
            </Button>
          ) : (
            <Button
              onClick={handlePublish}
              disabled={isPublishing}
              className="bg-green-600 hover:bg-green-700 text-white font-semibold"
            >
              {isPublishing ? "发布中..." : "🚀 发布"}
            </Button>
          )}
        </div>
      </div>

      {showErrors && validationErrors.length > 0 && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex justify-between items-start">
            <p className="text-red-700 font-medium">❌ 发布前检查发现以下问题：</p>
            <button
              onClick={() => setShowErrors(false)}
              className="text-red-500 hover:text-red-700"
            >
              ✕
            </button>
          </div>
          <ul className="mt-2 text-sm text-red-600 list-disc list-inside">
            {validationErrors.map((error, index) => (
              <li key={index}>{error.message}</li>
            ))}
          </ul>
        </div>
      )}

      <PublishSuccessModal
        isOpen={showPublishModal}
        onClose={() => setShowPublishModal(false)}
        pageUrl={getPublishedUrl()}
        pageTitle={pageTitle}
      />
    </div>
  );
}
