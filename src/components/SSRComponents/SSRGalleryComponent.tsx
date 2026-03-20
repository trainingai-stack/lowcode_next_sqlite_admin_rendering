import type { ComponentConfig } from "@/types/builder";

interface SSRGalleryComponentProps {
  component: ComponentConfig;
}

type GalleryColumns = 2 | 3 | 4;
type GalleryGap = "small" | "medium" | "large";

export function SSRGalleryComponent({ component }: SSRGalleryComponentProps) {
  const { props } = component;
  const {
    images = [],
    columns = 3,
    gap = "medium",
    rounded = true,
    showCaptions = true,
  } = props;

  const columnClasses: Record<number, string> = {
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
  };

  const gapClasses: Record<string, string> = {
    small: "gap-2",
    medium: "gap-4",
    large: "gap-6",
  };

  const columnsClass = columnClasses[columns as number] || columnClasses[3];
  const gapClass = gapClasses[gap as string] || gapClasses.medium;
  const roundedClass = rounded ? "rounded-lg" : "";

  return (
    <div className="py-8">
      <div className={`grid ${columnsClass} ${gapClass}`}>
        {images.map((image: any, index: number) => (
          <div key={index} className="relative group overflow-hidden">
            {image.url ? (
              <img
                src={image.url}
                alt={image.caption || `Gallery image ${index + 1}`}
                className={`w-full h-48 object-cover ${roundedClass} transition-transform duration-300 group-hover:scale-105`}
              />
            ) : (
              <div
                className={`w-full h-48 bg-gradient-to-br from-gray-200 to-gray-300 ${roundedClass} flex items-center justify-center`}
              >
                <span className="text-gray-500">图片 {index + 1}</span>
              </div>
            )}
            {showCaptions && image.caption && (
              <div className="mt-2 text-center">
                <p className="text-sm text-gray-600">{image.caption}</p>
              </div>
            )}
          </div>
        ))}
      </div>
      {images.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <p>暂无图片</p>
        </div>
      )}
    </div>
  );
}
