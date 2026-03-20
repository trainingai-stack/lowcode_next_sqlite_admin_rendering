import type { ComponentConfig, AvatarProps } from "@/types/builder";

interface PublishedAvatarProps {
  component: ComponentConfig;
}

export function PublishedAvatar({ component }: PublishedAvatarProps) {
  const { props, style } = component;
  const imageUrl = typeof props.imageUrl === "string" ? props.imageUrl : "";
  const size = (props.size as AvatarProps["size"]) || "md";
  const shape = (props.shape as AvatarProps["shape"]) || "circle";

  const sizeClasses: Record<AvatarProps["size"], string> = {
    sm: "w-24 h-24",
    md: "w-32 h-32",
    lg: "w-48 h-48",
    xl: "w-64 h-64",
  };

  const shapeClasses: Record<AvatarProps["shape"], string> = {
    circle: "rounded-full",
    square: "rounded-none",
    rounded: "rounded-lg",
  };

  const textAlignClass = style?.textAlign === "center" ? "text-center" :
                         style?.textAlign === "right" ? "text-right" : "";

  return (
    <div className={`${style?.padding || "py-8"} ${textAlignClass}`}>
      <img
        src={imageUrl}
        alt="avatar"
        className={`${sizeClasses[size]} ${shapeClasses[shape]} object-cover mx-auto`}
      />
    </div>
  );
}
