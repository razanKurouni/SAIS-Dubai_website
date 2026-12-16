import { blockContent, card, cta, entry, picture, sectionHeading, seo } from "./objects/basics";
import { sectionTypes } from "./objects/sections";
import { newsPost } from "./documents/newsPost";
import { page } from "./documents/page";
import { siteSettings } from "./documents/siteSettings";
import { pbRichText } from "./builder/fields";
import { builderItemTypes } from "./builder/items";
import { builderSectionTypes } from "./builder/sections";
import { builderDocumentTypes } from "./builder/documents";

/** Page Builder (test): builder pages, their blocks and the builder menu. */
export const builderSchemaTypes = [pbRichText, ...builderItemTypes, ...builderSectionTypes, ...builderDocumentTypes];

/** The fixed website pages, site settings and news. */
export const schemaTypes = [
  picture,
  cta,
  blockContent,
  sectionHeading,
  seo,
  entry,
  card,
  ...sectionTypes,
  siteSettings,
  page,
  newsPost,
];

/** Shared objects the builder types use (image with alt text, button, SEO). */
export const builderBaseTypes = [picture, cta, seo];
