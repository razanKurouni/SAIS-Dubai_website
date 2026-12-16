/**
 * Page Builder (test): where a builder menu entry can go in the site menu.
 *
 * The site menu (src/components/sections/site-header.tsx) has fixed groups;
 * a builder entry is added as a link inside one of them, or as a new
 * top-level item. Keep this file free of imports: the Studio schema loads it.
 */
export type BuilderMenuPlacement =
  | "about"
  | "academics"
  | "community"
  | "student-life"
  | "admissions"
  | "top-before-news"
  | "top-end";

export const BUILDER_MENU_PLACEMENTS: ReadonlyArray<{ value: BuilderMenuPlacement; title: string; group?: string }> = [
  { value: "about", title: "Inside \"About\"", group: "About" },
  { value: "academics", title: "Inside \"Academics\"", group: "Academics" },
  { value: "community", title: "Inside \"Our Community\"", group: "Our Community" },
  { value: "student-life", title: "Inside \"Student Life\"", group: "Student Life" },
  { value: "admissions", title: "Inside \"Admissions\"", group: "Admissions" },
  { value: "top-before-news", title: "New top-level item, before \"News & Events\"" },
  { value: "top-end", title: "New top-level item, at the end of the menu" },
];

export const DEFAULT_BUILDER_MENU_PLACEMENT: BuilderMenuPlacement = "top-before-news";
