import type { ComponentConfig } from "@/types/builder";

interface PublishedGalleryProps {
  component: ComponentConfig;
}

export function PublishedGallery({ component }: PublishedGalleryProps) {
  const { props, style } = component;
  const images = Array.isArray(props.images) ? props.images : [];
  const columns = typeof props.columns === "number" ? props.columns : 3;

  const gridClasses: Record<number, string> = {
    1: "grid-cols-1",
    2: "grid-cols-2",
    3: "grid-cols-3",
    4: "grid-cols-4",
  };

  return (
    <div className={`${style?.padding || "py-8"}`}>
      <div className={`grid ${gridClasses[columns] || "grid-cols-3"} gap-4`}>
        {images.map((image: { url: string; title?: string }, idx: number) => (
          <div key={idx} className="overflow-hidden rounded-lg">
            <img
              src={image.url}
              alt={image.title || `图片 ${idx + 1}`}
              className="h-48 w-full object-cover transition-transform hover:scale-105"
              loading="lazy"
            />
            {image.title && (
              <p className="mt-2 text-center text-sm font-medium text-gray-700">{image.title}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
