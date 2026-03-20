"use client";

import { useState, useEffect } from "react";
import { X, Check, AlertTriangle, ExternalLink, Copy, QrCode, Clock, History } from "lucide-react";
import Button from "@/components/shadcnui/button";
import type { ValidationIssue } from "@/lib/builder/validation";

interface PublishDialogProps {
  isOpen: boolean;
  onClose: () => void;
  pageId: string;
  pageTitle: string;
  pageSlug: string;
  currentStatus: "DRAFT" | "PUBLISHED" | "UNPUBLISHED";
  onPublish: (note: string) => Promise<void>;
  onUnpublish: () => Promise<void>;
}

interface ValidationResult {
  isValid: boolean;
  issues: ValidationIssue[];
}

interface PublishHistory {
  id: string;
  version: number;
  status: string;
  publishedAt: string;
  note?: string;
}

export function PublishDialog({
  isOpen,
  onClose,
  pageId,
  pageTitle,
  pageSlug,
  currentStatus,
  onPublish,
  onUnpublish,
}: PublishDialogProps) {
  const [step, setStep] = useState<"validate" | "confirm" | "success" | "history">("validate");
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [publishNote, setPublishNote] = useState("");
  const [shareUrl, setShareUrl] = useState("");
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<PublishHistory[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStep("validate");
      setValidationResult(null);
      setShareUrl("");
      setQrCodeUrl("");
      setShowHistory(false);
      validatePage();
      loadHistory();
    }
  }, [isOpen, pageId]);

  const validatePage = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/builder/pages/${pageId}/validate`, {
        method: "POST",
      });
      const data = await response.json();
      setValidationResult(data);
    } catch (error) {
      console.error("验证失败:", error);
      setValidationResult({
        isValid: false,
        issues: [
          {
            type: "error",
            componentId: "system",
            componentType: "system",
            message: "验证服务暂时不可用",
          },
        ],
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadHistory = async () => {
    try {
      const response = await fetch(`/api/builder/pages/${pageId}/history`);
      const data = await response.json();
      setHistory(data.histories || []);
    } catch (error) {
      console.error("加载历史失败:", error);
    }
  };

  const handlePublish = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/builder/pages/${pageId}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: publishNote }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "发布失败");
      }

      const data = await response.json();
      setShareUrl(data.shareUrl);
      setQrCodeUrl(data.qrCodeData);
      setStep("success");
    } catch (error) {
      alert(error instanceof Error ? error.message : "发布失败");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnpublish = async () => {
    if (!confirm("确定要下线此页面吗？页面将无法访问。")) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/builder/pages/${pageId}/publish`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "下线失败");
      }

      alert("页面已下线");
      onClose();
    } catch (error) {
      alert(error instanceof Error ? error.message : "下线失败");
    } finally {
      setIsLoading(false);
    }
  };

  const copyShareUrl = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PUBLISHED":
        return <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">已发布</span>;
      case "UNPUBLISHED":
        return <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">已下线</span>;
      default:
        return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">草稿</span>;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-gray-800">
              {showHistory ? "发布历史" : "发布页面"}
            </h2>
            {!showHistory && getStatusBadge(currentStatus)}
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {showHistory ? (
            // 发布历史
            <div className="space-y-4">
              {history.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Clock className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>暂无发布历史</p>
                </div>
              ) : (
                history.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-gray-800">
                          版本 {item.version}
                        </span>
                        {getStatusBadge(item.status)}
                      </div>
                      <p className="text-sm text-gray-600 mb-1">{item.note}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(item.publishedAt).toLocaleString("zh-CN")}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : step === "validate" ? (
            // 验证结果
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  页面检查
                </h3>
                {isLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-3" />
                    <p className="text-gray-500">正在检查页面...</p>
                  </div>
                ) : validationResult ? (
                  <div className="space-y-4">
                    {/* 统计 */}
                    <div className="flex gap-4">
                      <div className="flex-1 p-4 bg-green-50 rounded-lg border border-green-200">
                        <div className="flex items-center gap-2">
                          <Check className="w-5 h-5 text-green-600" />
                          <span className="text-green-800 font-semibold">
                            通过
                          </span>
                        </div>
                      </div>
                      <div className="flex-1 p-4 bg-red-50 rounded-lg border border-red-200">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-5 h-5 text-red-600" />
                          <span className="text-red-800 font-semibold">
                            错误: {validationResult.issues.filter((i) => i.type === "error").length}
                          </span>
                        </div>
                      </div>
                      <div className="flex-1 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-5 h-5 text-yellow-600" />
                          <span className="text-yellow-800 font-semibold">
                            警告: {validationResult.issues.filter((i) => i.type === "warning").length}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* 问题列表 */}
                    {validationResult.issues.length > 0 && (
                      <div>
                        <h4 className="font-medium text-gray-700 mb-3">问题详情:</h4>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                          {validationResult.issues.map((issue, index) => (
                            <div
                              key={index}
                              className={`p-3 rounded-lg border ${issue.type === "error" ? "bg-red-50 border-red-200" : "bg-yellow-50 border-yellow-200"}`}
                            >
                              <div className="flex items-start gap-2">
                                {issue.type === "error" ? (
                                  <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                                ) : (
                                  <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                                )}
                                <div>
                                  <p className={`text-sm font-medium ${issue.type === "error" ? "text-red-800" : "text-yellow-800"}`}>
                                    {issue.componentType === "page" ? "页面设置" : `组件: ${issue.componentType}`}
                                  </p>
                                  <p className={`text-sm ${issue.type === "error" ? "text-red-600" : "text-yellow-700"}`}>
                                    {issue.message}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {validationResult.issues.length === 0 && (
                      <div className="text-center py-8">
                        <Check className="w-12 h-12 mx-auto mb-3 text-green-600" />
                        <p className="text-green-700 font-medium">页面检查通过！</p>
                        <p className="text-gray-500 text-sm mt-1">没有发现问题</p>
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            </div>
          ) : step === "confirm" ? (
            // 确认发布
            <div className="space-y-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  准备发布
                </h3>
                <p className="text-gray-600">
                  页面将发布到: <span className="font-mono text-blue-600">/p/{pageSlug}</span>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  发布备注（可选）
                </label>
                <textarea
                  value={publishNote}
                  onChange={(e) => setPublishNote(e.target.value)}
                  placeholder="描述此版本的变更内容..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  rows={3}
                />
              </div>

              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="font-medium text-blue-800 mb-2">发布后将:</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• 页面可以通过公开链接访问</li>
                  <li>• 版本号从 {currentStatus === "PUBLISHED" ? "?" : 1} 升级到 {currentStatus === "PUBLISHED" ? "?" : 2}</li>
                  <li>• 记录此次发布到历史记录</li>
                </ul>
              </div>
            </div>
          ) : step === "success" ? (
            // 发布成功
            <div className="text-center space-y-6">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <Check className="w-10 h-10 text-green-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  🎉 发布成功！
                </h3>
                <p className="text-gray-600">页面已成功发布</p>
              </div>

              {/* 分享链接 */}
              <div className="bg-gray-50 rounded-lg p-4">
                <label className="block text-sm font-medium text-gray-700 mb-2 text-left">
                  分享链接
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={shareUrl}
                    readOnly
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg bg-white text-sm"
                  />
                  <button
                    onClick={copyShareUrl}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    {copied ? (
                      <Check className="w-5 h-5 text-green-600" />
                    ) : (
                      <Copy className="w-5 h-5 text-gray-600" />
                    )}
                  </button>
                  <a
                    href={shareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    访问
                  </a>
                </div>
              </div>

              {/* 二维码 */}
              {qrCodeUrl && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    二维码
                  </label>
                  <div className="flex justify-center">
                    <img
                      src={qrCodeUrl}
                      alt="二维码"
                      className="w-40 h-40 border-4 border-white rounded-lg shadow"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    扫描二维码访问页面
                  </p>
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center p-6 border-t border-gray-200 bg-gray-50">
          <div>
            {!showHistory && currentStatus !== "DRAFT" && (
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                <History className="w-4 h-4" />
                {showHistory ? "返回发布" : "发布历史"}
              </button>
            )}
          </div>
          <div className="flex gap-3">
            {!showHistory && step === "success" ? (
              <Button
                onClick={onClose}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                完成
              </Button>
            ) : !showHistory && step === "validate" ? (
              <>
                {currentStatus === "PUBLISHED" && (
                  <button
                    onClick={handleUnpublish}
                    disabled={isLoading}
                    className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                  >
                    下线页面
                  </button>
                )}
                <Button
                  onClick={onClose}
                  variant="outline"
                  disabled={isLoading}
                >
                  取消
                </Button>
                <Button
                  onClick={() => setStep("confirm")}
                  disabled={isLoading || !validationResult?.isValid}
                  className="bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
                >
                  {currentStatus === "PUBLISHED" ? "重新发布" : "发布"}
                </Button>
              </>
            ) : !showHistory && step === "confirm" ? (
              <>
                <Button
                  onClick={() => setStep("validate")}
                  variant="outline"
                  disabled={isLoading}
                >
                  返回
                </Button>
                <Button
                  onClick={handlePublish}
                  disabled={isLoading}
                  className="bg-green-600 hover:bg-green-700 text-white disabled:opacity-50"
                >
                  {isLoading ? "发布中..." : "确认发布"}
                </Button>
              </>
            ) : (
              <Button
                onClick={() => setShowHistory(false)}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                返回
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
