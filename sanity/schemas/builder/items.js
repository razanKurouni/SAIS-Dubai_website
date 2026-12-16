/**
 * Page Builder (test): the repeatable items inside builder blocks
 * (cards, slides, questions, figures, logos).
 */
import { buttonField, imageField, titleField } from "./fields";

const shortText = (title, description, required = false) => ({
  name: "text",
  title,
  type: "text",
  rows: 3,
  description,
  validation: required ? (Rule) => Rule.required().error("Add the text.") : undefined,
});

export const pbCard = {
  name: "pbCard",
  title: "Card",
  type: "object",
  fields: [
    imageField(),
    titleField(),
    shortText("Short text", "Optional. One or two lines under the title."),
    buttonField({
      required: true,
      description: "The card's button: a label (for example \"See More\") and where it goes (/admissions or a full URL).",
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "text", media: "image" },
  },
};

export const pbSlide = {
  name: "pbSlide",
  title: "Slide",
  type: "object",
  fields: [
    imageField(),
    titleField(),
    shortText(
      "Text",
      "The slide text. Leave an empty line between paragraphs. Start lines with • or - to make a bullet list.",
      true,
    ),
  ],
  preview: {
    select: { title: "title", subtitle: "text", media: "image" },
  },
};

export const pbQuestion = {
  name: "pbQuestion",
  title: "Question",
  type: "object",
  fields: [
    titleField({ title: "Question" }),
    shortText("Answer", undefined, true),
  ],
  preview: {
    select: { title: "title", subtitle: "text" },
  },
};

export const pbFact = {
  name: "pbFact",
  title: "Figure",
  type: "object",
  fields: [
    {
      name: "value",
      title: "Number",
      type: "string",
      description: "The big number, for example 1,200 or 25+ or 98%. It counts up when the visitor scrolls to it.",
      validation: (Rule) => Rule.required().error("Add the number."),
    },
    titleField({ title: "Label", description: "What the number means, for example \"Students\"." }),
  ],
  preview: {
    select: { title: "value", subtitle: "title" },
  },
};

export const pbLogo = {
  name: "pbLogo",
  title: "Logo",
  type: "object",
  fields: [
    imageField({ title: "Logo", description: "A logo image (PNG with a transparent background works best)." }),
    titleField({ title: "Name", description: "The organisation's name (used as the logo's alt text)." }),
  ],
  preview: {
    select: { title: "title", media: "image" },
  },
};

export const builderItemTypes = [pbCard, pbSlide, pbQuestion, pbFact, pbLogo];
