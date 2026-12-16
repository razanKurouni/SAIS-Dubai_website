/**
 * Page Builder (test): pages editors create in the Studio ("Page Builder Pages").
 *
 * Fixed pages (src/app/about-us, /academics, …) always win over this route;
 * the Studio also refuses their addresses (src/content/builder-routes.ts).
 * Anything without a published builder page is a 404.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SitePageShell } from "@/components/layout/site-page-shell";
import { PageHero } from "@/components/sections/page-hero";
import { BuilderSections } from "@/components/builder/builder-sections";
import { getBuilderPage } from "@/lib/builder";
import { getHomepage } from "@/lib/sanity";

// Published changes show on the next page load.
export const dynamic = "force-dynamic";

type BuilderRouteProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: BuilderRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const page = await getBuilderPage(slug);
  if (!page) return {};

  const title = page.seo?.title || `${page.title || page.hero?.title || "SAIS Dubai"} | SAIS Dubai`;
  const description = page.seo?.description || undefined;
  const image = page.seo?.image?.url || page.hero?.image?.url;

  return {
    title,
    description,
    alternates: { canonical: `/${page.slug}` },
    openGraph: { title, description, images: image ? [{ url: image }] : undefined },
  };
}

export default async function BuilderRoutePage({ params }: BuilderRouteProps) {
  const { slug } = await params;
  const [page, data] = await Promise.all([getBuilderPage(slug), getHomepage()]);

  if (!page) notFound();

  const heroTitle = page.hero?.title?.trim() || page.title || "";

  return (
    <SitePageShell data={data} mainClassName="site-page__main builder-page__main" pageClassName="builder-page">
      <PageHero
        className="builder-page-hero"
        title={heroTitle}
        image={page.hero?.image}
        titleId="builder-page-hero-title"
        priority
      />
      <BuilderSections sections={page.sections} home={data} />
    </SitePageShell>
  );
}
