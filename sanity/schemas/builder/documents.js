/**
 * Page Builder (test): the builder page document and the builder menu settings.
 *
 * These are NEW document types. The live website (main branch) does not know
 * them, so nothing created here appears on the live site.
 */
import { CogIcon, DocumentIcon } from "@sanity/icons";
import { builderSlugProblem } from "../../../src/content/builder-routes";
import { BUILDER_MENU_PLACEMENTS, DEFAULT_BUILDER_MENU_PLACEMENT } from "../../../src/content/builder-menu";
import { builderSectionTypeNames } from "./sections";

export const BUILDER_SETTINGS_ID = "builder-settings";

const placementField = {
  name: "placement",
  title: "Where in the menu",
  type: "string",
  options: { list: BUILDER_MENU_PLACEMENTS.map(({ value, title }) => ({ value, title })) },
  initialValue: DEFAULT_BUILDER_MENU_PLACEMENT,
  validation: (Rule) => Rule.required().error("Choose where the link goes in the menu."),
};

const inFooterField = {
  name: "inFooter",
  title: "Also show in the footer's Quick Links",
  type: "boolean",
  initialValue: false,
};

export const builderPage = {
  name: "builderPage",
  title: "Builder Page",
  type: "document",
  icon: DocumentIcon,
  groups: [
    { name: "content", title: "Page content", default: true },
    { name: "menu", title: "Menu" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    {
      name: "title",
      title: "Page name",
      type: "string",
      group: "content",
      description: "The name of the page. Also used for the web address and, if no SEO title is set, the browser tab.",
      validation: (Rule) => Rule.required().error("Give the page a name."),
    },
    {
      name: "slug",
      title: "Web address",
      type: "slug",
      group: "content",
      description:
        "The page opens at the website address followed by /this-text. Click \"Generate\" to make it from the page name. Changing it later breaks old links.",
      options: { source: "title", maxLength: 80 },
      validation: (Rule) => Rule.required().custom((value) => builderSlugProblem(value?.current) || true),
    },
    {
      name: "hero",
      title: "Top banner",
      type: "object",
      group: "content",
      description: "The big banner at the top of the page: title on the blue curved panel, photo on the right.",
      options: { collapsible: true, collapsed: false },
      fields: [
        {
          name: "title",
          title: "Banner title",
          type: "string",
          description: "Leave empty to use the page name.",
        },
        {
          name: "image",
          title: "Banner photo (desktop)",
          type: "picture",
          description: "A wide photo of the school. Fill in the alt text.",
          validation: (Rule) => Rule.custom((value) => (value?.asset ? true : "Add a banner photo.")),
        },
        {
          name: "mobileImage",
          title: "Banner photo (mobile, optional)",
          type: "picture",
          description: "Used on phones and small tablets. Leave empty to use the desktop photo.",
        },
      ],
    },
    {
      name: "sections",
      title: "Sections",
      type: "array",
      group: "content",
      description:
        "The page's sections, top to bottom. Click \"Add item\" to add one, drag the handle (⋮⋮) to reorder, or use the ••• menu to remove or duplicate one.",
      of: builderSectionTypeNames.map((type) => ({ type })),
      options: {
        insertMenu: {
          filter: true,
          views: [{ name: "list" }],
          groups: [
            { name: "content", title: "Text & photos", of: ["pbImageText", "pbFeatureBand", "pbText", "pbSlider", "pbVideo"] },
            { name: "lists", title: "Cards & lists", of: ["pbCardGrid", "pbQuickLinks", "pbFaq", "pbFacts"] },
            { name: "actions", title: "Buttons & school blocks", of: ["pbButtons", "pbTour", "pbNews", "pbAccreditations"] },
          ],
        },
      },
    },
    {
      name: "menu",
      title: "Show in the site menu",
      type: "object",
      group: "menu",
      description:
        "Quick way to add this page to the menu. For more control (order, external links), use \"Page Builder Menu\" in the left column instead.",
      fields: [
        { name: "showInMenu", title: "Show this page in the menu", type: "boolean", initialValue: false },
        {
          name: "label",
          title: "Menu label",
          type: "string",
          description: "Leave empty to use the page name.",
          hidden: ({ parent }) => !parent?.showInMenu,
        },
        { ...placementField, hidden: ({ parent }) => !parent?.showInMenu, validation: undefined },
        { ...inFooterField, hidden: ({ parent }) => !parent?.showInMenu },
      ],
    },
    {
      name: "seo",
      title: "SEO",
      type: "seo",
      group: "seo",
      description: "How the page appears in Google and when shared. Optional: the page name is used when empty.",
    },
  ],
  orderings: [
    { title: "Page name", name: "titleAsc", by: [{ field: "title", direction: "asc" }] },
    { title: "Last edited", name: "updatedDesc", by: [{ field: "_updatedAt", direction: "desc" }] },
  ],
  preview: {
    select: { title: "title", slug: "slug.current", media: "hero.image", sections: "sections" },
    prepare: ({ title, slug, media, sections }) => ({
      title: title || "Untitled page",
      subtitle: `${slug ? `/${slug}` : "no web address yet"} · ${sections?.length || 0} section${sections?.length === 1 ? "" : "s"}`,
      media,
    }),
  },
};

export const builderMenuItem = {
  name: "builderMenuItem",
  title: "Menu link",
  type: "object",
  fields: [
    {
      name: "label",
      title: "Label",
      type: "string",
      description: "The text shown in the menu.",
      validation: (Rule) => Rule.required().error("Add the menu label."),
    },
    {
      name: "page",
      title: "Builder page",
      type: "reference",
      to: [{ type: "builderPage" }],
      weak: true,
      description: "The page this link opens. A link to a page that is unpublished or deleted is hidden automatically.",
    },
    {
      name: "url",
      title: "…or another link",
      type: "string",
      description: "Instead of a builder page: an address on this site (/admissions/fees) or a full URL (https://…).",
      validation: (Rule) =>
        Rule.custom((value) =>
          !value || /^(\/[^\s]*|https?:\/\/[^\s]+)$/.test(value) ? true : "Start with / for a page of this site, or https:// for another site.",
        ),
    },
    placementField,
    inFooterField,
  ],
  validation: (Rule) =>
    Rule.custom((value) => {
      if (!value) return true;
      if (value.page?._ref && value.url) return "Choose a builder page OR another link, not both.";
      if (!value.page?._ref && !value.url) return "Choose a builder page or add another link.";
      return true;
    }),
  preview: {
    select: { title: "label", pageTitle: "page.title", pageSlug: "page.slug.current", url: "url", placement: "placement" },
    prepare: ({ title, pageTitle, pageSlug, url, placement }) => {
      const where = BUILDER_MENU_PLACEMENTS.find((item) => item.value === placement)?.title || "";
      const target = pageSlug ? `/${pageSlug}` : url || (pageTitle ? pageTitle : "no link");
      return { title: title || "Menu link", subtitle: `${target} · ${where}` };
    },
  },
};

export const builderSettings = {
  name: "builderSettings",
  title: "Page Builder Menu",
  type: "document",
  icon: CogIcon,
  fields: [
    {
      name: "menuItems",
      title: "Extra menu links",
      type: "array",
      of: [{ type: "builderMenuItem" }],
      description:
        "Links added to the site menu (desktop and mobile). They appear after the existing links of the chosen group, in this order. The existing menu itself is not changed.",
    },
  ],
  preview: {
    prepare: () => ({ title: "Page Builder Menu" }),
  },
};

export const builderDocumentTypes = [builderPage, builderMenuItem, builderSettings];
