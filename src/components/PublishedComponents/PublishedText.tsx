import type { ComponentConfig, TextProps } from "@/types/builder";

interface PublishedTextProps {
  component: ComponentConfig;
}

export function PublishedText({ component }: PublishedTextProps) {
  const { props, style } = component;
  const content = typeof props.content === "string" ? props.content : "";
  const fontSize = (props.fontSize as TextProps["fontSize"]) || "base";
  const fontWeight = (props.fontWeight as TextProps["fontWeight"]) || "normal";
  const color = typeof props.color === "string" ? props.color : undefined;

  const fontSizeClasses: Record<TextProps["fontSize"], string> = {
    sm: "text-sm",
    base: "text-base",
    lg: "text-lg",
    xl: "text-xl",
    "2xl": "text-2xl",
  };

  const fontWeightClasses: Record<TextProps["fontWeight"], string> = {
    normal: "font-normal",
    semibold: "font-semibold",
    bold: "font-bold",
  };

  const textAlignClass = style?.textAlign ? `text-${style.textAlign}` : "";

  return (
    <div className={`${style?.padding || "py-4"} ${textAlignClass}`}>
      <p
        className={`${fontSizeClasses[fontSize]} ${fontWeightClasses[fontWeight]} ${color || "text-gray-700"}`}
        style={{ lineHeight: "1.6" }}
      >
        {content}
      </p>
    </div>
  );
}
