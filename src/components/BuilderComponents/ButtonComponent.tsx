"use client";

import type { ComponentConfig } from "@/types/builder";
import Button from "@/components/shadcnui/button";

interface ButtonComponentProps {
  component: ComponentConfig;
  isSelected: boolean;
  onSelect: (e: React.MouseEvent) => void;
}

export function ButtonComponent({ component }: ButtonComponentProps) {
  const { props, style } = component;
  const text = typeof props.text === "string" ? props.text : "";
  const variant = (props.variant as "default" | "outline" | "ghost" | "secondary" | "destructive" | "link") || "default";
  const size = (props.size as "default" | "sm" | "lg" | "xs" | "icon" | "icon-xs" | "icon-sm" | "icon-lg") || "default";

  return (
    <div className={`${style?.padding || "py-4"} ${style?.textAlign === "center" ? "text-center" : ""}`}>
      <Button variant={variant} size={size}>
        {text}
      </Button>
    </div>
  );
}
