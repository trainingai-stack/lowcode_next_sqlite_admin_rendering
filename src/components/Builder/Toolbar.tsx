"use client";

import { useState } from "react";
import { useBuilderContext } from "./BuilderProvider";
import Button from "@/components/shadcnui/button";
import { PublishDialog } from "./PublishDialog";
import { Eye, Upload, Link } from "lucide-react";

interface ToolbarProps {
  pageId: string;
  pageTitle: string;
  pageSlug: string;
  pageStatus?: "DRAFT" | "PUBLISHED" | "UNPUBLISHED";
  onSave: () => void;
  isSaving: boolean;
  saveStatus?: "idle" | "saving" | "saved" | "error";
}

export function Toolbar({
  pageId,
  pageTitle,
  pageSlug,
  pageStatus = "DRAFT",
  onSave,
  isSaving,
  saveStatus = "idle",
}: ToolbarProps) {
  const { canUndo, canRedo, undo, redo, components } = useBuilderContext();
  const [showPublishDialog, setShowPublishDialog] = useState(false);

  const getSaveButtonText = () => {
    if (isSaving || saveStatus === "saving") return "保存中...";
    if (saveStatus === "saved") return "✓ 已保存";
    if (saveStatus === "error") return "⚠ 重试";
    return "💾 保存";
  };

  const getSaveButtonClass = () => {
    if (saveStatus === "saved") return "bg-green-600 hover:bg-green-700 text-white font-semibold";
    if (saveStatus === "error") return "bg-red-600 hover:bg-red-700 text-white font-semibold";
    return "bg-blue-600 hover:bg-blue-700 text-white font-semibold";
  };

  const getStatusBadge = () => {
    switch (pageStatus) {
      case "PUBLISHED":
        return (
          <span className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full font-medium">
            ✓ 已发布
          </span>
        );
      case "UNPUBLISHED":
        return (
          <span className="px-3 py-1 bg-gray-100 text-gray-800 text-sm rounded-full font-medium">
            已下线
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-sm rounded-full font-medium">
            草稿
          </span>
        );
    }
  };

  const handlePreview = () => {
    window.open(`/preview/${pageId}`, "_blank");
  };

  const handlePublish = async (note: string) => {
    // 实际发布逻辑在 PublishDialog 中处理
    console.log("发布备注:", note);
  };

  const handleUnpublish = async () => {
    // 实际下线逻辑在 PublishDialog 中处理
    console.log("下线页面");
  };

  return (
    <>
      <div className="border-b border-gray-200 bg-white px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{pageTitle}</h1>
              <p className="text-sm text-gray-600">
                {components.length} 个组件
              </p>
            </div>
            {getStatusBadge()}
          </div>

          <div className="flex gap-3 items-center">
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
              className="flex items-center gap-2"
            >
              <Eye className="w-4 h-4" />
              预览
            </Button>
            {pageStatus === "PUBLISHED" && (
              <a
                href={`/p/${pageSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                <Link className="w-4 h-4" />
                已发布链接
              </a>
            )}
            <Button
              onClick={onSave}
              disabled={isSaving || saveStatus === "saving"}
              className={getSaveButtonClass()}
            >
              {getSaveButtonText()}
            </Button>
            <button
              onClick={() => setShowPublishDialog(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all font-medium shadow-md hover:shadow-lg"
            >
              <Upload className="w-4 h-4" />
              {pageStatus === "PUBLISHED" ? "更新发布" : "发布"}
            </button>
          </div>
        </div>
      </div>

      <PublishDialog
        isOpen={showPublishDialog}
        onClose={() => setShowPublishDialog(false)}
        pageId={pageId}
        pageTitle={pageTitle}
        pageSlug={pageSlug}
        currentStatus={pageStatus}
        onPublish={handlePublish}
        onUnpublish={handleUnpublish}
      />
    </>
  );
}
