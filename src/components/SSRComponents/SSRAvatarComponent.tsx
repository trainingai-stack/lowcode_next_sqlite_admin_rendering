import type { ComponentConfig } from "@/types/builder";

interface SSRAvatarComponentProps {
  component: ComponentConfig;
}

type AvatarSize = "small" | "medium" | "large";

export function SSRAvatarComponent({ component }: SSRAvatarComponentProps) {
  const { props } = component;
  const {
    imageUrl = "",
    name = "",
    bio = "",
    size = "large",
    showBorder = true,
  } = props;

  const sizeClasses: Record<string, string> = {
    small: "w-20 h-20",
    medium: "w-32 h-32",
    large: "w-40 h-40",
  };

  const sizeClass = sizeClasses[size as string] || sizeClasses.large;

  return (
    <div className="flex flex-col items-center py-8">
      {imageUrl ? (
        <div
          className={`${sizeClass} rounded-full overflow-hidden ${showBorder ? "ring-4 ring-blue-100" : ""}`}
        >
          <img
            src={imageUrl}
            alt={name || "Avatar"}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div
          className={`${sizeClass} rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center ${showBorder ? "ring-4 ring-blue-100" : ""}`}
        >
          <span className="text-white text-4xl font-bold">
            {(name || "A").charAt(0).toUpperCase()}
          </span>
        </div>
      )}
      {name && (
        <h3 className="mt-4 text-xl font-semibold text-gray-800">{name}</h3>
      )}
      {bio && (
        <p className="mt-2 text-gray-600 text-center max-w-md">{bio}</p>
      )}
    </div>
  );
}
