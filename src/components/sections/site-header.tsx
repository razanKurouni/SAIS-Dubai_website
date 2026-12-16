"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Instagram, Search, X, Youtube } from "lucide-react";
import type { SearchResult } from "@/lib/search";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { FacebookBrandIcon, LinkedinBrandIcon } from "@/components/ui/social-icons";
import { SaisWaveMark } from "@/components/ui/sais-wave-mark";
import { useBodyScrollLock } from "@/hooks/use-body-scroll-lock";
import { useScrollThreshold } from "@/hooks/use-scroll-threshold";
import type { Cta, HeaderSettings, LinkField } from "@/types/sanity";
import type { BuilderMenuEntry } from "@/types/builder";
import { BUILDER_MENU_PLACEMENTS } from "@/content/builder-menu";

type SiteHeaderProps = {
  brandHref?: string;
  settings?: HeaderSettings;
  links?: LinkField[];
  variant?: "home" | "solid";
  /** Page Builder (test): extra links merged into the menu groups or added as top-level items. */
  extraMenu?: BuilderMenuEntry[];
};

const fallbackLinks: LinkField[] = [
        { label: "About SAIS", href: "/about-us#about" },
  { label: "Academics", href: "/academics" },
  { label: "Admissions", href: "/admissions" },
  { label: "Community", href: "/our-community" },
  { label: "Contact", href: "/contact-us" },
];

const fallbackHeader: Required<Pick<HeaderSettings, "bookTourButton" | "applyNowButton">> = {
  bookTourButton: { label: "Book a Tour", href: "/admissions/book-a-tour" },
  applyNowButton: { label: "Apply Now", href: "/admissions/applications", variant: "secondary" },
};

type MenuSection = {
  title: string;
  href?: string;
  items?: Array<{ label: string; href?: string; openInNewTab?: boolean }>;
  openInNewTab?: boolean;
};

const socialLinks = [
  { label: "LinkedIn", href: "https://www.linkedin.com/company/sais-dubai/", icon: LinkedinBrandIcon },
  { label: "Facebook", href: "https://www.facebook.com/SAISDubai/", icon: FacebookBrandIcon },
  { label: "YouTube", href: "https://www.youtube.com/@sharjahamericaninternation5133", icon: Youtube },
  { label: "Instagram", href: "https://www.instagram.com/saisdubaicampus/", icon: Instagram },
];

type ExpandedSections = Record<string, boolean>;

function createInitialExpandedSections(): ExpandedSections {
  return {};
}

export function SiteHeader({
  brandHref = "#home",
  settings,
  links = [],
  variant = "home",
  extraMenu,
}: SiteHeaderProps) {
  const isSolid = variant === "solid";
  const isScrolled = useScrollThreshold(18);
  const isScrolledStyleActive = !isSolid && isScrolled;
  const pathname = usePathname();
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchState, setSearchState] = useState<{ query: string; results: SearchResult[] } | null>(null);
  const [expandedSections, setExpandedSections] = useState<ExpandedSections>(createInitialExpandedSections);
  const navLinks = useMemo(() => (links.length > 0 ? links : fallbackLinks), [links]);
  const logo = settings?.logo;
  const scrolledLogo = settings?.scrolledLogo;
  const shouldUseScrolledLogo = !isSolid && (isScrolled || isMobileViewport);
  const fallbackSolidLogo = {
    url: "/sais-logo-lockup-solid.png",
    alt: "Sharjah American International School Dubai",
  };
  const activeLogo =
    isSolid
      ? scrolledLogo?.url
        ? scrolledLogo
        : fallbackSolidLogo
      : shouldUseScrolledLogo
      ? scrolledLogo?.url
        ? scrolledLogo
        : fallbackSolidLogo
      : logo;
  const menuIcon = settings?.menuIcon;
  const bookTourButton = settings?.bookTourButton || fallbackHeader.bookTourButton;
  const applyNowButton = settings?.applyNowButton || fallbackHeader.applyNowButton;
  const baseMenuSections = useMemo(
    () => mergeBuilderMenu(buildMenuSections(navLinks), extraMenu),
    [navLinks, extraMenu],
  );
  const activeSectionTitle = useMemo(
    () => findActiveMenuSection(baseMenuSections, pathname)?.title,
    [baseMenuSections, pathname],
  );
  const menuSections = useMemo(
    () => filterMenuSections(baseMenuSections, searchQuery),
    [baseMenuSections, searchQuery],
  );
  const hasSearchQuery = searchQuery.trim().length > 0;
  const siteSearchQuery = searchQuery.trim().length >= 2 ? searchQuery.trim() : "";
  // The last results stay on screen while the next ones load.
  const searchResults = siteSearchQuery ? (searchState?.results ?? null) : null;
  const isSearching = Boolean(siteSearchQuery) && searchState?.query !== siteSearchQuery;
  useBodyScrollLock(isMenuOpen);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const updateMobileViewport = () => setIsMobileViewport(mediaQuery.matches);

    updateMobileViewport();
    mediaQuery.addEventListener("change", updateMobileViewport);

    return () => mediaQuery.removeEventListener("change", updateMobileViewport);
  }, []);

  // Site search: pages and their sections, from the Studio content, debounced.
  useEffect(() => {
    if (!siteSearchQuery) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(siteSearchQuery)}`, { signal: controller.signal });
        const data = (await response.json()) as { results?: SearchResult[] };
        setSearchState({ query: siteSearchQuery, results: data.results ?? [] });
      } catch {
        if (!controller.signal.aborted) setSearchState({ query: siteSearchQuery, results: [] });
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [siteSearchQuery]);

  const closeMenu = () => {
    setIsMenuOpen(false);
    setSearchQuery("");
    setExpandedSections(createInitialExpandedSections());
  };

  const toggleMenu = () => {
    setIsMenuOpen((current) => {
      const next = !current;

      if (next) {
        setExpandedSections(activeSectionTitle ? { [activeSectionTitle]: true } : {});
      } else {
        setSearchQuery("");
        setExpandedSections(createInitialExpandedSections());
      }

      return next;
    });
  };

  // One section open at a time: opening a section closes the one that was open; tapping the open one closes it.
  const toggleExpandedSection = (sectionTitle: string) => {
    setExpandedSections((current) => (current[sectionTitle] ? {} : { [sectionTitle]: true }));
  };

  return (
    <header className={`site-header site-header--${variant} ${isScrolledStyleActive ? "is-scrolled" : ""}`}>
      <div className="site-header__inner">
        <Link
          href={brandHref}
          className="site-header__brand"
          aria-label="Sharjah American International School Dubai home"
        >
          <Image
            src={activeLogo?.url || "/sais-logo-lockup.png"}
            alt={activeLogo?.alt || "Sharjah American International School Dubai"}
            width={481}
            height={109}
            priority
            className="site-header__logo"
          />
          {!isSolid ? (
            <Image
              src={scrolledLogo?.url || fallbackSolidLogo.url}
              alt=""
              aria-hidden="true"
              width={481}
              height={109}
              loading="eager"
              className="site-header__logo-preload"
            />
          ) : null}
        </Link>

        <nav className="site-header__nav" aria-label="Primary navigation">
          <HeaderAction cta={bookTourButton} fallbackLabel="Book a Tour" fallbackHref="#tour" />
          <HeaderAction cta={applyNowButton} fallbackLabel="Apply Now" fallbackHref="#apply" />
          <IconLink href="https://saisd.ppnv1.mograsys.com" label="Parent portal" />
          <MenuButton icon={menuIcon} isOpen={isMenuOpen} onClick={toggleMenu} />
        </nav>

        <div className="site-header__mobile-actions">
          <MenuButton icon={menuIcon} isOpen={isMenuOpen} onClick={toggleMenu} />
        </div>
      </div>

      <div
        className={`sais-menu-panel ${isMenuOpen ? "is-open" : ""}`}
        aria-hidden={!isMenuOpen}
        inert={!isMenuOpen}
      >
        <button
          type="button"
          aria-label="Close menu"
          className="sais-menu-panel__scrim"
          onClick={closeMenu}
        />

        <aside className="sais-menu-drawer">
          <div className="sais-menu-drawer__inner">
            <div className="sais-menu-drawer__top">
              <div className="sais-menu-drawer__actions">
                <HeaderAction cta={bookTourButton} fallbackLabel="Book a Tour" fallbackHref="#tour" />
                <HeaderAction cta={applyNowButton} fallbackLabel="Apply Now" fallbackHref="#apply" />

                <IconLink href="https://saisd.ppnv1.mograsys.com" label="Parent portal" />
                <MenuButton
                  icon={menuIcon}
                  isOpen={isMenuOpen}
                  onClick={closeMenu}
                />
              </div>

              <form
                className="sais-menu-search"
                aria-label="Search site"
                onSubmit={(event) => {
                  event.preventDefault();
                  const first = searchResults?.[0];
                  if (first) window.location.assign(first.href);
                }}
              >
                <span className="sr-only">Search</span>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search pages and sections"
                />
                <button type="submit" className="sais-menu-search__icon" aria-label="Search menu">
                  <Search size={20} strokeWidth={2.2} />
                </button>
              </form>
            </div>

            <div className="sais-menu-drawer__sections">
              {hasSearchQuery ? (
                <div className="sais-menu-results" aria-live="polite">
                  {isSearching && !searchResults ? (
                    <p className="sais-menu-results__status">Searching…</p>
                  ) : null}
                  {searchResults && searchResults.length === 0 && !isSearching ? (
                    <p className="sais-menu-results__status">No results for “{searchQuery.trim()}”</p>
                  ) : null}
                  {searchResults?.map((result) => (
                    <a key={result.id} href={result.href} className="sais-menu-result" onClick={closeMenu}>
                      <span className="sais-menu-result__page">{result.page}</span>
                      <span className="sais-menu-result__title">{result.section}</span>
                      {result.snippet ? <span className="sais-menu-result__snippet">{result.snippet}</span> : null}
                    </a>
                  ))}
                </div>
              ) : null}
              {menuSections.map((section, sectionIndex) => {
                const sectionIsExpanded =
                  hasSearchQuery || (expandedSections[section.title] ?? false);
                const sectionStyle = {
                  "--sais-menu-section-delay": `${60 + sectionIndex * 50}ms`,
                } as CSSProperties;

                return (
                  <div
                    key={section.title}
                    className="sais-menu-section"
                    style={sectionStyle}
                  >
                    {section.items?.length ? (
                      <button
                        type="button"
                        className="sais-menu-section__head sais-menu-section__head--button"
                        onClick={() => !hasSearchQuery && toggleExpandedSection(section.title)}
                        aria-expanded={sectionIsExpanded}
                      >
                        <span className="sais-menu-section__title">{section.title}</span>
                        <span
                          className={`sais-menu-section__toggle ${
                            sectionIsExpanded ? "is-open" : ""
                          }`}
                          aria-hidden="true"
                        >
                          <DrawerWaveAccent />
                        </span>
                      </button>
                    ) : (
                      <div className="sais-menu-section__head">
                        <Link
                          href={section.href || "#"}
                          className="sais-menu-section__title"
                          target={section.openInNewTab ? "_blank" : undefined}
                          rel={section.openInNewTab ? "noreferrer" : undefined}
                          onClick={closeMenu}
                        >
                          {section.title}
                        </Link>
                      </div>
                    )}

                    {section.items?.length ? (
                      <div
                        className={`sais-menu-section__items ${
                          sectionIsExpanded ? "is-open" : ""
                        }`}
                        aria-hidden={!sectionIsExpanded}
                      >
                        <div className="sais-menu-section__items-inner">
                          {section.items.map((item) => {
                            const isActive = isMenuHrefActive(pathname, item.href);

                            return (
                              <Link
                                key={`${section.title}-${item.label}`}
                                href={item.href || "#"}
                                target={item.openInNewTab ? "_blank" : undefined}
                                rel={item.openInNewTab ? "noreferrer" : undefined}
                                className={`sais-menu-subitem${isActive ? " is-active" : ""}`}
                                aria-current={isActive ? "page" : undefined}
                                onClick={closeMenu}
                              >
                                <MenuSubitemAccent />
                                <span>{item.label}</span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <div className="sais-menu-drawer__footer">
              <div className="sais-menu-drawer__socials">
                {socialLinks.map(({ label, href, icon: Icon }) => (
                  <Link
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="sais-menu-social"
                  >
                    <Icon size={20} strokeWidth={2.15} />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </header>
  );
}

function buildMenuSections(links: LinkField[]): MenuSection[] {
  const mapHref = (label: string, fallback: string) => {
    const href = links.find((link) => link.label.trim().toLowerCase() === label.trim().toLowerCase())?.href;

    if (label === "About" && (!href || href === "#about")) {
      return "/about-us#about";
    }

    if (label === "Academics" && (!href || href === "#academics")) {
      return "/academics";
    }

    if (label === "Admissions" && (!href || href === "#admissions")) {
      return "/admissions";
    }

    if (label === "Contact" && (!href || href === "#contact")) {
      return "/contact-us";
    }

    if (label === "Community" && (!href || href === "#community")) {
      return "/our-community";
    }

    return href || fallback;
  };

  return [
    {
      title: "About",
      href: mapHref("About", "/about-us"),
      items: [
        { label: "About SAIS", href: "/about-us" },
        { label: "Our Team", href: "/about-us/our-team" },
      ],
    },
    {
      title: "Academics",
      href: mapHref("Academics", "/academics"),
      items: [
        { label: "Overview", href: "/academics" },
        { label: "Kindergarten", href: "/academics/kindergarten" },
        { label: "Elementary", href: "/academics/elementary" },
        { label: "Middle School", href: "/academics/middle-school" },
        { label: "High School", href: "/academics/high-school" },
      ],
    },
    {
      title: "Our Community",
      href: mapHref("Community", "/our-community"),
      items: [
        { label: "Our Community", href: "/our-community" },
        { label: "Our Campus", href: "/our-campus" },
        { label: "Student & Staff Well-being", href: "/student-staff-wellbeing" },
        { label: "Student Inclusion", href: "/student-inclusion" },
        { label: "Parent Involvement", href: "/parent-involvement" },
        { label: "School Calendar", href: "/school-calendar" },
        { label: "School Policies", href: "/school-policies" },
        { label: "Health & Safety", href: "/health-safety" },
        { label: "Food Services & Nutrition", href: "/food-services-nutrition" },
        { label: "Medical Services", href: "/medical-services" },
        { label: "School Supplies & Uniform", href: "/school-supplies-uniform" },
        { label: "Transportation Safety Guidelines", href: "/transportation-safety-guidelines" },
      ],
    },
    {
      title: "Student Life",
      href: "/student-life",
      items: [
        { label: "Student Life", href: "/student-life" },
        { label: "Student Programs", href: "/student-programs" },
        { label: "Extra Curricular Activities", href: "/extra-curricular-activities" },
      ],
    },
    {
      title: "Admissions",
      href: mapHref("Admissions", "/admissions"),
      items: [
        { label: "Introduction", href: "/admissions" },
        { label: "Applications", href: "/admissions/applications" },
        { label: "Book a Tour", href: "/admissions/book-a-tour" },
        { label: "FAQ's", href: "/admissions/faqs" },
        { label: "Fees", href: "/admissions/fees" },
        { label: "Withdrawal", href: "/admissions/withdrawal" },
      ],
    },
    { title: "News & Events", href: "/news-events" },
    { title: "Contact Us", href: mapHref("Contact", "/contact-us") },
    { title: "Careers", href: "/careers" },
  ];
}

/**
 * Page Builder (test): adds the builder menu links to the fixed menu. A link
 * goes at the end of its group, or becomes a top-level item before
 * "News & Events" or at the end. Without builder links the menu is unchanged.
 */
function mergeBuilderMenu(sections: MenuSection[], extraMenu?: BuilderMenuEntry[]): MenuSection[] {
  if (!extraMenu?.length) return sections;

  const merged = sections.map((section) => ({ ...section, items: section.items ? [...section.items] : undefined }));
  const beforeNews: MenuSection[] = [];
  const atEnd: MenuSection[] = [];
  const usedTitles = new Set(merged.map((section) => section.title));

  for (const entry of extraMenu) {
    const group = BUILDER_MENU_PLACEMENTS.find((placement) => placement.value === entry.placement)?.group;
    const groupSection = group ? merged.find((section) => section.title === group) : undefined;

    if (groupSection?.items) {
      groupSection.items.push({ label: entry.label, href: entry.href, openInNewTab: entry.openInNewTab });
      continue;
    }

    // Top-level titles are used as keys, so a repeated title is skipped.
    if (usedTitles.has(entry.label)) continue;
    usedTitles.add(entry.label);
    const item: MenuSection = { title: entry.label, href: entry.href, openInNewTab: entry.openInNewTab };
    (entry.placement === "top-end" ? atEnd : beforeNews).push(item);
  }

  const newsIndex = merged.findIndex((section) => section.title === "News & Events");
  const insertAt = newsIndex >= 0 ? newsIndex : merged.length;
  return [...merged.slice(0, insertAt), ...beforeNews, ...merged.slice(insertAt), ...atEnd];
}

function filterMenuSections(sections: MenuSection[], query: string) {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return sections;
  }

  return sections
    .map((section) => {
      const sectionMatch = section.title.toLowerCase().includes(normalizedQuery);
      const matchingItems = section.items?.filter((item) => item.label.toLowerCase().includes(normalizedQuery));

      if (sectionMatch) {
        return section;
      }

      if (matchingItems?.length) {
        return { ...section, items: matchingItems };
      }

      return null;
    })
    .filter((section): section is MenuSection => section !== null);
}

function normalizeMenuPath(href?: string) {
  if (!href || href.startsWith("http") || href.startsWith("#")) return "";

  const path = href.split(/[?#]/)[0] || "/";
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

function isMenuHrefActive(pathname: string, href?: string) {
  const itemPath = normalizeMenuPath(href);
  const currentPath = normalizeMenuPath(pathname);
  return Boolean(itemPath && currentPath === itemPath);
}

function findActiveMenuSection(sections: MenuSection[], pathname: string) {
  const currentPath = normalizeMenuPath(pathname);
  if (!currentPath) return undefined;

  return sections.find((section) =>
    section.items?.some((item) => {
      const itemPath = normalizeMenuPath(item.href);
      return Boolean(
        itemPath &&
          (currentPath === itemPath || (itemPath !== "/" && currentPath.startsWith(`${itemPath}/`))),
      );
    }),
  );
}

function DrawerWaveAccent() {
  return (
    <svg viewBox="0 0 27.941 7.626" aria-hidden="true">
      <g transform="translate(0 7.626) rotate(-90)">
        <path
          d="M-30.9-174.393h-2.99c3.143-3.274 4.081-7.32 2.561-11.282a37.064 37.064 0 0 0-1.76-3.732 24.589 24.589 0 0 1-2.253-5.332c-.55-2.249-.518-5.39 1.172-7.6h2.757c-1.815 2.092-1.9 5.3-1.27 7.862a25.4 25.4 0 0 0 2.345 5.58 36.368 36.368 0 0 1 1.71 3.619c1.778 4.636-.868 9.014-2.272 10.881"
          transform="translate(35.656 202.334)"
          fill="#d97252"
        />
      </g>
    </svg>
  );
}

function MenuSubitemAccent() {
  return (
    <svg viewBox="0 0 25.679 7.009" aria-hidden="true">
      <g transform="translate(0 7.009) rotate(-90)">
        <path
          d="M-31.282-176.655h-2.748a9.529 9.529 0 0 0 2.353-10.368 34.061 34.061 0 0 0-1.617-3.43 22.6 22.6 0 0 1-2.071-4.9c-.506-2.067-.476-4.954 1.077-6.981h2.534c-1.668 1.922-1.744 4.868-1.167 7.225a23.347 23.347 0 0 0 2.156 5.128 33.424 33.424 0 0 1 1.571 3.326c1.634 4.261-.8 8.284-2.088 10"
          transform="translate(35.656 202.334)"
          fill="currentColor"
        />
      </g>
    </svg>
  );
}

function HeaderAction({
  cta,
  fallbackLabel,
  fallbackHref,
  fill = false,
}: {
  cta?: Cta;
  fallbackLabel: string;
  fallbackHref: string;
  fill?: boolean;
}) {
  const label = cta?.label || fallbackLabel;
  const normalizedLabel = label.trim().toLowerCase();
  const href = normalizedLabel.includes("book") && normalizedLabel.includes("tour")
    ? "/admissions/book-a-tour"
    : normalizedLabel.includes("apply")
      ? "/admissions/applications"
      : cta?.href || fallbackHref;
  const tone = getActionTone(cta?.variant);
  const newTabProps = cta?.openInNewTab
    ? { target: "_blank", rel: "noreferrer" }
    : {};

  return (
    <Link
      href={href}
      {...newTabProps}
      className={`header-action header-action--${tone} ${
        fill ? "is-fill" : ""
      }`}
    >
      <span>{label}</span>
      <span className="header-action__icon">
        <ArrowRight size={17} strokeWidth={3} />
      </span>
    </Link>
  );
}

function getActionTone(variant?: Cta["variant"]) {
  if (variant === "secondary") {
    return "teal";
  }

  if (variant === "ghost") {
    return "orange";
  }

  return "blue";
}

function IconLink({ href, label }: { href: string; label: string }) {
  const externalProps = href.startsWith("http")
    ? { target: "_blank", rel: "noreferrer" }
    : {};

  return (
    <Link
      href={href}
      {...externalProps}
      aria-label={label}
      className="header-icon-link"
    >
      <Image
        src="/parent-portal-graduation-cap.webp"
        alt=""
        width={30}
        height={30}
        className="header-icon-link__image"
      />
    </Link>
  );
}

function MenuButton({
  icon,
  isOpen,
  onClick,
}: {
  icon?: HeaderSettings["menuIcon"];
  isOpen: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={isOpen ? "Close menu" : "Open menu"}
      aria-expanded={isOpen}
      onClick={onClick}
      className={`sais-menu-button ${isOpen ? "is-open" : ""}`}
    >
      <span className="sr-only">{isOpen ? "Close menu" : "Open menu"}</span>
      {icon?.url ? (
        <Image
          src={icon.url}
          alt=""
          width={42}
          height={46}
          className="sais-menu-button__image-icon"
        />
      ) : (
        <SaisWaveMark active={isOpen} />
      )}
      <X className="sais-menu-button__close" size={25} strokeWidth={2.4} />
    </button>
  );
}
