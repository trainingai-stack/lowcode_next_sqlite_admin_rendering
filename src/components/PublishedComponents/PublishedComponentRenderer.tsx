import type { ComponentConfig } from "@/types/builder";
import { PublishedHero } from "./PublishedHero";
import { PublishedAvatar } from "./PublishedAvatar";
import { PublishedText } from "./PublishedText";
import { PublishedButton } from "./PublishedButton";
import { PublishedGallery } from "./PublishedGallery";
import { PublishedContact } from "./PublishedContact";
import { PublishedSocial } from "./PublishedSocial";
import { PublishedDivider } from "./PublishedDivider";
import { PublishedCard } from "./PublishedCard";
import { PublishedSection } from "./PublishedSection";

interface PublishedComponentRendererProps {
  component: ComponentConfig;
}

export function PublishedComponentRenderer({ component }: PublishedComponentRendererProps) {
  const { type } = component;

  switch (type) {
    case "hero":
      return <PublishedHero component={component} />;
    case "avatar":
      return <PublishedAvatar component={component} />;
    case "text":
      return <PublishedText component={component} />;
    case "button":
      return <PublishedButton component={component} />;
    case "gallery":
      return <PublishedGallery component={component} />;
    case "contact":
      return <PublishedContact component={component} />;
    case "social":
      return <PublishedSocial component={component} />;
    case "divider":
      return <PublishedDivider component={component} />;
    case "card":
      return <PublishedCard component={component} />;
    case "section":
      return <PublishedSection component={component} />;
    default:
      return null;
  }
}
