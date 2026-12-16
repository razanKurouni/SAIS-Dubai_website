# Page Builder (test) – editor guide

The Page Builder lets the school add its own pages to the website from the
Studio, built from the website's existing section designs. It runs on the
`page-builder` branch only (its own preview link). The live website does not
show builder pages and is not changed by anything done here.

Open the Studio at **`<preview link>/studio`** and log in with your Sanity
account. In this test Studio you only see two things:

- **Page Builder Pages** – the pages made with the builder
- **Page Builder Menu** – extra links for the site menu

The existing pages, site settings and news are not shown here, so they cannot
be changed by mistake. Keep editing them in the live Studio as usual.

---

## Add a page

1. Open **Page Builder Pages** and click **+** (Create new).
2. **Page name** – for example `Summer Programme`.
3. **Web address** – click **Generate**. The page will open at
   `/summer-programme`. Only lower-case letters, numbers and hyphens are
   allowed, and addresses already used by the website (about-us, academics,
   admissions, …) are refused.
4. **Top banner** – add a wide photo of the school (and fill in its alt
   text). The banner title defaults to the page name. An optional mobile photo
   can be added.
5. Add sections (see below).
6. Optional: **SEO** tab – title, description and share image for Google and
   social media.
7. Click **Publish**. The page is live on the preview link straight away.

Unpublished changes (drafts) never show on the website.

## Add, remove and reorder sections

Under **Sections**:

- **Add** – click **Add item** and choose a section type. Fill in the fields;
  required ones are marked with a red message until they are filled in.
- **Reorder** – drag a section by its handle (⋮⋮) up or down.
- **Remove** – open the section's **•••** menu and choose **Remove**.
- **Duplicate** – **•••** → **Duplicate** copies a section.

Then click **Publish**.

### Section types

Every section uses a design the website already has:

| Section | What it looks like |
| --- | --- |
| Image & Text | Photo next to a title and text; photo left or right (as on Student Life). |
| Feature Band (curved colour panel) | Large photo with a curved colour panel and text (homepage "Building Bright Futures"); 3 colour styles. |
| Text Block | Centred title, optional highlighted title, subtitle and paragraphs. |
| Card Grid (photo cards) | Row of photo cards with title, short text and a button ("Our Learning Phases"). |
| Image Slider | Slides with a photo, title and text in the curved frame, arrows and dots (Student Life). |
| Buttons Band | A sentence with up to three coloured buttons (homepage contact band). |
| Questions & Answers | Question/answer grid (Admissions FAQ). |
| Facts & Figures | Big counting numbers with labels (homepage). |
| Video | Video player with a cover photo (Our Campus). Upload an MP4; YouTube links cannot play in this design. |
| Quick Link Cards | Wide coloured cards with text and photo (homepage "Quick Links"). |
| Accreditations Logos | Moving logo row. Empty = the school's logos from the homepage. |
| Book a Tour & Apply | The standard "Discover a Place…" heading with the Book a Tour / Apply cards (bottom of most pages). |
| Latest News | The three latest news posts (homepage). Updates on its own. |

Two existing behaviours to know about: in **Buttons Band**, a button labelled
"Book a Tour", "Apply…" or "Careers" always opens that page; in **Quick Link
Cards**, a card whose title contains "About", "Academic", "Community" or
"Student Life" always links to that part of the site.

## Add a page to the menu

**Option A – Page Builder Menu (recommended)**

1. Open **Page Builder Menu**.
2. Under **Extra menu links** click **Add item**.
3. **Label** – the text in the menu.
4. **Builder page** – pick the page (or, instead, type another link such as
   `/admissions/fees` or `https://…`).
5. **Where in the menu** – inside About, Academics, Our Community,
   Student Life or Admissions, or as a new top-level item (before
   "News & Events" or at the end).
6. Optional: tick **Also show in the footer's Quick Links**.
7. **Publish**. Drag the links to change their order.

The link appears in the menu on desktop and mobile. The existing menu items
are not changed.

**Option B – on the page itself**

Open the page, go to the **Menu** tab, tick **Show this page in the menu** and
choose where. Useful for a quick test; Option A gives more control.

A menu link to a page that is unpublished or deleted disappears by itself.

## Delete a page

Open the page, open the menu next to **Publish** (the arrow or •••) and choose **Delete** (or
**Unpublish** to keep it as a draft). Its address then shows "page not found",
and its menu link disappears.

---

## Going live later (for the developer)

1. Review the preview, then merge the `page-builder` branch into `main`.
2. In `sanity.config.ts` set `PAGE_BUILDER_TEST_MODE = false`. The Studio then
   shows the existing content **and** the Page Builder side by side. (While it
   is `true`, the Studio only shows the Page Builder.)
3. Builder pages, the builder menu and their content already live in the
   production dataset, so nothing has to be copied. Delete the test pages
   (`builder-test-…`) and the test menu links before going live.
4. Add the website's address(es) to the Sanity project's CORS origins (with
   credentials) at sanity.io/manage if the Studio is used from a new address.
5. Optional, later: move existing fixed pages to the builder one by one
   (recreate the page as a builder page, compare, then remove the fixed route
   and its slug from `src/content/builder-routes.ts`).

### How it works (technical)

- Schemas: `sanity/schemas/builder/` (new types `builderPage`,
  `builderSettings` and the `pb…` blocks only).
- Route: `src/app/[slug]/page.tsx` renders published builder pages; the fixed
  routes in `src/app` always take precedence. Reserved addresses:
  `src/content/builder-routes.ts` – add a new fixed top-level page there too.
- Blocks → existing components: `src/components/builder/builder-sections.tsx`
  with adapters in `src/lib/adapters/builder.ts`.
- Menu: `src/lib/builder.ts` loads the builder links; `site-header.tsx`
  merges them into the fixed menu, `site-footer.tsx` adds footer links.
- Search: `src/lib/search.ts` also indexes published builder pages.
- A missing builder address shows the standard "page could not be found"
  screen (with `noindex`); like the news article pages it is sent with HTTP
  200 because the site streams pages (root `loading.tsx`).
