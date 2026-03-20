import type { ComponentConfig } from "@/types/builder";

interface SSRHeroComponentProps {
  component: ComponentConfig;
}

export function SSRHeroComponent({ component }: SSRHeroComponentProps) {
  const { props } = component;
  const {
    title = "欢迎来到我们的网站",
    subtitle = "这是一个副标题",
    imageUrl = "",
    overlay = true,
    contentAlign = "center",
  } = props;

  const alignClass = ({
    left: "text-left",
    center: "text-center",
    right: "text-right",
  } as Record<string, string>)[contentAlign] || "text-center";

  return (
    <div className="relative w-full py-24 px-6 overflow-hidden">
      {imageUrl && (
        <div className="absolute inset-0 z-0">
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover"
          />
          {overlay && (
            <div className="absolute inset-0 bg-black bg-opacity-50" />
          )}
        </div>
      )}
      {!imageUrl && (
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600" />
      )}
      <div className={`relative z-10 max-w-4xl mx-auto ${alignClass}`}>
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
          {title}
        </h1>
        {subtitle && (
          <p className="text-xl text-white text-opacity-90 mb-8">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
