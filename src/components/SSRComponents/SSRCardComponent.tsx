import type { ComponentConfig } from "@/types/builder";

interface SSRCardComponentProps {
  component: ComponentConfig;
}

type CardStyle = "default" | "bordered" | "elevated";

export function SSRCardComponent({ component }: SSRCardComponentProps) {
  const { props } = component;
  const {
    imageUrl = "",
    title = "",
    description = "",
    buttonText = "",
    buttonLink = "",
    showButton = true,
    cardStyle = "default",
  } = props;

  const cardStyleClasses: Record<string, string> = {
    default: "bg-white shadow-md rounded-lg overflow-hidden",
    bordered: "bg-white border border-gray-200 rounded-lg overflow-hidden",
    elevated: "bg-white shadow-xl rounded-xl overflow-hidden",
  };

  const cardStyleClass = cardStyleClasses[cardStyle as string] || cardStyleClasses.default;

  return (
    <div className="py-4">
      <div className={`max-w-md mx-auto ${cardStyleClass}`}>
        {imageUrl && (
          <div className="relative h-48">
            <img
              src={imageUrl}
              alt={title}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <div className="p-6">
          {title && (
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              {title}
            </h3>
          )}
          {description && (
            <p className="text-gray-600 mb-4 line-clamp-3">
              {description}
            </p>
          )}
          {showButton && buttonText && (
            <a
              href={buttonLink || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {buttonText}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
