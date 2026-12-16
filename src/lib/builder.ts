/**
 * Page Builder (test): loads builder pages and the builder menu links.
 *
 * Only the new `builderPage` / `builderSettings` documents are read here, with
 * the published perspective: a draft or an unpublished page never shows.
 */
import { BUILDER_MENU_PLACEMENTS, DEFAULT_BUILDER_MENU_PLACEMENT, type BuilderMenuPlacement } from "@/content/builder-menu";
import { builderSlugProblem } from "@/content/builder-routes";
import { BUILDER_SETTINGS_ID, builderNavigationQuery, builderPageBySlugQuery } from "@/sanity/queries/builder";
import { getSanityClient } from "@/lib/sanity";
import type { BuilderMenuEntry, BuilderPage } from "@/types/builder";
import type { LinkField } from "@/types/sanity";

export async function getBuilderPage(slug: string): Promise<BuilderPage | null> {
  if (builderSlugProblem(slug)) return null;
  try {
    return await getSanityClient().fetch<BuilderPage | null>(builderPageBySlugQuery, { slug });
  } catch {
    return null;
  }
}

type RawMenuLink = {
  _key?: string;
  _id?: string;
  label?: string | null;
  pageSlug?: string | null;
  url?: string | null;
  placement?: string | null;
  inFooter?: boolean | null;
};

export type BuilderNavigation = {
  menu: BuilderMenuEntry[];
  footerLinks: LinkField[];
};

const knownPlacements = new Set<string>(BUILDER_MENU_PLACEMENTS.map((item) => item.value));

function toPlacement(value?: string | null): BuilderMenuPlacement {
  return value && knownPlacements.has(value) ? (value as BuilderMenuPlacement) : DEFAULT_BUILDER_MENU_PLACEMENT;
}

function toHref(link: RawMenuLink): string | null {
  if (link.pageSlug) return `/${link.pageSlug}`;
  const url = link.url?.trim();
  if (url && /^(\/|https?:\/\/)/.test(url)) return url;
  return null;
}

export async function getBuilderNavigation(): Promise<BuilderNavigation> {
  try {
    const data = await getSanityClient().fetch<{ settings?: RawMenuLink[] | null; pages?: RawMenuLink[] | null }>(
      builderNavigationQuery,
      { id: BUILDER_SETTINGS_ID },
    );
    const menu: BuilderMenuEntry[] = [];
    const footerLinks: LinkField[] = [];
    const seen = new Set<string>();

    for (const link of [...(data?.settings || []), ...(data?.pages || [])]) {
      const href = toHref(link);
      const label = link.label?.trim();
      // A link to an unpublished or deleted page has no slug: it is left out.
      if (!href || !label) continue;
      const placement = toPlacement(link.placement);
      // The same page listed twice (menu settings and "Show in menu") appears once.
      const dedupeKey = `${placement}|${href}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);
      const openInNewTab = href.startsWith("http");
      menu.push({ key: link._key || link._id || dedupeKey, label, href, placement, openInNewTab });
      if (link.inFooter) footerLinks.push({ label, href, openInNewTab });
    }

    return { menu, footerLinks };
  } catch {
    return { menu: [], footerLinks: [] };
  }
}
