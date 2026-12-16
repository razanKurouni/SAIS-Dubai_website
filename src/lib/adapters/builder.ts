/**
 * Page Builder (test): turns builder blocks into the data shapes the existing
 * section components already take. No design decisions live in the blocks;
 * the colours below repeat what the fixed pages pass to the same components.
 */
import type { BuilderItem, BuilderSection } from "@/types/builder";
import type {
  AcademicsLearningSliderSection,
  CampusVideoSection,
  Cta,
  FaqSection,
  FeatureCard,
  HomepageData,
  ImageTextSection,
  SectionHeading,
} from "@/types/sanity";

const items = (section: BuilderSection) => section.items?.filter(Boolean) || [];

export function heading(section: BuilderSection, fallbackTitle = ""): SectionHeading {
  return {
    title: section.title?.trim() || fallbackTitle,
    accentTitle: section.accentTitle?.trim() || undefined,
    subtitle: section.subtitle?.trim() || undefined,
    description: section.body?.length ? section.body : undefined,
  };
}

export function imageText(section: BuilderSection): ImageTextSection {
  return {
    _key: section._key,
    heading: heading(section),
    image: section.image?.url ? section.image : undefined,
    imagePosition: section.imageSide === "right" ? "right" : "left",
  };
}

/** Panel colours of the Feature Band, as used on the homepage, Admissions and Health & Safety. */
export const FEATURE_BAND_STYLES: Record<string, { panelColor: string; accentColor: string; titleColor: string; textColor: string }> = {
  blue: {
    panelColor: "var(--sais-primary)",
    accentColor: "var(--sais-accent)",
    titleColor: "var(--sais-accent)",
    textColor: "var(--sais-body-text-color-on-dark)",
  },
  "grey-orange": { panelColor: "#707174", accentColor: "#d97252", titleColor: "#ffffff", textColor: "#ffffff" },
  "grey-teal": { panelColor: "#707174", accentColor: "#00A5B2", titleColor: "#ffffff", textColor: "#ffffff" },
};

export function card(item: BuilderItem): FeatureCard {
  return {
    title: item.title?.trim() || "",
    description: item.text?.trim() || undefined,
    image: item.image?.url ? item.image : undefined,
    cta: item.cta?.label ? item.cta : undefined,
  };
}

export function cardGrid(section: BuilderSection): NonNullable<HomepageData["learningPhases"]> {
  return {
    heading: heading(section),
    cta: section.cta?.label && section.cta.href ? section.cta : undefined,
    cards: items(section).map(card),
  };
}

export function quickLinks(section: BuilderSection): NonNullable<HomepageData["quickLinks"]> {
  return { heading: heading(section), cards: items(section).map(card) };
}

/** Slide colours repeat the Student Life slider: blue, blue, orange, blue… */
const SLIDE_COLORS = [
  { backgroundColor: "#216B97", sideColor: "#00A5B2", ringColor: "#d97252" },
  { backgroundColor: "#216B97", sideColor: "#00A5B2", ringColor: "#d97252" },
  { backgroundColor: "#d97252", sideColor: "#00A5B2", ringColor: "#216B97" },
  { backgroundColor: "#216B97", sideColor: "#00A5B2", ringColor: "#00A5B2" },
];

export function slider(section: BuilderSection): AcademicsLearningSliderSection {
  return {
    heading: { title: section.title?.trim() || "" },
    slides: items(section).map((item, index) => ({
      _key: item._key,
      title: item.title?.trim(),
      body: item.text?.trim(),
      image: item.image?.url ? item.image : undefined,
      ...SLIDE_COLORS[index % SLIDE_COLORS.length],
      titleColor: "#ffffff",
      textColor: "#ffffff",
      imagePosition: "center",
    })),
  };
}

const BUTTON_VARIANTS: NonNullable<Cta["variant"]>[] = ["primary", "secondary", "ghost"];

export function buttonsBand(section: BuilderSection): NonNullable<HomepageData["heroContactBand"]> {
  return {
    text: section.text?.trim(),
    ctas: (section.ctas || [])
      .filter((cta) => cta?.label && cta.href)
      .slice(0, 3)
      .map((cta, index) => ({ ...cta, variant: BUTTON_VARIANTS[index] })),
  };
}

export function faq(section: BuilderSection): FaqSection {
  return {
    heading: heading(section),
    items: items(section)
      .filter((item) => item.title && item.text)
      .map((item) => ({ _key: item._key, question: item.title, answer: item.text })),
  };
}

export function facts(section: BuilderSection): NonNullable<HomepageData["facts"]> {
  return {
    heading: heading(section),
    items: items(section)
      .filter((item) => item.value)
      .map((item) => ({ value: item.value || "", label: item.title?.trim() || "" })),
  };
}

export function video(section: BuilderSection): CampusVideoSection {
  return {
    poster: section.image?.url ? section.image : undefined,
    videoFileUrl: section.video?.url || undefined,
    videoUrl: section.videoUrl || undefined,
  };
}

export function accreditations(
  section: BuilderSection,
  schoolLogos?: HomepageData["accreditations"],
): NonNullable<HomepageData["accreditations"]> {
  const logos = items(section)
    .filter((item) => item.image?.url)
    .map((item) => ({ name: item.title?.trim() || "", image: item.image }));
  return {
    heading: { title: section.title?.trim() || schoolLogos?.heading?.title || "Accreditations & Affiliations" },
    logos: logos.length ? logos : schoolLogos?.logos,
  };
}

export function tour(section: BuilderSection, schoolTour?: HomepageData["tour"]): HomepageData["tour"] {
  if (!schoolTour) return undefined;
  if (!section.title?.trim()) return schoolTour;
  return { ...schoolTour, heading: { ...heading(section), description: schoolTour.heading?.description } };
}

export function news(section: BuilderSection, schoolNews?: HomepageData["news"]): HomepageData["news"] {
  if (!schoolNews) return undefined;
  return section.title?.trim() ? { ...schoolNews, heading: { title: section.title.trim() } } : schoolNews;
}
