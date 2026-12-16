/** Page Builder (test): data shapes read from the builderPage / builderSettings documents. */
import type { BuilderMenuPlacement } from "@/content/builder-menu";
import type { Cta, PortableTextBlock, SanityImage, Seo } from "@/types/sanity";

export type BuilderItem = {
  _key: string;
  _type: string;
  title?: string;
  text?: string;
  value?: string;
  image?: SanityImage;
  cta?: Cta;
};

export type BuilderSection = {
  _key: string;
  _type: string;
  title?: string;
  accentTitle?: string;
  subtitle?: string;
  body?: PortableTextBlock[];
  text?: string;
  style?: string;
  imageSide?: "left" | "right";
  image?: SanityImage;
  cta?: Cta;
  ctas?: Cta[];
  items?: BuilderItem[];
  video?: { url?: string | null; filename?: string | null };
  videoUrl?: string;
};

export type BuilderPage = {
  _id: string;
  title?: string;
  slug: string;
  seo?: Seo;
  hero?: { title?: string; image?: SanityImage };
  sections?: BuilderSection[];
};

/** One extra link for the site menu. */
export type BuilderMenuEntry = {
  key: string;
  label: string;
  href: string;
  placement: BuilderMenuPlacement;
  openInNewTab?: boolean;
};
