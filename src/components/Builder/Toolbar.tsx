"use client";

import { useState } from "react";
import Button from "@/components/shadcnui/button";
import { useBuilderContext } from "./BuilderProvider";

interface ToolbarProps {
  pageTitle: string;
  pageId: string;
  pageSlug: string;
  pageStatus: string;
  onSave: () => void;
  isSaving: boolean;
  onPublish?: () => void;
  onUnpublish?: () => void;
  isPublishing?: boolean;
}

export function Toolbar({
  pageTitle,
  pageId,
  pageSlug,
  pageStatus,
  onSave,
  isSaving,
  onPublish,
  onUnpublish,
  isPublishing = false,
}: ToolbarProps) {
  const { undo, redo, canUndo, canRedo } = useBuilderContext();
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [validationResult, setValidationResult] = useState<{
    valid: boolean;
    errors: Array<{ type: string; message: string; field?: string }>;
    warnings?: Array<{ message: string }>;
  } | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);

  const handlePreview = () => {
    window.open(`/preview/${pageId}`, "_blank", "width=1280,height=800");
  };

  const handleValidate = async () => {
    try {
      const response = await fetch(`/api/builder/pages/${pageId}/publish`);
      const data = await response.json();
      setValidationResult(data.validationResult);
      setShowValidationModal(true);
    } catch (error) {
      alert("验证失败: " + (error instanceof Error ? error.message : "未知错误"));
    }
  };

  const handlePublish = async () => {
    if (!onPublish) return;

    try {
      // 先验证
      const validateResponse = await fetch(`/api/builder/pages/${pageId}/publish`);
      const validateData = await validateResponse.json();

      if (!validateData.valid) {
        setValidationResult(validateData.validationResult);
        setShowValidationModal(true);
        return;
      }

      // 确认发布
      if (!confirm("确定要发布此页面吗？")) return;

      onPublish();
    } catch (error) {
      alert("发布失败: " + (error instanceof Error ? error.message : "未知错误"));
    }
  };

  const handleUnpublish = async () => {
    if (!onUnpublish) return;

    if (!confirm("确定要下线此页面吗？下线后页面将无法访问。")) return;

    onUnpublish();
  };

  const handleShare = () => {
    setShowShareModal(true);
  };

  const getStatusBadge = () => {
    switch (pageStatus) {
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

  const publicUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/p/${pageSlug}`;

  return (
    <>
      <div className="border-b border-gray-200 bg-white px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-semibold text-gray-900">{pageTitle}</h1>
            {getStatusBadge()}
          </div>

          <div className="flex items-center gap-2">
            {/* 撤销/重做 */}
            <div className="flex items-center gap-1 mr-4 border-r border-gray-200 pr-4">
              <Button
                variant="outline"
                size="sm"
                onClick={undo}
                disabled={!canUndo}
              >
                ↩️ 撤销
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={redo}
                disabled={!canRedo}
              >
                ↪️ 重做
              </Button>
            </div>

            {/* 预览按钮 */}
            <Button
              variant="outline"
              size="sm"
              onClick={handlePreview}
            >
              👁️ 预览
            </Button>

            {/* 验证按钮 */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleValidate}
            >
              ✓ 验证
            </Button>

            {/* 保存按钮 */}
            <Button
              variant="outline"
              size="sm"
              onClick={onSave}
              disabled={isSaving}
            >
              {isSaving ? "保存中..." : "💾 保存"}
            </Button>

            {/* 发布/下线按钮 */}
            {pageStatus === "PUBLISHED" ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleShare}
                >
                  🔗 分享
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleUnpublish}
                  disabled={isPublishing}
                >
                  {isPublishing ? "处理中..." : "⏸️ 下线"}
                </Button>
              </>
            ) : (
              <Button
                variant="default"
                size="sm"
                onClick={handlePublish}
                disabled={isPublishing}
                className="bg-green-600 hover:bg-green-700"
              >
                {isPublishing ? "发布中..." : "🚀 发布"}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* 验证结果弹窗 */}
      {showValidationModal && validationResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full mx-4 max-h-[80vh] overflow-y-auto">
            <h2 className="text-lg font-semibold mb-4">
              {validationResult.valid ? "✅ 验证通过" : "❌ 验证失败"}
            </h2>

            {validationResult.errors.length > 0 && (
              <div className="mb-4">
                <h3 className="text-sm font-medium text-red-600 mb-2">错误:</h3>
                <ul className="space-y-1">
                  {validationResult.errors.map((error, idx) => (
                    <li key={idx} className="text-sm text-red-600">
                      • {error.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {validationResult.warnings && validationResult.warnings.length > 0 && (
              <div className="mb-4">
                <h3 className="text-sm font-medium text-yellow-600 mb-2">警告:</h3>
                <ul className="space-y-1">
                  {validationResult.warnings.map((warning, idx) => (
                    <li key={idx} className="text-sm text-yellow-600">
                      • {warning.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex justify-end gap-2 mt-6">
              <Button
                variant="outline"
                onClick={() => setShowValidationModal(false)}
              >
                关闭
              </Button>
              {validationResult.valid && pageStatus !== "PUBLISHED" && (
                <Button
                  onClick={() => {
                    setShowValidationModal(false);
                    handlePublish();
                  }}
                >
                  继续发布
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 分享弹窗 */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-lg font-semibold mb-4">🔗 分享页面</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  页面链接
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={publicUrl}
                    readOnly
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-50"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(publicUrl);
                      alert("链接已复制到剪贴板");
                    }}
                  >
                    复制
                  </Button>
                </div>
              </div>

              <div className="text-center">
                <p className="text-sm text-gray-500 mb-2">扫描二维码访问</p>
                <div className="inline-block p-4 bg-white border border-gray-200 rounded-lg">
                  <QRCodeSVG value={publicUrl} size={150} />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <Button
                variant="outline"
                onClick={() => setShowShareModal(false)}
              >
                关闭
              </Button>
              <Button
                onClick={() => window.open(publicUrl, "_blank")}
              >
                访问页面
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// 简单的二维码SVG组件
function QRCodeSVG({ value, size }: { value: string; size: number }) {
  // 这里使用一个简化的二维码表示
  // 实际项目中可以使用 qrcode.react 库
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className="bg-white">
      {/* 简化的二维码图案 */}
      <rect x="0" y="0" width="100" height="100" fill="white" />
      <rect x="10" y="10" width="25" height="25" fill="black" />
      <rect x="15" y="15" width="15" height="15" fill="white" />
      <rect x="20" y="20" width="5" height="5" fill="black" />
      <rect x="65" y="10" width="25" height="25" fill="black" />
      <rect x="70" y="15" width="15" height="15" fill="white" />
      <rect x="75" y="20" width="5" height="5" fill="black" />
      <rect x="10" y="65" width="25" height="25" fill="black" />
      <rect x="15" y="70" width="15" height="15" fill="white" />
      <rect x="20" y="75" width="5" height="5" fill="black" />
      {/* 数据区域 */}
      <rect x="40" y="10" width="5" height="5" fill="black" />
      <rect x="50" y="10" width="5" height="5" fill="black" />
      <rect x="40" y="20" width="5" height="5" fill="black" />
      <rect x="45" y="25" width="5" height="5" fill="black" />
      <rect x="55" y="15" width="5" height="5" fill="black" />
      <rect x="10" y="40" width="5" height="5" fill="black" />
      <rect x="20" y="45" width="5" height="5" fill="black" />
      <rect x="25" y="40" width="5" height="5" fill="black" />
      <rect x="40" y="40" width="20" height="20" fill="black" />
      <rect x="45" y="45" width="10" height="10" fill="white" />
      <rect x="48" y="48" width="4" height="4" fill="black" />
      <rect x="65" y="40" width="5" height="5" fill="black" />
      <rect x="75" y="45" width="5" height="5" fill="black" />
      <rect x="85" y="40" width="5" height="5" fill="black" />
      <rect x="40" y="65" width="5" height="5" fill="black" />
      <rect x="50" y="70" width="5" height="5" fill="black" />
      <rect x="45" y="80" width="5" height="5" fill="black" />
      <rect x="55" y="75" width="5" height="5" fill="black" />
      <rect x="65" y="65" width="5" height="5" fill="black" />
      <rect x="70" y="75" width="5" height="5" fill="black" />
      <rect x="80" y="70" width="5" height="5" fill="black" />
      <rect x="85" y="85" width="5" height="5" fill="black" />
      <rect x="75" y="80" width="5" height="5" fill="black" />
    </svg>
  );
}
