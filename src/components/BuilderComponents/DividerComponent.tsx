"use client";

import type { ComponentConfig } from "@/types/builder";

interface DividerComponentProps {
  component: ComponentConfig;
  isSelected: boolean;
  onSelect: (e: React.MouseEvent) => void;
}

export function DividerComponent({ component }: DividerComponentProps) {
  const { props, style } = component;
  const dividerStyle = props.style as "solid" | "dashed" | "dotted";
  const color = props.color as string | undefined;

  const styleClasses: Record<string, string> = {
    solid: "border-solid",
    dashed: "border-dashed",
    dotted: "border-dotted",
  };

  return (
    <div className={`${style?.margin || "my-8"}`}>
      <hr className={`border-t-2 ${styleClasses[dividerStyle]} ${color || "border-gray-300"}`} />
    </div>
  );
}
