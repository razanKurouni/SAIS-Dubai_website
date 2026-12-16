import { defineConfig } from "sanity";
import { structureTool, type ListItemBuilder, type StructureBuilder } from "sanity/structure";
import type { SchemaTypeDefinition } from "sanity";
import { builderBaseTypes, builderSchemaTypes, schemaTypes } from "./sanity/schemas";
import { PAGE_GROUPS, PAGE_SPECS, pageDocumentId } from "./src/content/page-spec";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "uwffig4f";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";

export const SITE_SETTINGS_ID = "site-settings";
export const BUILDER_SETTINGS_ID = "builder-settings";

/**
 * Page Builder TEST mode.
 *
 * The test Studio shares the live dataset, so while this is true it shows ONLY
 * the Page Builder (builder pages + builder menu): the existing pages, site
 * settings and news are not part of this Studio at all and cannot be edited
 * from it. When the page builder goes live, set this to false: the Studio then
 * shows the existing content and the Page Builder side by side.
 */
const PAGE_BUILDER_TEST_MODE = true;

/** Document types that exist once (or as a fixed set) and must not be created or deleted from the Studio. */
const fixedTypes = ["siteSettings", "page", "builderSettings"];

function pageItem(S: StructureBuilder, specId: string, title: string): ListItemBuilder {
  const id = pageDocumentId(specId);
  return S.listItem()
    .title(title)
    .id(id)
    .schemaType("page")
    .child(S.document().schemaType("page").documentId(id).title(title));
}

function pageBuilderItems(S: StructureBuilder): ListItemBuilder[] {
  return [
    S.listItem()
      .title("Page Builder Pages")
      .id("builder-pages")
      .schemaType("builderPage")
      .child(
        S.documentTypeList("builderPage")
          .title("Page Builder Pages")
          .defaultOrdering([{ field: "title", direction: "asc" }]),
      ),
    S.listItem()
      .title("Page Builder Menu")
      .id(BUILDER_SETTINGS_ID)
      .schemaType("builderSettings")
      .child(S.document().schemaType("builderSettings").documentId(BUILDER_SETTINGS_ID).title("Page Builder Menu")),
  ];
}

function existingContentItems(S: StructureBuilder) {
  const groups = PAGE_GROUPS.map((group) => {
    const pages = PAGE_SPECS.filter((spec) => spec.group === group);
    if (pages.length === 1) {
      return pageItem(S, pages[0].id, pages[0].title);
    }
    return S.listItem()
      .title(group)
      .id(group.toLowerCase().replace(/[^a-z0-9]+/g, "-"))
      .child(S.list().title(group).items(pages.map((spec) => pageItem(S, spec.id, spec.title))));
  });

  return {
    siteSettings: S.listItem()
      .title("Site Settings (Menu & Footer)")
      .id(SITE_SETTINGS_ID)
      .schemaType("siteSettings")
      .child(S.document().schemaType("siteSettings").documentId(SITE_SETTINGS_ID)),
    groups,
    news: S.listItem()
      .title("News Posts")
      .id("news-posts")
      .schemaType("newsPost")
      .child(S.documentTypeList("newsPost").title("News Posts")),
  };
}

const types = (
  PAGE_BUILDER_TEST_MODE ? [...builderBaseTypes, ...builderSchemaTypes] : [...schemaTypes, ...builderSchemaTypes]
) as unknown as SchemaTypeDefinition[];

export default defineConfig({
  name: "saisDubai",
  title: PAGE_BUILDER_TEST_MODE ? "SAIS Dubai – Page Builder (test)" : "SAIS Dubai",
  projectId,
  dataset,
  basePath: "/studio",
  plugins: [
    structureTool({
      structure: (S) => {
        if (PAGE_BUILDER_TEST_MODE) {
          return S.list().title("Page Builder (test)").items(pageBuilderItems(S));
        }

        const existing = existingContentItems(S);
        return S.list()
          .title("Website Content")
          .items([
            existing.siteSettings,
            S.divider(),
            ...existing.groups,
            S.divider(),
            existing.news,
            S.divider(),
            S.listItem()
              .title("Page Builder")
              .id("page-builder")
              .child(S.list().title("Page Builder").items(pageBuilderItems(S))),
          ]);
      },
    }),
  ],
  schema: {
    types,
    templates: (templates) => templates.filter((template) => !fixedTypes.includes(template.schemaType)),
  },
  document: {
    // In test mode "Create new" only offers builder pages.
    newDocumentOptions: (previous) =>
      PAGE_BUILDER_TEST_MODE ? previous.filter((item) => item.templateId === "builderPage") : previous,
    actions: (previousActions, context) => {
      if (fixedTypes.includes(context.schemaType)) {
        return previousActions.filter(
          (action) => action.action !== "delete" && action.action !== "duplicate" && action.action !== "unpublish",
        );
      }

      return previousActions;
    },
  },
});
