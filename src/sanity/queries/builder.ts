/** Page Builder (test): GROQ for builder pages and the builder menu. Only NEW document types are read here. */
import { ctaProjection, fileProjection, pictureProjection, responsivePictureProjection, seoProjection } from "./projections";

export const BUILDER_SETTINGS_ID = "builder-settings";

export const builderPageBySlugQuery = `*[_type == "builderPage" && slug.current == $slug][0] {
  _id,
  title,
  "slug": slug.current,
  seo ${seoProjection},
  hero {
    title,
    image ${responsivePictureProjection}
  },
  sections[] {
    _key,
    _type,
    title,
    accentTitle,
    subtitle,
    body,
    text,
    style,
    imageSide,
    image ${pictureProjection},
    cta ${ctaProjection},
    ctas[] ${ctaProjection},
    video ${fileProjection},
    videoUrl,
    items[] {
      _key,
      _type,
      title,
      text,
      value,
      image ${pictureProjection},
      cta ${ctaProjection}
    }
  }
}`;

/** Menu links from the builder settings, then pages that ticked "Show in menu". */
export const builderNavigationQuery = `{
  "settings": *[_type == "builderSettings" && _id == $id][0].menuItems[] {
    _key,
    label,
    "pageSlug": page->slug.current,
    url,
    placement,
    inFooter
  },
  "pages": *[_type == "builderPage" && menu.showInMenu == true && defined(slug.current)] | order(title asc) {
    _id,
    "label": coalesce(menu.label, title),
    "pageSlug": slug.current,
    "placement": menu.placement,
    "inFooter": menu.inFooter
  }
}`;

/** Every published builder page, for the site search. */
export const builderSearchQuery = `*[_type == "builderPage" && defined(slug.current)] {
  _id,
  _type,
  title,
  slug,
  hero { title },
  sections[] { _key, _type, title, accentTitle, subtitle, body, text, items[] { _key, title, text, value } }
}`;
