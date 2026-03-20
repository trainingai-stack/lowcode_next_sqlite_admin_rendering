import type { ComponentConfig, SocialProps } from "@/types/builder";

interface PublishedSocialProps {
  component: ComponentConfig;
}

export function PublishedSocial({ component }: PublishedSocialProps) {
  const { props, style } = component;
  const links = Array.isArray(props.links) ? props.links : [];
  const size = (props.size as SocialProps["size"]) || "md";

  const sizeClasses: Record<SocialProps["size"], string> = {
    sm: "w-8 h-8 text-sm",
    md: "w-10 h-10 text-base",
    lg: "w-12 h-12 text-lg",
  };

  const platformIcons: Record<string, string> = {
    twitter: "𝕏",
    github: "⚙️",
    linkedin: "in",
    instagram: "📷",
    youtube: "▶️",
  };

  const platformColors: Record<string, string> = {
    twitter: "hover:bg-black hover:text-white",
    github: "hover:bg-gray-800 hover:text-white",
    linkedin: "hover:bg-blue-700 hover:text-white",
    instagram: "hover:bg-pink-600 hover:text-white",
    youtube: "hover:bg-red-600 hover:text-white",
  };

  const textAlignClass = style?.textAlign === "center" ? "text-center" :
                         style?.textAlign === "right" ? "text-right" : "";

  return (
    <div className={`${style?.padding || "py-8"} ${textAlignClass}`}>
      <div className="flex gap-4 justify-center">
        {links.map((link: { platform: string; url: string }, idx: number) => (
          <a
            key={idx}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${sizeClasses[size]} flex items-center justify-center rounded-full bg-gray-200 text-gray-700 transition-all ${platformColors[link.platform] || "hover:bg-gray-300"}`}
            title={link.platform}
          >
            {platformIcons[link.platform] || "🔗"}
          </a>
        ))}
      </div>
    </div>
  );
}
