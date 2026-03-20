import type { ComponentConfig, SectionProps } from "@/types/builder";

interface PublishedSectionProps {
  component: ComponentConfig;
  children?: React.ReactNode;
}

export function PublishedSection({ component, children }: PublishedSectionProps) {
  const { props, style } = component;
  const title = typeof props.title === "string" ? props.title : "";
  const backgroundColor = typeof props.backgroundColor === "string" ? props.backgroundColor : undefined;
  const padding = (props.padding as SectionProps["padding"]) || "md";

  const paddingClasses: Record<SectionProps["padding"], string> = {
    sm: "py-4 px-4",
    md: "py-8 px-6",
    lg: "py-12 px-8",
  };

  return (
    <div
      className={`${style?.padding || paddingClasses[padding]}`}
      style={{ backgroundColor: backgroundColor || "#f9fafb" }}
    >
      <div className="mx-auto max-w-4xl">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">{title}</h2>
        {children}
      </div>
    </div>
  );
}
