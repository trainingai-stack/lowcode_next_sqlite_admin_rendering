import type { ComponentConfig } from "@/types/builder";

interface PublishedButtonProps {
  component: ComponentConfig;
}

export function PublishedButton({ component }: PublishedButtonProps) {
  const { props, style } = component;
  const text = typeof props.text === "string" ? props.text : "";
  const link = typeof props.link === "string" ? props.link : undefined;
  const variant = typeof props.variant === "string" ? props.variant : "default";
  const size = typeof props.size === "string" ? props.size : "md";

  const baseClasses = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2";

  const variantClasses: Record<string, string> = {
    default: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500",
    outline: "border-2 border-blue-600 text-blue-600 hover:bg-blue-50 focus:ring-blue-500",
    ghost: "text-blue-600 hover:bg-blue-50 focus:ring-blue-500",
    secondary: "bg-gray-200 text-gray-900 hover:bg-gray-300 focus:ring-gray-500",
  };

  const sizeClasses: Record<string, string> = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg",
  };

  const textAlignClass = style?.textAlign === "center" ? "text-center" :
                         style?.textAlign === "right" ? "text-right" : "";

  return (
    <div className={`${style?.padding || "py-4"} ${textAlignClass}`}>
      <a
        href={link || "#"}
        className={`${baseClasses} ${variantClasses[variant] || variantClasses.default} ${sizeClasses[size] || sizeClasses.md}`}
      >
        {text}
      </a>
    </div>
  );
}
