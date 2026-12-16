/**
 * Page Builder (test): draws a builder page's blocks, in the editor's order,
 * with the website's existing section components.
 */
import { AcademicsLearningSliderSection } from "@/components/sections/academics-learning-slider-section";
import { AccreditationsSection } from "@/components/sections/accreditations-section";
import { CampusVideoSection } from "@/components/sections/campus-video-section";
import { EditorialSplitSection } from "@/components/sections/editorial-split-section";
import { FactsSection } from "@/components/sections/facts-section";
import { FaqGridSection } from "@/components/sections/faq-grid-section";
import { HeroContactBand } from "@/components/sections/hero-contact-band";
import { IntroFeatureSection } from "@/components/sections/intro-feature-section";
import { LatestNewsSection } from "@/components/sections/latest-news-section";
import { LearningPhasesSection } from "@/components/sections/learning-phases-section";
import { QuickLinksSection } from "@/components/sections/quick-links-section";
import { TourIntroSection } from "@/components/sections/tour-intro-section";
import { TourSection } from "@/components/sections/tour-section";
import { Fragment } from "react";
import * as adapt from "@/lib/adapters/builder";
import type { BuilderSection } from "@/types/builder";
import type { HomepageData } from "@/types/sanity";

type BuilderSectionsProps = {
  sections?: BuilderSection[];
  /** Homepage content, for the blocks that show the school's shared content (tour cards, news, logos). */
  home?: HomepageData;
};

const emptySlider = { heading: { title: "" }, slides: [] };

function BuilderBlock({ section, home }: { section: BuilderSection; home?: HomepageData }) {
  const id = `pb-${section._key}`;

  switch (section._type) {
    case "pbImageText": {
      const data = adapt.imageText(section);
      return (
        <EditorialSplitSection
          id={id}
          title={data.heading.title}
          section={data}
          fallbackImage={{}}
          fallbackParagraphs={[]}
          className="builder-image-text"
          showTitle
          preserveRichText
        />
      );
    }

    case "pbFeatureBand": {
      const data = adapt.imageText(section);
      const colors = adapt.FEATURE_BAND_STYLES[section.style || "blue"] || adapt.FEATURE_BAND_STYLES.blue;
      // The fallback repeats the block's own content so the homepage copy never shows here.
      return (
        <IntroFeatureSection
          section={data}
          fallbackSection={{ ...data, heading: { ...data.heading, description: data.heading.description || [] } }}
          className="builder-feature-band"
          titleId={`${id}-title`}
          {...colors}
        />
      );
    }

    case "pbText":
      return <TourIntroSection section={{ heading: adapt.heading(section) }} />;

    case "pbCardGrid":
      return <LearningPhasesSection section={adapt.cardGrid(section)} />;

    case "pbSlider":
      return (
        <AcademicsLearningSliderSection
          section={adapt.slider(section)}
          fallbackSection={emptySlider}
          className="builder-slider"
          headingId={`${id}-title`}
        />
      );

    case "pbButtons": {
      const data = adapt.buttonsBand(section);
      return data.text && data.ctas?.length ? <HeroContactBand section={data} /> : null;
    }

    case "pbFaq":
      return <FaqGridSection section={adapt.faq(section)} />;

    case "pbFacts":
      return <FactsSection section={adapt.facts(section)} />;

    case "pbVideo":
      return <CampusVideoSection section={adapt.video(section)} />;

    case "pbQuickLinks":
      return <QuickLinksSection section={adapt.quickLinks(section)} />;

    case "pbAccreditations":
      return <AccreditationsSection section={adapt.accreditations(section, home?.accreditations)} />;

    case "pbTour": {
      const tour = adapt.tour(section, home?.tour);
      return (
        <>
          <TourIntroSection section={tour} />
          <TourSection section={tour} />
        </>
      );
    }

    case "pbNews":
      return <LatestNewsSection section={adapt.news(section, home?.news)} />;

    default:
      return null;
  }
}

export function BuilderSections({ sections = [], home }: BuilderSectionsProps) {
  return (
    <>
      {sections.filter(Boolean).map((section) => (
        <Fragment key={section._key}>
          <BuilderBlock section={section} home={home} />
        </Fragment>
      ))}
    </>
  );
}
