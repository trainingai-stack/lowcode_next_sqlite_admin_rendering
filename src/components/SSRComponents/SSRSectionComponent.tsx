import type { ComponentConfig } from "@/types/builder";

interface SSRSectionComponentProps {
  component: ComponentConfig;
}

type BackgroundColor = "white" | "gray" | "light" | "dark" | "blue" | "gradient";
type PaddingSize = "none" | "small" | "medium" | "large";
type ContainerWidth = "small" | "medium" | "large" | "full";
type ContentAlign = "left" | "center" | "right";

export function SSRSectionComponent({ component }: SSRSectionComponentProps) {
  const { props } = component;
  const {
    backgroundColor = "white",
    paddingTop = "large",
    paddingBottom = "large",
    containerWidth = "medium",
    contentAlign = "center",
  } = props;

  const bgClasses: Record<string, string> = {
    white: "bg-white",
    gray: "bg-gray-50",
    light: "bg-gray-100",
    dark: "bg-gray-800",
    blue: "bg-blue-50",
    gradient: "bg-gradient-to-r from-blue-50 to-purple-50",
  };

  const paddingTopClasses: Record<string, string> = {
    none: "pt-0",
    small: "pt-8",
    medium: "pt-12",
    large: "pt-16",
  };

  const paddingBottomClasses: Record<string, string> = {
    none: "pb-0",
    small: "pb-8",
    medium: "pb-12",
    large: "pb-16",
  };

  const containerWidthClasses: Record<string, string> = {
    small: "max-w-2xl",
    medium: "max-w-4xl",
    large: "max-w-6xl",
    full: "max-w-full",
  };

  const alignClasses: Record<string, string> = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
  };

  const bgClass = bgClasses[backgroundColor as string] || bgClasses.white;
  const paddingTopClass = paddingTopClasses[paddingTop as string] || paddingTopClasses.large;
  const paddingBottomClass = paddingBottomClasses[paddingBottom as string] || paddingBottomClasses.large;
  const containerWidthClass = containerWidthClasses[containerWidth as string] || containerWidthClasses.medium;
  const alignClass = alignClasses[contentAlign as string] || alignClasses.center;

  return (
    <section className={`${bgClass} ${paddingTopClass} ${paddingBottomClass}`}>
      <div className={`mx-auto px-4 ${containerWidthClass} ${alignClass}`}>
        {/* Section content will be rendered by parent components or as nested components */}
        <div className="text-gray-400 text-sm">
          {/* This is a section wrapper component */}
        </div>
      </div>
    </section>
  );
}
