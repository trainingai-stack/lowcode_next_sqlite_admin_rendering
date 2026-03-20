import type { ComponentConfig } from "@/types/builder";

interface SSRTextComponentProps {
  component: ComponentConfig;
}

type FontSize = "xs" | "sm" | "base" | "lg" | "xl" | "2xl" | "3xl" | "4xl";
type FontWeight = "thin" | "light" | "normal" | "medium" | "semibold" | "bold" | "extrabold";
type TextAlign = "left" | "center" | "right" | "justify";
type TextColor = "gray-800" | "gray-600" | "blue-600" | "green-600" | "red-600" | "white";

export function SSRTextComponent({ component }: SSRTextComponentProps) {
  const { props } = component;
  const {
    content = "",
    fontSize = "base",
    fontWeight = "normal",
    textAlign = "left",
    color = "gray-800",
  } = props;

  const fontSizeClasses: Record<string, string> = {
    xs: "text-xs",
    sm: "text-sm",
    base: "text-base",
    lg: "text-lg",
    xl: "text-xl",
    "2xl": "text-2xl",
    "3xl": "text-3xl",
    "4xl": "text-4xl",
  };

  const fontWeightClasses: Record<string, string> = {
    thin: "font-thin",
    light: "font-light",
    normal: "font-normal",
    medium: "font-medium",
    semibold: "font-semibold",
    bold: "font-bold",
    extrabold: "font-extrabold",
  };

  const textAlignClasses: Record<string, string> = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
    justify: "text-justify",
  };

  const colorClasses: Record<string, string> = {
    "gray-800": "text-gray-800",
    "gray-600": "text-gray-600",
    "blue-600": "text-blue-600",
    "green-600": "text-green-600",
    "red-600": "text-red-600",
    white: "text-white",
  };

  const fontSizeClass = fontSizeClasses[fontSize as string] || fontSizeClasses.base;
  const fontWeightClass = fontWeightClasses[fontWeight as string] || fontWeightClasses.normal;
  const textAlignClass = textAlignClasses[textAlign as string] || textAlignClasses.left;
  const colorClass = colorClasses[color as string] || colorClasses["gray-800"];

  return (
    <div className="py-4">
      <p
        className={`${fontSizeClass} ${fontWeightClass} ${textAlignClass} ${colorClass} leading-relaxed`}
      >
        {content}
      </p>
    </div>
  );
}
