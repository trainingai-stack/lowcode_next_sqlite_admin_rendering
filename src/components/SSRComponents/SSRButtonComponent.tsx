import type { ComponentConfig } from "@/types/builder";

interface SSRButtonComponentProps {
  component: ComponentConfig;
}

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "small" | "medium" | "large";
type ButtonAlign = "left" | "center" | "right";

export function SSRButtonComponent({ component }: SSRButtonComponentProps) {
  const { props } = component;
  const {
    text = "点击我",
    link = "",
    variant = "primary",
    size = "medium",
    fullWidth = false,
    align = "center",
  } = props;

  const baseClass = "inline-flex items-center justify-center font-medium rounded-lg transition-colors";

  const variantClasses: Record<string, string> = {
    primary: "bg-blue-600 text-white hover:bg-blue-700",
    secondary: "bg-gray-200 text-gray-800 hover:bg-gray-300",
    outline: "border-2 border-blue-600 text-blue-600 hover:bg-blue-50",
    ghost: "text-blue-600 hover:bg-blue-50",
    danger: "bg-red-600 text-white hover:bg-red-700",
  };

  const sizeClasses: Record<string, string> = {
    small: "px-4 py-2 text-sm",
    medium: "px-6 py-3 text-base",
    large: "px-8 py-4 text-lg",
  };

  const alignClasses: Record<string, string> = {
    left: "justify-start",
    center: "justify-center",
    right: "justify-end",
  };

  const variantClass = variantClasses[variant as string] || variantClasses.primary;
  const sizeClass = sizeClasses[size as string] || sizeClasses.medium;
  const alignClass = alignClasses[align as string] || alignClasses.center;
  const widthClass = fullWidth ? "w-full" : "";

  const ButtonContent = () => (
    <button className={`${baseClass} ${variantClass} ${sizeClass} ${widthClass}`}>
      {text}
    </button>
  );

  return (
    <div className={`py-4 flex ${alignClass}`}>
      {link ? (
        <a href={link} target="_blank" rel="noopener noreferrer">
          <ButtonContent />
        </a>
      ) : (
        <ButtonContent />
      )}
    </div>
  );
}
