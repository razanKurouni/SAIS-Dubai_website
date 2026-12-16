/**
 * Page Builder (test): small field definitions shared by the builder blocks.
 *
 * Every block uses the same few field names (title, accentTitle, subtitle,
 * body, text, image, imageSide, style, cta, ctas, items, video, videoUrl), so
 * the builder adds only a handful of attribute paths to the dataset however
 * many pages and blocks editors create.
 */

/** Rich text limited to what the website's section designs actually show: paragraphs, lists, bold, italic. */
export const pbRichText = {
  name: "pbRichText",
  title: "Text",
  type: "array",
  of: [
    {
      type: "block",
      styles: [{ title: "Paragraph", value: "normal" }],
      lists: [
        { title: "Bullet list", value: "bullet" },
        { title: "Numbered list", value: "number" },
      ],
      marks: {
        decorators: [
          { title: "Bold", value: "strong" },
          { title: "Italic", value: "em" },
        ],
        annotations: [],
      },
    },
  ],
};

export const titleField = (options = {}) => ({
  name: "title",
  title: options.title || "Title",
  type: "string",
  description: options.description,
  validation: options.required === false ? undefined : (Rule) => Rule.required().error("Add a title."),
});

export const bodyField = (options = {}) => ({
  name: "body",
  title: options.title || "Text",
  type: "pbRichText",
  description: options.description || "Press Enter for a new paragraph. Use the toolbar for bold, italic and lists.",
  validation: options.required ? (Rule) => Rule.required().min(1).error("Add some text.") : undefined,
});

export const imageField = (options = {}) => ({
  name: "image",
  title: options.title || "Image",
  type: "picture",
  description: options.description || "Use a real photo of the school. Fill in the alt text (what the photo shows).",
  validation: options.required === false
    ? undefined
    : (Rule) =>
        Rule.custom((value) => (value?.asset ? true : "Add an image.")),
});

export const buttonField = (options = {}) => ({
  name: "cta",
  title: options.title || "Button",
  type: "cta",
  description: options.description,
  validation: options.required ? (Rule) => Rule.required().error("Add a button label and link.") : undefined,
});

export const buttonsField = (options = {}) => ({
  name: "ctas",
  title: options.title || "Buttons",
  type: "array",
  of: [{ type: "cta" }],
  description: options.description,
  validation: (Rule) => {
    let rule = Rule;
    if (options.min) rule = rule.min(options.min).error(`Add at least ${options.min} button${options.min > 1 ? "s" : ""}.`);
    if (options.max) rule = rule.max(options.max).error(`Use at most ${options.max} buttons.`);
    return rule;
  },
});

export const itemsField = (itemType, options = {}) => ({
  name: "items",
  title: options.title || "Items",
  type: "array",
  of: [{ type: itemType }],
  description: options.description,
  validation: (Rule) => {
    let rule = Rule;
    if (options.min) rule = rule.min(options.min).error(`Add at least ${options.min} item${options.min > 1 ? "s" : ""}.`);
    if (options.max) rule = rule.max(options.max).error(`Use at most ${options.max} items.`);
    return rule;
  },
});

/** First text of a rich text value, for Studio previews. */
export function plainTextStart(blocks, length = 70) {
  const text = (Array.isArray(blocks) ? blocks : [])
    .map((block) => (block?.children || []).map((child) => child?.text || "").join(""))
    .join(" ")
    .trim();
  return text.length > length ? `${text.slice(0, length - 1)}…` : text;
}
