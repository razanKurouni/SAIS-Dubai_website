/**
 * Page Builder (test): the section blocks an editor can add to a builder page.
 *
 * Every block reuses a section design the website already has; the block only
 * holds words, images and links. Which component draws each block is decided
 * in src/components/builder/builder-sections.tsx.
 */
// lucide-react is a direct dependency of the site; Sanity accepts any React icon component.
import {
  Award,
  CalendarDays,
  Columns2,
  GalleryHorizontal,
  Hash,
  LayoutGrid,
  Link,
  CircleQuestionMark,
  MousePointerClick,
  Newspaper,
  PanelLeft,
  Play,
  Type,
} from "lucide-react";
import { bodyField, buttonField, buttonsField, imageField, itemsField, plainTextStart, titleField } from "./fields";

const optionalTitle = (description) => titleField({ required: false, description });

function preview(designName, extra = {}) {
  return {
    select: { title: "title", body: "body", text: "text", media: "image", items: "items", ...extra.select },
    prepare: (value) => {
      const count = Array.isArray(value.items) ? value.items.length : 0;
      const details = extra.details ? extra.details(value, count) : "";
      return {
        title: value.title || plainTextStart(value.body) || value.text || extra.fallbackTitle || designName,
        subtitle: [designName, details].filter(Boolean).join(" · "),
        media: value.media || value.items?.[0]?.image,
      };
    },
  };
}

const countLabel = (count, singular, plural = `${singular}s`) => (count ? `${count} ${count === 1 ? singular : plural}` : "");

export const pbImageText = {
  name: "pbImageText",
  title: "Image & Text",
  type: "object",
  icon: Columns2,
  description: "A photo next to a title and text, on a white background. Choose which side the photo is on.",
  fields: [
    titleField(),
    bodyField({ required: true }),
    imageField(),
    {
      name: "imageSide",
      title: "Photo side",
      type: "string",
      options: {
        list: [
          { title: "Photo on the left", value: "left" },
          { title: "Photo on the right", value: "right" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      initialValue: "left",
    },
  ],
  preview: preview("Image & Text", {
    select: { imageSide: "imageSide" },
    details: (value) => (value.imageSide === "right" ? "photo on the right" : "photo on the left"),
  }),
};

export const pbFeatureBand = {
  name: "pbFeatureBand",
  title: "Feature Band (curved colour panel)",
  type: "object",
  icon: PanelLeft,
  description:
    "A large photo with a coloured, curved panel holding a title and text (like \"Building Bright Futures\" on the homepage).",
  fields: [
    titleField(),
    bodyField({ required: true }),
    imageField(),
    {
      name: "style",
      title: "Colours",
      type: "string",
      options: {
        list: [
          { title: "Blue panel, teal wave (homepage)", value: "blue" },
          { title: "Grey panel, orange wave (Admissions)", value: "grey-orange" },
          { title: "Grey panel, teal wave (Health & Safety)", value: "grey-teal" },
        ],
        layout: "radio",
      },
      initialValue: "blue",
    },
  ],
  preview: preview("Feature Band"),
};

export const pbText = {
  name: "pbText",
  title: "Text Block",
  type: "object",
  icon: Type,
  description: "A centred title with an optional highlighted part, a subtitle and paragraphs. No image.",
  fields: [
    titleField(),
    {
      name: "accentTitle",
      title: "Highlighted title (optional)",
      type: "string",
      description: "Shown after the title in the accent colour, for example: Title \"Discover a Place\" + highlight \"Where Your Child Can Thrive\".",
    },
    { name: "subtitle", title: "Subtitle (optional)", type: "text", rows: 2 },
    bodyField(),
  ],
  preview: preview("Text Block"),
};

export const pbCardGrid = {
  name: "pbCardGrid",
  title: "Card Grid (photo cards)",
  type: "object",
  icon: LayoutGrid,
  description: "A row of photo cards, each with a title, short text and a button (like \"Our Learning Phases\").",
  fields: [
    titleField(),
    buttonField({ title: "Button next to the title (optional)", description: "For example \"See More\" linking to a related page." }),
    itemsField("pbCard", { title: "Cards", min: 1, max: 8, description: "Two to four cards look best. Drag to reorder." }),
  ],
  preview: preview("Card Grid", { details: (_value, count) => countLabel(count, "card") }),
};

export const pbSlider = {
  name: "pbSlider",
  title: "Image Slider",
  type: "object",
  icon: GalleryHorizontal,
  description: "Slides with a photo, a title and text inside the curved colour frame, with arrows and dots (like on Student Life).",
  fields: [
    optionalTitle("Optional title above the slider."),
    itemsField("pbSlide", { title: "Slides", min: 1, max: 8, description: "Drag to reorder the slides." }),
  ],
  preview: preview("Image Slider", { fallbackTitle: "Image Slider", details: (_value, count) => countLabel(count, "slide") }),
};

export const pbButtons = {
  name: "pbButtons",
  title: "Buttons Band",
  type: "object",
  icon: MousePointerClick,
  description: "A short sentence with up to three coloured buttons (like the contact band under the homepage hero).",
  fields: [
    {
      name: "text",
      title: "Sentence",
      type: "text",
      rows: 2,
      validation: (Rule) => Rule.required().error("Add the sentence."),
    },
    buttonsField({
      min: 1,
      max: 3,
      description:
        "Up to three buttons: blue, teal, orange in that order. Note: a button whose label mentions \"Book a Tour\", \"Apply\" or \"Careers\" always opens that page.",
    }),
  ],
  preview: preview("Buttons Band", {
    select: { ctas: "ctas" },
    details: (value) => countLabel(value.ctas?.length || 0, "button"),
  }),
};

export const pbFaq = {
  name: "pbFaq",
  title: "Questions & Answers",
  type: "object",
  icon: CircleQuestionMark,
  description: "Questions and answers on blue and teal cards, two per row (like the Admissions FAQ page).",
  fields: [
    titleField({ description: "For example \"Frequently Asked Questions\"." }),
    itemsField("pbQuestion", { title: "Questions", min: 1, max: 30 }),
  ],
  preview: preview("Questions & Answers", { details: (_value, count) => countLabel(count, "question") }),
};

export const pbFacts = {
  name: "pbFacts",
  title: "Facts & Figures",
  type: "object",
  icon: Hash,
  description: "Big numbers that count up, each with a label (like \"Facts & Figures\" on the homepage).",
  fields: [
    titleField(),
    itemsField("pbFact", { title: "Figures", min: 1, max: 5, description: "Up to five figures in one row." }),
  ],
  preview: preview("Facts & Figures", { details: (_value, count) => countLabel(count, "figure") }),
};

export const pbVideo = {
  name: "pbVideo",
  title: "Video",
  type: "object",
  icon: Play,
  description: "A wide video player with a cover photo (like on Our Campus).",
  fields: [
    imageField({ title: "Cover photo", description: "Shown before the video plays." }),
    {
      name: "video",
      title: "Video file",
      type: "file",
      options: { accept: "video/mp4,video/webm" },
      description: "Upload an MP4 video. Keep it short and under about 50 MB so it loads quickly.",
    },
    {
      name: "videoUrl",
      title: "…or a direct video link",
      type: "url",
      description: "A direct link to an .mp4 file. YouTube and Vimeo page links cannot play in this design.",
      validation: (Rule) =>
        Rule.uri({ scheme: ["https"] }).custom((value) =>
          value && /youtu\.?be|vimeo\.com/i.test(value) ? "YouTube / Vimeo links cannot play here. Upload the MP4 file instead." : true,
        ),
    },
  ],
  validation: (Rule) =>
    Rule.custom((value) => (value?.video?.asset || value?.videoUrl ? true : "Upload a video file or add a direct video link.")),
  preview: preview("Video", { fallbackTitle: "Video" }),
};

export const pbQuickLinks = {
  name: "pbQuickLinks",
  title: "Quick Link Cards",
  type: "object",
  icon: Link,
  description: "Wide coloured cards with text on one side and a photo on the other (like \"Quick Links\" on the homepage).",
  fields: [
    titleField(),
    itemsField("pbCard", {
      title: "Cards",
      min: 1,
      max: 6,
      description:
        "Two or four cards look best. Note: a card whose title contains \"About\", \"Academic\", \"Community\" or \"Student Life\" always links to that section of the site.",
    }),
  ],
  preview: preview("Quick Link Cards", { details: (_value, count) => countLabel(count, "card") }),
};

export const pbAccreditations = {
  name: "pbAccreditations",
  title: "Accreditations Logos",
  type: "object",
  icon: Award,
  description: "A moving row of logos. Leave the logos empty to show the school's accreditations from the homepage.",
  fields: [
    optionalTitle("Defaults to \"Accreditations & Affiliations\"."),
    itemsField("pbLogo", { title: "Logos (optional)", max: 20 }),
  ],
  preview: preview("Accreditations Logos", {
    fallbackTitle: "Accreditations & Affiliations",
    details: (_value, count) => (count ? countLabel(count, "logo") : "school logos from the homepage"),
  }),
};

export const pbTour = {
  name: "pbTour",
  title: "Book a Tour & Apply",
  type: "object",
  icon: CalendarDays,
  description:
    "The school's standard \"Discover a Place…\" heading with the Book a Tour and Apply cards, as at the bottom of most pages. Its content comes from the homepage; you can change the heading here.",
  fields: [
    optionalTitle("Optional. Leave empty to use the homepage heading."),
    { name: "accentTitle", title: "Highlighted title (optional)", type: "string" },
    { name: "subtitle", title: "Subtitle (optional)", type: "text", rows: 2 },
  ],
  preview: preview("Book a Tour & Apply", { fallbackTitle: "Book a Tour & Apply" }),
};

export const pbNews = {
  name: "pbNews",
  title: "Latest News",
  type: "object",
  icon: Newspaper,
  description: "The three latest news posts with a \"See All\" button (as on the homepage). Updates on its own.",
  fields: [optionalTitle("Defaults to \"Latest News\".")],
  preview: preview("Latest News", { fallbackTitle: "Latest News" }),
};

export const builderSectionTypes = [
  pbImageText,
  pbFeatureBand,
  pbText,
  pbCardGrid,
  pbSlider,
  pbButtons,
  pbFaq,
  pbFacts,
  pbVideo,
  pbQuickLinks,
  pbAccreditations,
  pbTour,
  pbNews,
];

export const builderSectionTypeNames = builderSectionTypes.map((type) => type.name);
