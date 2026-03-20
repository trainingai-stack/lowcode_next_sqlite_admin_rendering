"use client";

import { useEffect, useRef } from "react";
import { QRCodeSVG } from "qrcode.react";

interface PublishSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  pageUrl: string;
  pageTitle: string;
}

export function PublishSuccessModal({
  isOpen,
  onClose,
  pageUrl,
  pageTitle,
}: PublishSuccessModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
    }
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(pageUrl);
    alert("链接已复制到剪贴板");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="fixed inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />
      <div
        ref={modalRef}
        className="relative bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          ✕
        </button>

        <div className="text-center">
          <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <span className="text-2xl">✓</span>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            发布成功！
          </h2>
          <p className="text-gray-600 mb-4">
            {pageTitle} 已成功发布
          </p>

          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <QRCodeSVG
              value={pageUrl}
              size={180}
              level="H"
              includeMargin={true}
              className="mx-auto"
            />
          </div>

          <div className="bg-gray-50 rounded-lg p-3 mb-4">
            <p className="text-sm text-gray-500 mb-1">访问链接</p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={pageUrl}
                readOnly
                className="flex-1 bg-white border border-gray-200 rounded px-2 py-1 text-sm"
              />
              <button
                onClick={copyToClipboard}
                className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
              >
                复制
              </button>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              关闭
            </button>
            <a
              href={pageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-center hover:bg-blue-700"
            >
              查看页面
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
