/**
 * Page Builder (test): web addresses a builder page may NOT use.
 *
 * A builder page lives at the root of the site (`/summer-camp`), so its slug
 * must never be the first part of an address the website already uses: the
 * fixed pages in src/app, the API, the Studio, Next.js internals and the
 * folders in /public. Keep this list in step with src/app when a new fixed
 * page is added (the fixed page always wins, the builder page would be hidden).
 *
 * Keep this file free of imports: it is loaded by the Studio schema as well.
 */
export const RESERVED_BUILDER_SLUGS: readonly string[] = [
  // Fixed pages (top-level folders of src/app)
  "about-us",
  "academics",
  "admissions",
  "careers",
  "contact-us",
  "extra-curricular-activities",
  "food-services-nutrition",
  "health-safety",
  "medical-services",
  "news-events",
  "our-campus",
  "our-community",
  "parent-involvement",
  "privacy-policy",
  "school-calendar",
  "school-policies",
  "school-supplies-uniform",
  "student-inclusion",
  "student-life",
  "student-programs",
  "student-staff-wellbeing",
  "terms-and-conditions",
  "transportation-safety-guidelines",
  // System routes
  "api",
  "studio",
  "_next",
  "index",
  "home",
  "404",
  "500",
  "robots",
  "sitemap",
  "favicon",
  // Folders in /public
  "fonts",
  "images",
];

/** Lower-case letters, numbers and single hyphens, e.g. "summer-programme-2027". */
export const BUILDER_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Why a slug cannot be used, or null when it is fine. */
export function builderSlugProblem(slug: string | undefined | null): string | null {
  if (!slug) return "Add a web address (click Generate).";
  if (slug.length > 80) return "Keep the web address under 80 characters.";
  if (!BUILDER_SLUG_PATTERN.test(slug)) {
    return "Use only lower-case letters, numbers and hyphens (for example: summer-programme). No spaces, slashes or capitals.";
  }
  if (RESERVED_BUILDER_SLUGS.includes(slug)) {
    return `"/${slug}" is already used by an existing page of the website. Choose another web address.`;
  }
  return null;
}
