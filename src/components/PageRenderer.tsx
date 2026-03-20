"use client";

import type { ComponentConfig } from "@/types/builder";

interface PageRendererProps {
  components: ComponentConfig[];
}

export function PageRenderer({ components }: PageRendererProps) {
  return (
    <div className="min-h-screen bg-white">
      {components.map((component) => (
        <div key={component.id} className="w-full">
          <RenderComponent component={component} />
        </div>
      ))}
    </div>
  );
}

function RenderComponent({ component }: { component: ComponentConfig }) {
  const { type, props, style } = component;

  const wrapperStyle: React.CSSProperties = {
    padding: style?.padding,
    margin: style?.margin,
    backgroundColor: style?.backgroundColor,
    textAlign: style?.textAlign,
  };

  const renderContent = () => {
    switch (type) {
      case "hero":
        return <HeroRenderer {...props} style={style} />;
      case "avatar":
        return <AvatarRenderer {...props} />;
      case "text":
        return <TextRenderer {...props} />;
      case "button":
        return <ButtonRenderer {...props} />;
      case "gallery":
        return <GalleryRenderer {...props} />;
      case "contact":
        return <ContactRenderer {...props} />;
      case "social":
        return <SocialRenderer {...props} />;
      case "divider":
        return <DividerRenderer {...props} />;
      case "card":
        return <CardRenderer {...props} />;
      case "section":
        return <SectionRenderer {...props} />;
      default:
        return null;
    }
  };

  return (
    <div style={wrapperStyle}>
      {renderContent()}
    </div>
  );
}

function HeroRenderer({ title, subtitle, backgroundImage, ctaText, ctaLink, style }: any) {
  return (
    <div
      className={`${style?.padding || "py-20"} ${style?.backgroundColor || "bg-gradient-to-r from-blue-500 to-purple-600"} text-gray-900`}
      style={backgroundImage ? { backgroundImage: `url(${backgroundImage})` } : {}}
    >
      <div className="mx-auto max-w-4xl px-4 text-center">
        <h1 className="text-4xl font-bold text-gray-900">{title}</h1>
        {subtitle && <p className="mt-4 text-xl text-gray-700">{subtitle}</p>}
        {ctaText && (
          <a href={ctaLink || "#"} className="mt-8 inline-block rounded-lg bg-white px-8 py-3 font-semibold text-blue-600 hover:bg-gray-100">
            {ctaText}
          </a>
        )}
      </div>
    </div>
  );
}

function AvatarRenderer({ imageUrl, size = "md", shape = "circle" }: any) {
  const sizeClasses: Record<string, string> = {
    sm: "w-16 h-16",
    md: "w-24 h-24",
    lg: "w-32 h-32",
    xl: "w-48 h-48",
  };

  const shapeClasses: Record<string, string> = {
    circle: "rounded-full",
    square: "rounded-none",
    rounded: "rounded-lg",
  };

  return (
    <div className="flex justify-center py-8">
      <img
        src={imageUrl || "/placeholder-avatar.png"}
        alt="Avatar"
        className={`${sizeClasses[size] || "w-24 h-24"} ${shapeClasses[shape] || "rounded-full"} object-cover`}
      />
    </div>
  );
}

function TextRenderer({ content, fontSize = "base", fontWeight = "normal", color }: any) {
  const fontSizeClasses: Record<string, string> = {
    sm: "text-sm",
    base: "text-base",
    lg: "text-lg",
    xl: "text-xl",
    "2xl": "text-2xl",
  };

  const fontWeightClasses: Record<string, string> = {
    normal: "font-normal",
    semibold: "font-semibold",
    bold: "font-bold",
  };

  return (
    <div className="px-4 py-2">
      <p className={`${fontSizeClasses[fontSize] || "text-base"} ${fontWeightClasses[fontWeight] || "font-normal"} ${color || "text-gray-700"}`}>
        {content}
      </p>
    </div>
  );
}

function ButtonRenderer({ text, link, variant = "default", size = "md" }: any) {
  const variantClasses: Record<string, string> = {
    default: "bg-blue-600 text-white hover:bg-blue-700",
    outline: "border border-blue-600 text-blue-600 hover:bg-blue-50",
    ghost: "text-blue-600 hover:bg-blue-50",
    secondary: "bg-gray-200 text-gray-800 hover:bg-gray-300",
  };

  const sizeClasses: Record<string, string> = {
    sm: "px-3 py-1 text-sm",
    md: "px-4 py-2",
    lg: "px-6 py-3 text-lg",
  };

  const className = `inline-block rounded-lg ${variantClasses[variant] || variantClasses.default} ${sizeClasses[size] || sizeClasses.md}`;

  if (link) {
    return (
      <div className="px-4 py-2">
        <a href={link} className={className}>
          {text}
        </a>
      </div>
    );
  }

  return (
    <div className="px-4 py-2">
      <button className={className}>{text}</button>
    </div>
  );
}

function GalleryRenderer({ images, columns = 2 }: any) {
  if (!images || images.length === 0) return null;

  return (
    <div className="px-4 py-8">
      <div className={`grid grid-cols-${columns} gap-4`}>
        {images.map((img: any, index: number) => (
          <div key={index} className="overflow-hidden rounded-lg">
            <img
              src={img.url}
              alt={img.title || ""}
              className="w-full h-48 object-cover"
            />
            {img.title && <p className="mt-2 text-sm text-gray-600">{img.title}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

function ContactRenderer({ email, phone, address, showForm }: any) {
  return (
    <div className="px-4 py-8">
      <div className="max-w-md mx-auto space-y-4">
        {email && (
          <div className="flex items-center gap-2">
            <span className="text-gray-600">邮箱:</span>
            <a href={`mailto:${email}`} className="text-blue-600 hover:underline">{email}</a>
          </div>
        )}
        {phone && (
          <div className="flex items-center gap-2">
            <span className="text-gray-600">电话:</span>
            <a href={`tel:${phone}`} className="text-blue-600 hover:underline">{phone}</a>
          </div>
        )}
        {address && (
          <div className="flex items-center gap-2">
            <span className="text-gray-600">地址:</span>
            <span>{address}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function SocialRenderer({ links, size = "md" }: any) {
  const sizeClasses: Record<string, string> = {
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-12 h-12",
  };

  const platformIcons: Record<string, string> = {
    twitter: "𝕏",
    github: "⌘",
    linkedin: "in",
    instagram: "📷",
    youtube: "▶",
  };

  if (!links || links.length === 0) return null;

  return (
    <div className="px-4 py-8">
      <div className="flex justify-center gap-4">
        {links.map((link: any, index: number) => (
          <a
            key={index}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${sizeClasses[size] || "w-10 h-10"} flex items-center justify-center rounded-full bg-gray-200 hover:bg-gray-300 transition-colors`}
          >
            {platformIcons[link.platform] || "🔗"}
          </a>
        ))}
      </div>
    </div>
  );
}

function DividerRenderer({ style: dividerStyle = "solid", color }: any) {
  const styleClasses: Record<string, string> = {
    solid: "border-solid",
    dashed: "border-dashed",
    dotted: "border-dotted",
  };

  return (
    <div className="px-4 py-4">
      <hr className={`border-t-2 ${styleClasses[dividerStyle] || "border-solid"} ${color || "border-gray-300"}`} />
    </div>
  );
}

function CardRenderer({ title, description, image, link }: any) {
  const content = (
    <div className="rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
      {image && <img src={image} alt={title} className="w-full h-48 object-cover" />}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        {description && <p className="mt-2 text-gray-600">{description}</p>}
      </div>
    </div>
  );

  if (link) {
    return (
      <div className="px-4 py-4">
        <a href={link} target="_blank" rel="noopener noreferrer">
          {content}
        </a>
      </div>
    );
  }

  return <div className="px-4 py-4">{content}</div>;
}

function SectionRenderer({ title, backgroundColor, padding = "md" }: any) {
  const paddingClasses: Record<string, string> = {
    sm: "py-4",
    md: "py-8",
    lg: "py-16",
  };

  return (
    <div className={`${paddingClasses[padding] || "py-8"} ${backgroundColor || "bg-gray-50"}`}>
      <div className="px-4">
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
      </div>
    </div>
  );
}
