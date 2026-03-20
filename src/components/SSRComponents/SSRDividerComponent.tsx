import type { ComponentConfig } from "@/types/builder";

interface SSRDividerComponentProps {
  component: ComponentConfig;
}

type DividerStyle = "line" | "dots" | "arrow";
type TextPosition = "left" | "center" | "right";
type DividerColor = "gray-200" | "gray-300" | "gray-400" | "blue-500" | "black";

export function SSRDividerComponent({ component }: SSRDividerComponentProps) {
  const { props } = component;
  const {
    style = "line",
    text = "",
    textPosition = "center",
    thickness = "1px",
    color = "gray-300",
  } = props;

  const colorClasses: Record<string, string> = {
    "gray-200": "border-gray-200",
    "gray-300": "border-gray-300",
    "gray-400": "border-gray-400",
    "blue-500": "border-blue-500",
    "black": "border-black",
  };

  const positionClasses: Record<string, string> = {
    left: "justify-start",
    center: "justify-center",
    right: "justify-end",
  };

  const colorClass = colorClasses[color as string] || colorClasses["gray-300"];
  const positionClass = positionClasses[textPosition as string] || positionClasses.center;

  if (style === "line") {
    if (!text) {
      return (
        <div className="py-4">
          <hr
            className={`border-t ${colorClass}`}
            style={{ borderTopWidth: thickness }}
          />
        </div>
      );
    }

    return (
      <div className="py-4">
        <div className={`flex items-center ${positionClass}`}>
          {textPosition !== "left" && (
            <div
              className={`flex-1 border-t ${colorClass}`}
              style={{ borderTopWidth: thickness }}
            />
          )}
          <span className="px-4 text-gray-600 text-sm whitespace-nowrap">
            {text}
          </span>
          {textPosition !== "right" && (
            <div
              className={`flex-1 border-t ${colorClass}`}
              style={{ borderTopWidth: thickness }}
            />
          )}
        </div>
      </div>
    );
  }

  if (style === "dots") {
    const bgColorClass = {
      "gray-200": "bg-gray-200",
      "gray-300": "bg-gray-300",
      "gray-400": "bg-gray-400",
      "blue-500": "bg-blue-500",
      "black": "bg-black",
    }[color as string] || "bg-gray-300";

    return (
      <div className="py-4 flex justify-center items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${bgColorClass}`} />
        <div className={`w-2 h-2 rounded-full ${bgColorClass}`} />
        <div className={`w-2 h-2 rounded-full ${bgColorClass}`} />
      </div>
    );
  }

  if (style === "arrow") {
    const arrowColor = color === "gray-300" ? "#d1d5db" : 
                     color === "gray-200" ? "#e5e7eb" :
                     color === "gray-400" ? "#9ca3af" :
                     color === "blue-500" ? "#3b82f6" :
                     color === "black" ? "#000000" : "#d1d5db";

    return (
      <div className="py-4 flex justify-center">
        <div className="relative w-24 h-4">
          <div className={`absolute inset-y-0 left-0 right-0 my-auto border-t ${colorClass}`} />
          <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-0 h-0 border-t-4 border-b-4 border-l-8 border-l-current"
               style={{ color: arrowColor }} />
        </div>
      </div>
    );
  }

  return (
    <div className="py-4">
      <hr className={`border-t ${colorClass}`} />
    </div>
  );
}
