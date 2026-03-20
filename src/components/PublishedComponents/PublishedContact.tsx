import type { ComponentConfig } from "@/types/builder";

interface PublishedContactProps {
  component: ComponentConfig;
}

export function PublishedContact({ component }: PublishedContactProps) {
  const { props, style } = component;
  const email = typeof props.email === "string" ? props.email : undefined;
  const phone = typeof props.phone === "string" ? props.phone : undefined;
  const address = typeof props.address === "string" ? props.address : undefined;
  const showForm = props.showForm === true;

  const textAlignClass = style?.textAlign === "center" ? "text-center" :
                         style?.textAlign === "right" ? "text-right" : "";

  return (
    <div className={`${style?.padding || "py-8"} ${textAlignClass}`}>
      <h3 className="text-lg font-semibold mb-4 text-gray-900">联系方式</h3>
      <div className="space-y-3 text-gray-700">
        {email && (
          <p className="flex items-center justify-center gap-2">
            <span>📧</span>
            <a href={`mailto:${email}`} className="text-blue-600 hover:underline">{email}</a>
          </p>
        )}
        {phone && (
          <p className="flex items-center justify-center gap-2">
            <span>📱</span>
            <a href={`tel:${phone}`} className="text-blue-600 hover:underline">{phone}</a>
          </p>
        )}
        {address && (
          <p className="flex items-center justify-center gap-2">
            <span>📍</span>
            <span>{address}</span>
          </p>
        )}
      </div>

      {showForm && (
        <form className="mt-6 max-w-md mx-auto space-y-4">
          <input
            type="text"
            placeholder="您的姓名"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <input
            type="email"
            placeholder="您的邮箱"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <textarea
            placeholder="您的留言"
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            发送消息
          </button>
        </form>
      )}
    </div>
  );
}
