import type { ComponentConfig } from "@/types/builder";

interface PublishedHeroProps {
  component: ComponentConfig;
}

export function PublishedHero({ component }: PublishedHeroProps) {
  const { props, style } = component;
  const title = typeof props.title === "string" ? props.title : "";
  const subtitle = typeof props.subtitle === "string" ? props.subtitle : undefined;
  const backgroundImage = typeof props.backgroundImage === "string" ? props.backgroundImage : undefined;
  const ctaText = typeof props.ctaText === "string" ? props.ctaText : undefined;
  const ctaLink = typeof props.ctaLink === "string" ? props.ctaLink : undefined;

  return (
    <div
      className={`${style?.padding || "py-20"} ${style?.backgroundColor || "bg-gradient-to-r from-blue-500 to-purple-600"} text-white`}
      style={backgroundImage ? {
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      } : {}}
    >
      <div className="mx-auto max-w-4xl px-4 text-center">
        <h1 className="text-4xl font-bold md:text-5xl lg:text-6xl">{title}</h1>
        {subtitle && <p className="mt-4 text-xl md:text-2xl opacity-90">{subtitle}</p>}
        {ctaText && (
          <a
            href={ctaLink || "#"}
            className="mt-8 inline-block rounded-lg bg-white px-8 py-3 font-semibold text-blue-600 transition-colors hover:bg-gray-100"
          >
            {ctaText}
          </a>
        )}
      </div>
    </div>
  );
}
