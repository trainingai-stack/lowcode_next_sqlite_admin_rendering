import fs from 'fs';

const correctContent = `import type { ComponentConfig } from "@/types/builder";
import { SSRHeroComponent } from "./SSRHeroComponent";
import { SSRAvatarComponent } from "./SSRAvatarComponent";
import { SSRTextComponent } from "./SSRTextComponent";
import { SSRButtonComponent } from "./SSRButtonComponent";
import { SSRGalleryComponent } from "./SSRGalleryComponent";
import { SSRContactComponent } from "./SSRContactComponent";
import { SSRSocialComponent } from "./SSRSocialComponent";
import { SSRDividerComponent } from "./SSRDividerComponent";
import { SSRCardComponent } from "./SSRCardComponent";
import { SSRSectionComponent } from "./SSRSectionComponent";

interface SSRComponentRendererProps {
  component: ComponentConfig;
}

export function SSRComponentRenderer({ component }: SSRComponentRendererProps) {
  switch (component.type) {
    case "hero":
      return <SSRHeroComponent component={component} />;
    case "avatar":
      return <SSRAvatarComponent component={component} />;
    case "text":
      return <SSRTextComponent component={component} />;
    case "button":
      return <SSRButtonComponent component={component} />;
    case "gallery":
      return <SSRGalleryComponent component={component} />;
    case "contact":
      return <SSRContactComponent component={component} />;
    case "social":
      return <SSRSocialComponent component={component} />;
    case "divider":
      return <SSRDataviderComponent component={component} />;
    case "card":
      return <SSRCardComponent component={component} />;
    case "section":
      return <SSRSectionComponent component={component} />;
    default:
      return null;
  }
}`;

fs.writeFileSync('src/components/SSRComponents/SSRComponentRenderer.tsx', correctContent, 'utf8');
console.log('File fixed successfully!');
