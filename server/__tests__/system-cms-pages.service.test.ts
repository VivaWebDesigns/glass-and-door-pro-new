import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  GLASS_PRIMARY_SERVICE_AREA_NAMES,
  GLASS_PRIMARY_SERVICE_AREAS,
} from "@shared/glass-service-areas";
import { getCmsSlugForPublicPath } from "@shared/glass-seo";
import { GLASS_CTA_HOURS_LINE } from "@shared/glass-quote-cta";
import { getGlassLocationSearchCopy } from "@shared/glass-location-search";
import { GLASS_SERVICE_HEROES, getGlassServiceHeroCtaProps } from "@shared/glass-service-heroes";

const mockGetPageBySlug = vi.fn();
const mockGetAllPages = vi.fn();
const mockCreatePage = vi.fn();
const mockUpdatePage = vi.fn();

vi.mock("../storage", () => ({
  storage: {
    cmsPages: {
      getAllPages: mockGetAllPages,
      getPageBySlug: mockGetPageBySlug,
      createPage: mockCreatePage,
      updatePage: mockUpdatePage,
    },
  },
}));

vi.mock("../utils/logger", () => ({
  logger: {
    app: {
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
    },
  },
}));

describe("ensureSystemCmsPages", () => {
  it("stores the approved homepage heading once and preserves later CMS edits", async () => {
    const page = {
      id: "home-heading",
      slug: "home",
      updatedBy: "editor",
      content: {
        blocks: [
          {
            id: "hero",
            type: "hero",
            props: { variant: "glass-home", heading: "Legacy hidden heading" },
          },
        ],
      },
    };
    mockGetAllPages.mockResolvedValue([page]);
    mockGetPageBySlug.mockResolvedValue({ content: { blocks: [] } });
    const { ensureSystemCmsPages } = await import("../services/system-cms-pages.service");
    await ensureSystemCmsPages();
    const migrated = mockUpdatePage.mock.calls.find(([id]) => id === page.id)![1].content;
    expect(migrated.blocks[0].props).toMatchObject({
      locationHeading: "Greater Charlotte",
      heading: "Windows, Doors &",
      accentHeading: "Frameless Showers",
    });
    expect(migrated._system.homeHeroCmsHeading2026).toBe(true);

    const editedProps = {
      ...migrated.blocks[0].props,
      locationHeading: "Charlotte & Beyond",
      heading: "Custom Windows & Doors",
      accentHeading: "Custom Showers",
    };
    const edited = {
      ...migrated,
      blocks: [{ ...migrated.blocks[0], props: editedProps }, ...migrated.blocks.slice(1)],
    };
    mockUpdatePage.mockClear();
    mockGetAllPages.mockResolvedValue([{ ...page, content: edited }]);
    await ensureSystemCmsPages();
    const next = mockUpdatePage.mock.calls.find(([id]) => id === page.id)?.[1].content ?? edited;
    expect(next.blocks[0].props).toEqual(editedProps);
  });

  it.each([
    [
      "services-commercial-storefront-glass-installation",
      "Commercial Storefront Glass Systems We Install",
      "charlotte-storefront-entry-project",
      "commercial-storefront-glass-installation.webp",
    ],
    [
      "services-commercial-door-installation",
      "Commercial Doors We Install",
      "commercial-glass-entry-doors-project",
      "02.webp",
    ],
  ])(
    "places the approved project and metadata once on %s",
    async (slug, title, projectId, filename) => {
      const intro = {
        id: "intro",
        type: "rich-text",
        props: { content: "<p>Keep the full introduction and its links.</p>" },
      };
      const details = { id: "details", type: "cards-grid", props: { title, cards: [] } };
      const legacyProject = {
        id: "charlotte-storefront-entry-project",
        type: "text-image",
        props: { title: "Glass Storefront Entry Installation in Charlotte" },
      };
      const page = {
        id: "installation",
        slug,
        updatedBy: "editor",
        content: {
          _system: { charlotteStorefrontProject2026: true, relatedServicesRestored2026: true },
          blocks:
            slug === "services-commercial-door-installation"
              ? [intro, legacyProject, details]
              : [intro, details],
        },
      };
      mockGetAllPages.mockResolvedValue([page]);
      mockGetPageBySlug.mockResolvedValue(null);
      const { ensureSystemCmsPages } = await import("../services/system-cms-pages.service");
      const { getGlassServiceSeoOverride } = await import("@shared/glass-seo");
      await ensureSystemCmsPages();
      const update = mockUpdatePage.mock.calls.find(([id]) => id === page.id)?.[1];
      expect(update.content.blocks.map((block: { id: string }) => block.id)).toEqual([
        "intro",
        projectId,
        "details",
      ]);
      if (slug === "services-commercial-door-installation") {
        expect(update.content.blocks[1].props.variant).toBe("featured-project");
        expect(update.content.blocks[1].props.heading).toContain("South End");
        expect(update.content.blocks[1].props.solutionCards).toHaveLength(3);
        expect(update.content.blocks[1].props.specs).toHaveLength(5);
        expect(update.content._system.commercialEntryDoorsStory2026).toBe(true);
      }
      expect(update.content.blocks[0]).toEqual(intro);
      expect(update.content.blocks[2]).toEqual(details);
      expect(update.content.blocks[1].props.imageUrl).toBe(
        `/images/glass-door-pro/gallery/commercial-glass/${filename}`,
      );
      expect(update.ogImageUrl).toBe(update.content.blocks[1].props.imageUrl);
      expect(update.seoTitle).toBe(getGlassServiceSeoOverride(slug)?.title);
      expect(update.seoDescription).toBe(getGlassServiceSeoOverride(slug)?.description);
      expect(update.updatedBy).toBe("editor");

      update.content.blocks[1].props.body = "<p>A later approved CMS edit.</p>";
      mockUpdatePage.mockClear();
      mockGetAllPages.mockResolvedValue([{ ...page, ...update }]);
      await ensureSystemCmsPages();
      expect(
        mockUpdatePage.mock.calls.some(
          ([id, changes]) => id === page.id && (changes.content || changes.ogImageUrl),
        ),
      ).toBe(false);
    },
  );

  it("adds the SouthPark feature before the shower gallery once and preserves later CMS edits", async () => {
    const content = {
      _system: {
        relatedServicesRestored2026: true,
        serviceHeroCallFirst2026: true,
        serviceHeroLocation2026: true,
        callFirstButtons2026: true,
      },
      blocks: [
        { id: "intro", type: "rich-text", props: { content: "<p>Keep the introduction.</p>" } },
        {
          id: "gallery",
          type: "image-grid",
          props: { title: "Our Frameless Shower Work", images: [] },
        },
      ],
    };
    mockGetAllPages.mockResolvedValue([
      { id: "showers", slug: "services-frameless-showers", content, updatedBy: "editor" },
    ]);
    mockGetPageBySlug.mockResolvedValue(null);
    const { ensureSystemCmsPages } = await import("../services/system-cms-pages.service");
    await ensureSystemCmsPages();
    const update = mockUpdatePage.mock.calls.find(([id]) => id === "showers")?.[1];
    expect(update.content.blocks.map((block: { id: string }) => block.id)).toEqual([
      "intro",
      "southpark-shower-project",
      "gallery",
    ]);
    expect(update.content.blocks[0]).toEqual(content.blocks[0]);
    expect(update.content.blocks[2]).toEqual(content.blocks[1]);
    expect(update.content.blocks[1].props.imageUrl).toContain(
      "southpark-half-wall-shower-2026.png",
    );

    mockUpdatePage.mockClear();
    mockGetAllPages.mockResolvedValue([
      {
        id: "showers",
        slug: "services-frameless-showers",
        updatedBy: "editor",
        content: {
          ...content,
          blocks: [
            content.blocks[0],
            {
              id: "southpark-shower-project",
              type: "text-image",
              props: {
                variant: "featured-project",
                heading: "A frameless shower installation in SouthPark",
                body: "<p>Old short copy.</p>",
              },
            },
            content.blocks[1],
          ],
          _system: { ...content._system, southparkProject2026: true },
        },
      },
    ]);
    await ensureSystemCmsPages();
    const storyUpdate = mockUpdatePage.mock.calls.find(([id]) => id === "showers")?.[1];
    expect(storyUpdate.content.blocks[1].props.heading).toContain("Foxcroft");
    expect(storyUpdate.content.blocks[1].props.solutionCards).toHaveLength(3);
    expect(storyUpdate.content.blocks[1].props.specs).toHaveLength(5);
    expect(storyUpdate.content._system.southparkProjectEditorialLayout2026).toBe(true);

    mockUpdatePage.mockClear();
    mockGetAllPages.mockResolvedValue([
      {
        id: "showers",
        slug: "services-frameless-showers",
        updatedBy: "editor",
        content: { ...content, _system: { ...content._system, southparkProject2026: true } },
      },
    ]);
    await ensureSystemCmsPages();
    expect(
      mockUpdatePage.mock.calls.some(([id, changes]) => id === "showers" && changes.content),
    ).toBe(false);
  });

  it("updates all location CMS records once without replacing their other blocks", async () => {
    const pages = GLASS_PRIMARY_SERVICE_AREAS.map(({ href }) => {
      const slug = getCmsSlugForPublicPath(href);
      return {
        id: slug,
        slug,
        seoTitle: "Glass and Door Services",
        seoDescription: "Old description",
        updatedBy: "editor",
        content: {
          blocks: [
            { id: "hero", type: "hero", props: { heading: "Glass & Door Services" } },
            { id: "intro", type: "rich-text", props: { content: "<p>Keep this local copy.</p>" } },
            { id: "services", type: "cards-grid", props: { title: "Existing services" } },
          ],
        },
      };
    });
    mockGetAllPages.mockResolvedValue(pages);
    mockGetPageBySlug.mockResolvedValue(null);

    const { ensureSystemCmsPages } = await import("../services/system-cms-pages.service");
    await ensureSystemCmsPages();

    expect(mockUpdatePage).toHaveBeenCalledTimes(11);
    for (const page of pages) {
      const update = mockUpdatePage.mock.calls.find(([id]) => id === page.id)?.[1];
      const copy = getGlassLocationSearchCopy(page.slug);
      expect(update).toMatchObject({
        seoTitle: copy?.title,
        seoDescription: copy?.description,
        updatedBy: "editor",
        content: {
          _system: { showerSearchPositioning2026: true, locationHero2026: true },
          blocks: [
            {
              props: {
                heading: "Glass Shower Door Installation",
                locationHeading: `Frameless Showers · ${copy?.place}`,
              },
            },
            { props: { content: expect.stringContaining("<p>Keep this local copy.</p>") } },
            { props: { title: "Existing services" } },
          ],
        },
      });
    }
  });

  it("renames a deployed location H1 without changing its other hero fields", async () => {
    mockGetAllPages.mockResolvedValue([
      {
        id: "weddington",
        slug: "service-areas-weddington",
        seoTitle: "Glass Shower Door Installation in Weddington, NC",
        seoDescription:
          "Custom glass shower door installation in Weddington, NC. Doug personally measures and installs every door. Call (704) 771-6111 for a free quote.",
        content: {
          _system: {
            showerSearchPositioning2026: true,
            weddingtonHero2026: true,
            weddingtonHeroCopy2026: true,
            locationHero2026: true,
          },
          blocks: [
            {
              id: "hero",
              type: "hero",
              props: {
                heading: "Glass Shower Door Installer",
                locationHeading: "Frameless Showers · Weddington, NC",
                subheading: getGlassLocationSearchCopy("service-areas-weddington")?.subheading,
                backgroundImageUrl: "/keep.webp",
              },
            },
          ],
        },
      },
    ]);
    mockGetPageBySlug.mockResolvedValue(null);
    const { ensureSystemCmsPages } = await import("../services/system-cms-pages.service");
    await ensureSystemCmsPages();
    const update = mockUpdatePage.mock.calls.find(([id]) => id === "weddington")?.[1];
    expect(update.seoDescription).toBe(
      getGlassLocationSearchCopy("service-areas-weddington")?.description,
    );
    expect(update.seoTitle).toBe("Frameless Glass Shower Door Installer in Weddington");
    expect(update.content).toMatchObject({
      _system: { weddingtonHero2026: true, weddingtonHeroCopy2026: true, locationHero2026: true },
      blocks: [
        {
          props: {
            heading: "Glass Shower Door Installation",
            locationHeading: "Frameless Showers · Weddington, NC",
            subheading:
              "<p>Custom frameless shower doors and enclosures, measured and fitted to your bathroom. Serving Weddington homeowners with 15+ years of installation experience.</p>",
            backgroundImageUrl: "/keep.webp",
          },
        },
      ],
    });
  });

  it("rebuilds the Waxhaw page around shower doors once", async () => {
    const waxhawBlocks = [
      { id: "hero", type: "hero", props: { heading: "Glass Shower Door Installer in Waxhaw, NC" } },
      { id: "intro", type: "rich-text", props: { title: "Your Glass and Door Company in Waxhaw" } },
      {
        id: "why",
        type: "cards-grid",
        props: { title: "Why Waxhaw Homeowners Choose Glass & Door Pro", cards: [] },
      },
      { id: "services", type: "cards-grid", props: { title: "Our Services in Waxhaw, NC" } },
      { id: "faq", type: "faq", props: { title: "Frequently Asked Questions — Waxhaw, NC" } },
      { id: "cta", type: "cta", props: { heading: "Ready to Get Started in Waxhaw?" } },
    ];
    mockGetAllPages.mockResolvedValue([
      {
        id: "waxhaw-id",
        slug: "service-areas-waxhaw",
        seoTitle: "Glass Shower Door Installation in Waxhaw, NC",
        seoDescription: getGlassLocationSearchCopy("service-areas-waxhaw")?.description,
        updatedBy: "editor",
        content: {
          _system: { showerSearchPositioning2026: true, locationHero2026: true },
          blocks: waxhawBlocks,
        },
      },
      {
        id: "waxhaw-applied-id",
        slug: "service-areas-waxhaw",
        seoTitle: "Glass Shower Door Installation in Waxhaw, NC",
        seoDescription: getGlassLocationSearchCopy("service-areas-waxhaw")?.description,
        updatedBy: "editor",
        content: {
          _system: {
            showerSearchPositioning2026: true,
            locationHero2026: true,
            waxhawShowerPage2026: true,
          },
          blocks: waxhawBlocks,
        },
      },
    ]);
    mockGetPageBySlug.mockResolvedValue(null);

    const { ensureSystemCmsPages } = await import("../services/system-cms-pages.service");
    await ensureSystemCmsPages();

    const update = mockUpdatePage.mock.calls.find(([id]) => id === "waxhaw-id")?.[1];
    expect(update?.content._system).toMatchObject({
      showerSearchPositioning2026: true,
      locationHero2026: true,
      cityShowerPage2026: true,
      cityLandmarks2026: true,
      cityLandmarksRevised2026: true,
    });
    expect(update?.seoKeywords).toContain("glass shower door installation Waxhaw NC");
    expect(update?.content.blocks.map((block: { id: string }) => block.id)).toEqual([
      "hero",
      "intro",
      "waxhaw-shower-door-styles",
      "waxhaw-shower-door-options",
      "waxhaw-shower-door-process",
      "why",
      "faq",
      "cta",
    ]);

    const appliedUpdate = mockUpdatePage.mock.calls.find(([id]) => id === "waxhaw-applied-id")?.[1];
    expect(appliedUpdate?.content?.blocks?.[1]?.props?.title).not.toBe(
      "Custom Glass Shower Doors in Waxhaw, NC",
    );
  });

  it("applies the approved service hero copy and call-first CTAs once", async () => {
    mockGetAllPages.mockResolvedValue([
      {
        id: "frameless-id",
        slug: "services-frameless-showers",
        seoTitle: "Frameless Shower Doors Charlotte NC | Glass & Door Pro",
        seoDescription: "Frameless description",
        updatedBy: "editor",
        content: {
          _system: { relatedServicesRestored2026: true },
          blocks: [
            {
              id: "hero",
              type: "hero",
              props: {
                heading: "Frameless Glass Shower Doors in Charlotte, Monroe & Surrounding NC",
                subheading: "<p>Admin-edited copy.</p>",
                ctaText: "Request a Free Quote",
                backgroundImageUrl: "/keep.webp",
              },
            },
            { id: "intro", type: "rich-text", props: { content: "<p>Keep this copy.</p>" } },
          ],
        },
      },
      {
        id: "already-applied-id",
        slug: "services-commercial-window-replacement",
        seoTitle: "Apartment & Multi-Family Window Replacement in Charlotte, NC",
        seoDescription: "Multi-family description",
        updatedBy: "editor",
        content: {
          _system: {
            serviceHeroCallFirst2026: true,
            serviceHeroLocation2026: true,
            callFirstButtons2026: true,
            relatedServicesRestored2026: true,
          },
          blocks: [{ id: "hero", type: "hero", props: { subheading: "<p>Later edit.</p>" } }],
        },
      },
    ]);
    mockGetPageBySlug.mockResolvedValue(null);

    const { ensureSystemCmsPages } = await import("../services/system-cms-pages.service");
    await ensureSystemCmsPages();

    const alreadyApplied = mockUpdatePage.mock.calls.find(([id]) => id === "already-applied-id");
    expect(alreadyApplied?.[1]?.content).toBeUndefined();
    const update = mockUpdatePage.mock.calls.find(([id]) => id === "frameless-id")?.[1];
    expect(update.content._system).toEqual({
      relatedServicesRestored2026: true,
      serviceHeroCallFirst2026: true,
      serviceHeroLocation2026: true,
      callFirstButtons2026: true,
      framelessGlassEnclosureHero2026: true,
    });
    expect(update.content.blocks[0].props).toEqual({
      heading: "Custom Frameless Glass Shower Door Installation",
      locationHeading: "Greater Charlotte",
      subheading: `<p>${GLASS_SERVICE_HEROES["services-frameless-showers"].subheading}</p>`,
      backgroundImageUrl: "/keep.webp",
      ...getGlassServiceHeroCtaProps("Get a Free Quote"),
    });
    expect(update.content.blocks[0].props.ctaText).toBe("Call (704) 771-6111");
    expect(update.content.blocks[1]).toEqual({
      id: "intro",
      type: "rich-text",
      props: { content: "<p>Keep this copy.</p>" },
    });
  });

  it.each([
    [
      "<p>Entry, patio, and storm doors installed for a secure fit and reliable weather protection.</p>",
      true,
    ],
    ["<p>Custom editor description.</p>", false],
  ])(
    "refreshes deployed hero descriptions while preserving editor copy: %s",
    async (subheading, refresh) => {
      mockGetAllPages.mockResolvedValue([
        {
          id: "door-copy",
          slug: "services-door-installation",
          content: {
            _system: {
              serviceHeroLocation2026: true,
              serviceHeroCallFirst2026: true,
              callFirstButtons2026: true,
            },
            blocks: [
              {
                id: "hero",
                type: "hero",
                props: { heading: "Keep title", backgroundImageUrl: "/keep.webp", subheading },
              },
            ],
          },
        },
      ]);
      mockGetPageBySlug.mockResolvedValue(null);
      const { ensureSystemCmsPages } = await import("../services/system-cms-pages.service");
      await ensureSystemCmsPages();
      const update = mockUpdatePage.mock.calls.find(([id]) => id === "door-copy")?.[1];
      if (refresh) {
        expect(update.content.blocks[0].props).toEqual({
          heading: "Keep title",
          backgroundImageUrl: "/keep.webp",
          subheading: `<p>${GLASS_SERVICE_HEROES["services-door-installation"].subheading}</p>`,
        });
      } else {
        expect(update?.content?.blocks[0].props.subheading ?? subheading).toBe(subheading);
      }
    },
  );

  it("corrects stale location copy and puts call buttons first once", async () => {
    mockGetAllPages.mockResolvedValue([
      {
        id: "pineville-id",
        slug: "service-areas-pineville",
        seoTitle: "Glass Shower Door Installation in Pineville, NC",
        seoDescription: "Pineville description",
        updatedBy: "editor",
        content: {
          _system: { showerSearchPositioning2026: true, locationHero2026: true },
          blocks: [
            {
              id: "hero",
              type: "hero",
              props: {
                backgroundImageAlt: "Glass and door service area in Pineville, North Carolina",
                ctaText: "Request a Free Quote",
                ctaAction: "form-modal",
                ctaSecondaryText: "Call (704) 771-6111",
                ctaSecondaryAction: "custom-link",
                ctaSecondaryLink: "tel:+17047716111",
              },
            },
            {
              id: "faq",
              type: "faq",
              props: {
                items: [{ question: "Do you serve Pineville from Monroe — isn't that far?" }],
              },
            },
          ],
        },
      },
      {
        id: "edited-order-id",
        slug: "service-areas-matthews",
        seoTitle: "Glass Shower Door Installation in Matthews, NC",
        seoDescription: "Matthews description",
        updatedBy: "editor",
        content: {
          _system: {
            showerSearchPositioning2026: true,
            locationHero2026: true,
            callFirstButtons2026: true,
          },
          blocks: [
            {
              id: "hero",
              type: "hero",
              props: {
                backgroundImageAlt: "Glass Shower Door Installer in Matthews, NC",
                ctaText: "Request a Free Quote",
                ctaSecondaryText: "Call (704) 771-6111",
                ctaSecondaryLink: "tel:+17047716111",
              },
            },
          ],
        },
      },
    ]);
    mockGetPageBySlug.mockResolvedValue(null);

    const { ensureSystemCmsPages } = await import("../services/system-cms-pages.service");
    await ensureSystemCmsPages();

    // The admin's button order is kept; only the quote label is unified.
    const editedOrder = mockUpdatePage.mock.calls.find(([id]) => id === "edited-order-id")?.[1];
    expect(editedOrder.content.blocks[0].props).toMatchObject({
      ctaText: "Get a Free Quote",
      ctaSecondaryText: "Call (704) 771-6111",
    });
    const update = mockUpdatePage.mock.calls.find(([id]) => id === "pineville-id")?.[1];
    expect(update.content._system).toEqual({
      showerSearchPositioning2026: true,
      locationHero2026: true,
      callFirstButtons2026: true,
      quoteCtaRefresh2026: true,
    });
    expect(update.content.blocks[0].props).toEqual({
      backgroundImageAlt: "Glass Shower Door Installer in Pineville, NC",
      ctaText: "Call (704) 771-6111",
      ctaAction: "custom-link",
      ctaLink: "tel:+17047716111",
      ctaSecondaryText: "Get a Free Quote",
      ctaSecondaryAction: "form-modal",
    });
    expect(update.content.blocks[1].props.items[0].question).toBe(
      "Do you serve Pineville from Charlotte?",
    );
  });

  it.each(["rich-text", "text-image"])(
    "uses Doug's family photo for %s Meet Doug Adams sections on location pages",
    async (type) => {
      mockGetAllPages.mockResolvedValue([
        {
          id: "matthews-id",
          slug: "service-areas-matthews",
          seoTitle: "Glass Shower Door Installation in Matthews, NC",
          seoDescription: "Matthews description",
          updatedBy: "editor",
          content: {
            _system: {
              showerSearchPositioning2026: true,
              locationHero2026: true,
              callFirstButtons2026: true,
            },
            blocks: [
              {
                id: "doug",
                type,
                props: {
                  title: "Meet Doug Adams",
                  alignment: "left",
                  ...(type === "rich-text"
                    ? { content: "<p>I'm Doug.</p>" }
                    : {
                        body: "<p>I'm Doug.</p>",
                        imageUrl: "/images/glass-door-pro/doug-adams-portrait.webp",
                        imagePosition: "left",
                        mobileImagePositionY: 30,
                      }),
                  sectionBackgroundColor: "#f8fafc",
                },
              },
            ],
          },
        },
      ]);
      mockGetPageBySlug.mockResolvedValue(null);

      const { ensureSystemCmsPages } = await import("../services/system-cms-pages.service");
      await ensureSystemCmsPages();

      const update = mockUpdatePage.mock.calls.find(([id]) => id === "matthews-id")?.[1];
      expect(update.content.blocks[0]).toEqual({
        id: "doug",
        type: "text-image",
        props: {
          title: "Meet Doug Adams",
          alignment: "left",
          body: "<p>I'm Doug.</p>",
          sectionBackgroundColor: "#f8fafc",
          imageUrl: "/images/glass-door-pro/family-1280w.webp",
          imageAlt: "Doug Adams, owner of Glass & Door Pro, with his family in Charlotte, NC",
          imagePosition: "left",
          mobileImagePositionX: 51,
          mobileImagePositionY: 34,
        },
      });
    },
  );

  it("preserves later CMS edits after the location copy has been applied", async () => {
    mockGetAllPages.mockResolvedValue([
      {
        id: "waxhaw-id",
        slug: "service-areas-waxhaw",
        seoTitle: "Editor title",
        seoDescription: "Editor description",
        content: {
          _system: { showerSearchPositioning2026: true, locationHero2026: true },
          blocks: [],
        },
        updatedBy: "editor",
      },
    ]);
    mockGetPageBySlug.mockResolvedValue(null);

    const { ensureSystemCmsPages } = await import("../services/system-cms-pages.service");
    await ensureSystemCmsPages();

    expect(mockUpdatePage).not.toHaveBeenCalled();
  });

  it("migrates only requested search titles and preserves descriptions", async () => {
    const slugs = [
      "services",
      "services-window-repair",
      "services-door-installation",
      "services-frameless-showers",
    ];
    const pages = slugs.map((slug) => ({
      id: slug,
      slug,
      seoTitle: "Service in Charlotte & Monroe, NC",
      seoDescription: "Original Charlotte and Monroe description.",
      content: { _system: { relatedServicesRestored2026: true }, blocks: [] },
      updatedBy: "editor",
    }));
    mockGetAllPages.mockResolvedValue(pages);
    mockGetPageBySlug.mockResolvedValue({ content: { blocks: [] } });
    const { ensureSystemCmsPages } = await import("../services/system-cms-pages.service");
    await ensureSystemCmsPages();
    expect(
      mockUpdatePage.mock.calls.map(([id, update]) => [
        id,
        {
          seoTitle: update.seoTitle,
          updatedBy: update.updatedBy,
        },
      ]),
    ).toEqual(
      slugs.slice(0, 3).map((slug) => [
        slug,
        {
          seoTitle: "Service in Charlotte, NC",
          updatedBy: "editor",
        },
      ]),
    );
    mockUpdatePage.mock.calls.forEach(([, update]) => {
      expect(update).not.toHaveProperty("seoDescription");
    });
  });

  beforeEach(() => {
    vi.clearAllMocks();
    mockGetAllPages.mockResolvedValue([]);
  });

  it("updates homepage contact areas and services hero/CTA plain-text lists without altering other copy", async () => {
    const pages = [
      {
        id: "home-id",
        slug: "home",
        seoDescription: null,
        updatedBy: "editor",
        content: {
          blocks: [
            {
              id: "contact",
              type: "contact-form",
              props: {
                heading: "Ready to start your project?",
                contactItems: [
                  {
                    label: "Service Area",
                    value:
                      "Charlotte, Monroe, Indian Trail, Stallings, Wesley Chapel, Waxhaw, Matthews, Weddington, Indian Land, Fort Mill, Pineville",
                  },
                ],
              },
            },
          ],
        },
      },
      {
        id: "services-id",
        slug: "services",
        seoDescription: null,
        updatedBy: "editor",
        content: {
          blocks: [
            {
              id: "hero",
              type: "hero",
              props: {
                heading: "Glass and Door Services",
                subheading:
                  "<p>Services across Charlotte, Monroe, Indian Trail, Matthews, Waxhaw, and nearby communities.</p>",
              },
            },
            {
              id: "cta",
              type: "cta",
              props: {
                subheading:
                  "<p><strong>Mon-Sat: 7am - 7pm | Serving Charlotte, Monroe, Indian Trail, Matthews, Waxhaw, and nearby areas</strong></p>",
              },
            },
            {
              id: "custom",
              type: "rich-text",
              props: { content: "A project in Monroe. Another in Waxhaw." },
            },
          ],
        },
      },
    ];
    mockGetAllPages.mockResolvedValue(pages);
    mockGetPageBySlug.mockResolvedValue({ content: { blocks: [] } });
    const { ensureSystemCmsPages } = await import("../services/system-cms-pages.service");
    await ensureSystemCmsPages();
    expect(mockUpdatePage).toHaveBeenCalledTimes(2);
    const home = mockUpdatePage.mock.calls.find(([id]) => id === "home-id")![1];
    expect(home.content.blocks[0].props.contactItems[0].value).toBe(
      GLASS_PRIMARY_SERVICE_AREA_NAMES,
    );
    const services = mockUpdatePage.mock.calls.find(([id]) => id === "services-id")![1];
    expect(services.content.blocks).toEqual([
      {
        ...pages[1].content.blocks[0],
        props: {
          heading: "Glass and Door Services",
          subheading: `<p>Services across ${GLASS_PRIMARY_SERVICE_AREA_NAMES}, and nearby communities.</p>`,
        },
      },
      {
        ...pages[1].content.blocks[1],
        props: {
          subheading: `<p>${GLASS_CTA_HOURS_LINE}</p>`,
        },
      },
      pages[1].content.blocks[2],
    ]);
    mockUpdatePage.mockClear();
    mockGetAllPages.mockResolvedValue([
      { ...pages[0], ...home },
      { ...pages[1], ...services },
    ]);
    await ensureSystemCmsPages();
    expect(mockUpdatePage).not.toHaveBeenCalled();
  });

  it.each([
    [
      "Charlotte",
      "Pineville",
      "Matthews",
      "Weddington",
      "Indian Trail",
      "Wesley Chapel",
      "Stallings",
      "Fort Mill",
      "Indian Land",
    ],
    [
      "Charlotte",
      "Monroe",
      "Indian Trail",
      "Stallings",
      "Wesley Chapel",
      "Waxhaw",
      "Matthews",
      "Weddington",
      "Pineville",
      "Fort Mill",
      "Indian Land",
    ],
    [
      "Charlotte",
      "Matthews",
      "Indian Trail",
      "Monroe",
      "Waxhaw",
      "Fort Mill",
      "Indian Land",
      "Pineville",
      "Weddington",
      "Wesley Chapel",
      "Stallings",
    ],
  ])(
    "migrates a published complete service-area list without changing other copy (%s)",
    async (...labels) => {
      const oldLinks = labels
        .map(
          (label) =>
            `<a href="/service-areas/${label.toLowerCase().replaceAll(" ", "-")}">${label}</a>`,
        )
        .join(", ");
      const page = {
        id: "service-page-id",
        slug: "services-frameless-showers",
        seoDescription: null,
        updatedBy: "admin-id",
        content: {
          blocks: [
            {
              id: "area-list",
              type: "rich-text",
              props: {
                title: "Serving the Greater Charlotte Area",
                content: `<p>Original introduction: ${oldLinks}, and surrounding areas.</p>`,
                customCopy: "Monroe and Waxhaw projects remain welcome.",
              },
            },
          ],
        },
      };
      mockGetAllPages.mockResolvedValue([page]);
      mockGetPageBySlug.mockResolvedValue({ content: { blocks: [] } });
      const { ensureSystemCmsPages } = await import("../services/system-cms-pages.service");
      await ensureSystemCmsPages();

      expect(mockUpdatePage).toHaveBeenCalledTimes(1);
      const update = mockUpdatePage.mock.calls[0][1];
      expect(update.content.blocks[0]).toEqual({
        ...page.content.blocks[0],
        props: {
          ...page.content.blocks[0].props,
          // Service pages then name the towns without linking them.
          content: `<p>Original introduction: ${GLASS_PRIMARY_SERVICE_AREA_NAMES}, and surrounding areas.</p>`,
        },
      });
      expect(update.updatedBy).toBe("admin-id");

      mockUpdatePage.mockClear();
      mockGetAllPages.mockResolvedValue([{ ...page, ...update }]);
      await ensureSystemCmsPages();
      expect(mockUpdatePage).not.toHaveBeenCalled();
    },
  );

  it("does not draft or noindex existing public pages on every startup unless marked system-retired", async () => {
    mockGetPageBySlug.mockImplementation(async (slug: string) => ({
      id: `${slug}-id`,
      slug,
      status: "published",
      noindex: false,
      content: { blocks: [] },
      updatedBy: "admin-id",
    }));

    const mod = await import("../services/system-cms-pages.service");
    await mod.ensureSystemCmsPages();

    expect(mockUpdatePage).not.toHaveBeenCalled();
    expect(mockCreatePage).not.toHaveBeenCalled();
  });

  it("drafts and noindexes retired pages only when they are explicitly marked system-retired", async () => {
    mockGetPageBySlug.mockImplementation(async (slug: string) => {
      if (slug === "about") {
        return {
          id: "about-id",
          slug,
          status: "published",
          noindex: false,
          content: { _system: { systemRetired: true } },
          updatedBy: "admin-id",
        };
      }

      return {
        id: `${slug}-id`,
        slug,
        status: "published",
        noindex: false,
        content: { blocks: [] },
        updatedBy: "admin-id",
      };
    });

    const mod = await import("../services/system-cms-pages.service");
    await mod.ensureSystemCmsPages();

    expect(mockUpdatePage).toHaveBeenCalledTimes(1);
    expect(mockUpdatePage).toHaveBeenCalledWith("about-id", {
      status: "draft",
      noindex: true,
      updatedBy: "admin-id",
    });
  });

  it("normalizes pasted meta description labels on existing CMS pages", async () => {
    mockGetAllPages.mockResolvedValue([
      {
        id: "charlotte-id",
        seoDescription:
          "Meta Description:\nOwner-operated glass and door services in Charlotte, NC.",
        updatedBy: "admin-id",
      },
      {
        id: "clean-id",
        seoDescription: "Already clean.",
        updatedBy: "admin-id",
      },
    ]);
    mockGetPageBySlug.mockImplementation(async (slug: string) => ({
      id: `${slug}-id`,
      slug,
      status: "published",
      noindex: false,
      content: { blocks: [] },
      updatedBy: "admin-id",
    }));

    const mod = await import("../services/system-cms-pages.service");
    await mod.ensureSystemCmsPages();

    expect(mockUpdatePage).toHaveBeenCalledTimes(1);
    expect(mockUpdatePage).toHaveBeenCalledWith("charlotte-id", {
      seoDescription: "Owner-operated glass and door services in Charlotte, NC.",
      updatedBy: "admin-id",
    });
  });

  it.each([
    "Glass & Door Services Around Charlotte",
    "Glass & Door Pro: Charlotte Glass, Door & Window Services",
    "Glass, Door & Window Services Across Greater Charlotte",
  ])("updates known homepage hero defaults from %s", async (heading) => {
    mockGetAllPages.mockResolvedValue([
      {
        id: "home-id",
        slug: "home",
        seoTitle: "Glass & Door Pro | Charlotte Glass, Door & Window Services",
        seoDescription: "Already clean.",
        content: {
          _system: { callFirstButtons2026: true },
          blocks: [
            {
              id: "hero",
              type: "hero",
              props: {
                heading,
                videoBackgroundUrl:
                  heading === "Glass, Door & Window Services Across Greater Charlotte"
                    ? ""
                    : "/videos/glass-door-pro/hero-video.mp4",
                overlayColor: "#0f172a",
                overlayOpacity: 50,
                backgroundImageUrl:
                  heading === "Glass, Door & Window Services Across Greater Charlotte"
                    ? "/images/glass-door-pro/home-exterior-desktop.webp"
                    : "/images/glass-door-pro/gallery-shower1-1280w.webp",
                backgroundImageAlt:
                  heading === "Glass, Door & Window Services Across Greater Charlotte"
                    ? "White brick home with black-framed windows and a glass entry door"
                    : "Alt",
              },
            },
            {
              id: "copy",
              type: "rich-text",
              props: {
                body: "From entry doors to patio doors, we options to enhance your home's security and style.",
              },
            },
          ],
        },
        updatedBy: "admin-id",
      },
    ]);
    mockGetPageBySlug.mockResolvedValue(null);

    const mod = await import("../services/system-cms-pages.service");
    await mod.ensureSystemCmsPages();

    expect(mockUpdatePage).toHaveBeenCalledTimes(1);
    expect(mockUpdatePage).toHaveBeenCalledWith("home-id", {
      seoTitle: "Windows, Doors & Frameless Showers in Charlotte, NC | Glass & Door Pro",
      content: {
        _system: { callFirstButtons2026: true },
        blocks: [
          {
            id: "hero",
            type: "hero",
            props: {
              heading: "Glass, Door & Window Services Across Greater Charlotte",
              videoBackgroundUrl: "",
              overlayColor: "#000000",
              overlayOpacity: 28,
              backgroundImageUrl: "/images/glass-door-pro/home-exterior-desktop-v2.webp",
              backgroundImageAlt:
                "White brick home with black-framed windows and a glass entry door",
            },
          },
          {
            id: "copy",
            type: "rich-text",
            props: {
              body: "From entry doors to patio doors, I install options to enhance your home's security and style.",
            },
          },
        ],
      },
      updatedBy: "admin-id",
    });
  });

  it("noindexes existing privacy and terms pages", async () => {
    mockGetAllPages.mockResolvedValue([
      {
        id: "privacy-id",
        slug: "privacy-policy",
        seoDescription: "Privacy description.",
        noindex: false,
        content: { blocks: [] },
        updatedBy: "admin-id",
      },
      {
        id: "terms-id",
        slug: "terms-of-service",
        seoDescription: "Terms description.",
        noindex: false,
        content: { blocks: [] },
        updatedBy: "admin-id",
      },
    ]);
    mockGetPageBySlug.mockImplementation(async (slug: string) => ({
      id: `${slug}-id`,
      slug,
      status: "published",
      noindex: slug === "privacy-policy" || slug === "terms-of-service",
      content: { blocks: [] },
      updatedBy: "admin-id",
    }));

    const mod = await import("../services/system-cms-pages.service");
    await mod.ensureSystemCmsPages();

    expect(mockUpdatePage).toHaveBeenCalledTimes(2);
    expect(mockUpdatePage).toHaveBeenCalledWith("privacy-id", {
      noindex: true,
      updatedBy: "admin-id",
    });
    expect(mockUpdatePage).toHaveBeenCalledWith("terms-id", {
      noindex: true,
      updatedBy: "admin-id",
    });
  });

  it("replaces only the legacy Glass & Door Pro privacy policy", async () => {
    mockGetAllPages.mockResolvedValue([
      {
        id: "privacy-id",
        slug: "privacy-policy",
        seoDescription: "Existing privacy description.",
        content: {
          blocks: [
            {
              id: "legacy-policy",
              type: "rich-text",
              props: {
                content:
                  "Our website may use cookies and analytics tools, such as Google Analytics",
              },
            },
          ],
        },
        updatedBy: "admin-id",
      },
    ]);
    mockGetPageBySlug.mockImplementation(async (slug: string) => ({
      id: `${slug}-id`,
      slug,
      status: "published",
      noindex: false,
      content: { blocks: [] },
      updatedBy: "admin-id",
    }));

    const mod = await import("../services/system-cms-pages.service");
    await mod.ensureSystemCmsPages();

    expect(mockUpdatePage).toHaveBeenCalledTimes(1);
    const [pageId, update] = mockUpdatePage.mock.calls[0];
    expect(pageId).toBe("privacy-id");
    expect(update.updatedBy).toBe("admin-id");
    expect(JSON.stringify(update.content)).toContain("Google Analytics 4");
    expect(JSON.stringify(update.content)).toContain("generate_lead");
    expect(JSON.stringify(update.content)).not.toContain("This data is aggregated");
  });

  it("updates published CMS hours in nested CTA and FAQ content", async () => {
    const unchangedBlock = { id: "intro", type: "rich-text", props: { content: "Unchanged" } };
    mockGetAllPages.mockResolvedValue([
      {
        id: "service-id",
        slug: "services-commercial-storefront-glass-installation",
        seoDescription: "Already clean.",
        content: {
          _system: { relatedServicesRestored2026: true },
          blocks: [
            unchangedBlock,
            {
              id: "faq",
              type: "faq",
              props: {
                items: [{ question: "When are you open?", answer: "Mon–Sat, 7am–6pm." }],
              },
            },
            {
              id: "cta",
              type: "cta",
              props: { footerLine: "Mon-Sat: 7am - 6pm | Charlotte, NC" },
            },
          ],
        },
        updatedBy: "admin-id",
      },
    ]);
    mockGetPageBySlug.mockResolvedValue(null);

    const mod = await import("../services/system-cms-pages.service");
    await mod.ensureSystemCmsPages();

    expect(mockUpdatePage).toHaveBeenCalledTimes(1);
    const [, update] = mockUpdatePage.mock.calls[0];
    expect(update.content.blocks[0]).toBe(unchangedBlock);
    expect(update.content.blocks[1].props.items[0].answer).toBe("Mon–Sat, 7am–7pm.");
    expect(update.content.blocks[2].props.footerLine).toBe("Mon-Sat: 7am - 7pm | Charlotte, NC");
  });

  it("updates the former business address in stored CMS content", async () => {
    mockGetAllPages.mockResolvedValue([
      {
        id: "terms-id",
        slug: "terms-of-service",
        seoDescription: "Already clean.",
        content: {
          blocks: [
            {
              id: "terms",
              type: "rich-text",
              props: {
                content:
                  "Located at 2341 Waverly Dr, Monroe, NC 28112.<br>Glass &amp; Door Pro<br>2341 Waverly Dr<br>Monroe, NC 28112",
              },
            },
          ],
        },
        updatedBy: "admin-id",
      },
    ]);
    mockGetPageBySlug.mockResolvedValue(null);

    const mod = await import("../services/system-cms-pages.service");
    await mod.ensureSystemCmsPages();

    expect(mockUpdatePage).toHaveBeenCalledTimes(1);
    const [, update] = mockUpdatePage.mock.calls[0];
    expect(update.content.blocks[0].props.content).toContain(
      "6135 Park South Drive Suite 542, Charlotte, NC 28210",
    );
    expect(update.content.blocks[0].props.content).toContain(
      "6135 Park South Drive<br>Suite 542<br>Charlotte, NC 28210",
    );
    expect(update.content.blocks[0].props.content).not.toContain("2341 Waverly");
  });

  it("moves the Charlotte home-base positioning off the Monroe page and onto Charlotte", async () => {
    mockGetAllPages.mockResolvedValue([
      {
        id: "monroe-id",
        slug: "areas-served-monroe-nc",
        seoDescription:
          "Owner-operated glass and door services in Monroe, NC. Frameless showers, window installation, door installation and window repair by Doug.",
        content: {
          blocks: [
            {
              id: "monroe-intro",
              type: "rich-text",
              props: {
                title: "Your Local Glass & Door Company in Monroe",
                content:
                  "<p>Glass & Door Pro is based right here in Monroe. Doug Adams lives and works in Union County, and Monroe homeowners are some of our most valued clients — many have become repeat customers and personal friends.</p><p>Being local matters more than most people realize. When you call a Monroe-area company for a frameless shower install, you're not waiting for a Charlotte-based crew to fit you into a route. We answer the phone, get out for a quote quickly, and don't add a travel premium to Union County projects the way some competitors quietly do. We're also the only local glass and door specialist working Saturdays.</p><p>Whether you're remodeling a master bathroom in one of the newer subdivisions off Highway 74, repairing a foggy bedroom window in a 1990s home near Sun Valley, or replacing the entry door on a historic home near downtown Monroe, this is the kind of work I do every week.</p>",
              },
            },
            {
              id: "monroe-faq",
              type: "faq",
              props: {
                items: [
                  {
                    question: "Are you actually based in Monroe, NC?",
                    answer:
                      "<p>Yes. Glass & Door Pro is based right here in Monroe. Doug lives and works in Union County, which means shorter response times for Monroe homeowners and a real local presence — not a Charlotte-based company driving an hour into Union County for a quote.</p>",
                  },
                ],
              },
            },
          ],
        },
        updatedBy: "admin-id",
      },
      {
        id: "charlotte-id",
        slug: "areas-served-charlotte-nc",
        seoDescription:
          "Owner-operated glass and door services in Charlotte, NC. Frameless showers, window installation, door installation and window repair by Doug.",
        content: {
          blocks: [
            {
              id: "charlotte-intro",
              type: "rich-text",
              props: {
                title: "Owner-Operated Glass & Door Service in Charlotte",
                content:
                  "<p>Charlotte has no shortage of glass and door companies — but most of them have something in common: when you call, you talk to a salesperson. When the crew shows up, they're subcontractors. When something needs follow-up, you're calling a 1-800 number.</p><p>Glass & Door Pro is different. I'm Doug — owner, operator, and the person who'll actually come measure your project, plan it with you, and install it myself. I've been doing this work in the greater Charlotte area for 15+ years, and the reason I keep getting referrals is simple: the person who quotes the job is the person who does the job.</p><p>We're based in Monroe, just 30-40 minutes from most Charlotte addresses, and the greater Charlotte metro is our primary service area. Whether you're remodeling a master bathroom in SouthPark, replacing a foggy bedroom window in NoDa, or putting a new entry door on a craftsman bungalow in Dilworth, this is the work I do every week.</p>",
              },
            },
            {
              id: "charlotte-faq",
              type: "faq",
              props: {
                items: [
                  {
                    question:
                      "Do you actually come into Charlotte, or do you stay in Union County?",
                    answer:
                      "<p>We work throughout Charlotte regularly. Glass & Door Pro is based in Monroe, but the greater Charlotte metro is our primary service area. We have clients across South Charlotte, Ballantyne, SouthPark, Myers Park, Dilworth, Cotswold, and most other Charlotte neighborhoods. We're typically less than 40 minutes from any Charlotte address.</p>",
                  },
                ],
              },
            },
          ],
        },
        updatedBy: "admin-id",
      },
    ]);
    mockGetPageBySlug.mockResolvedValue(null);

    const mod = await import("../services/system-cms-pages.service");
    await mod.ensureSystemCmsPages();

    expect(mockUpdatePage).toHaveBeenCalledTimes(2);
    const monroeUpdate = mockUpdatePage.mock.calls.find(([id]) => id === "monroe-id")?.[1];
    const charlotteUpdate = mockUpdatePage.mock.calls.find(([id]) => id === "charlotte-id")?.[1];
    const monroeContent = JSON.stringify(monroeUpdate.content);
    const charlotteContent = JSON.stringify(charlotteUpdate.content);

    expect(monroeUpdate.seoDescription).toBe(
      getGlassLocationSearchCopy("areas-served-monroe-nc")?.description,
    );
    expect(monroeContent).toContain("Charlotte-Based Glass & Door Service for Monroe");
    expect(monroeContent).toContain("Do you still serve Monroe, NC?");
    expect(monroeContent).not.toContain("based right here in Monroe");
    expect(charlotteUpdate.seoDescription).toBe(
      getGlassLocationSearchCopy("areas-served-charlotte-nc")?.description,
    );
    expect(charlotteContent).toContain("Your Charlotte-Based Glass & Door Company");
    expect(charlotteContent).toContain("6135 Park South Drive");
    expect(charlotteContent).toContain("Where is Glass & Door Pro based?");
    expect(charlotteContent).not.toContain("We're based in Monroe");
  });

  it("removes legacy Monroe home-base claims from every stored CMS page", async () => {
    mockGetAllPages.mockResolvedValue([
      {
        id: "services-id",
        slug: "services",
        seoDescription: "A Monroe-based glass company serving Charlotte.",
        content: {
          blocks: [
            {
              id: "services-intro",
              type: "rich-text",
              props: {
                content:
                  "<p>Glass & Door Pro is based in Monroe and serves homeowners and businesses throughout the greater Charlotte area.</p>",
              },
            },
          ],
        },
        updatedBy: "admin-id",
      },
      {
        id: "indian-trail-id",
        slug: "service-areas-indian-trail",
        seoDescription: "Already clean.",
        content: {
          blocks: [
            {
              id: "indian-trail-benefit",
              type: "cards-grid",
              props: {
                title: "Monroe-Based, Truly Local",
                description:
                  "We're not a Charlotte company that occasionally drives to Union County. Glass & Door Pro is based in Monroe and Indian Trail is one of our most consistent service areas.",
              },
            },
            {
              id: "indian-trail-faq",
              type: "faq",
              props: {
                question:
                  "Are you actually based near Indian Trail, or do you come from Charlotte?",
              },
            },
          ],
        },
        updatedBy: "admin-id",
      },
      {
        id: "matthews-id",
        slug: "service-areas-matthews",
        seoDescription: "Already clean.",
        content: {
          blocks: [
            {
              id: "matthews-faq",
              type: "faq",
              props: {
                question: "Do you serve Matthews even though you're based in Monroe?",
                answer:
                  "<p>Yes. Matthews is a regular part of our service area — we're out there consistently and don't add travel fees for Mecklenburg County locations. Monroe is close enough that Matthews is a short drive, and we schedule Matthews visits the same way as any other area.</p>",
              },
            },
          ],
        },
        updatedBy: "admin-id",
      },
      {
        id: "fort-mill-id",
        slug: "service-areas-fort-mill",
        seoDescription: "Already clean.",
        content: {
          blocks: [
            {
              id: "fort-mill-benefit",
              type: "cards-grid",
              props: {
                title: "Monroe-Based, Right Across the Border",
                description:
                  "We're closer to Fort Mill than most Charlotte glass companies. Monroe is just across the state line, and Fort Mill is a regular part of our weekly schedule.",
              },
            },
          ],
        },
        updatedBy: "admin-id",
      },
    ]);
    mockGetPageBySlug.mockResolvedValue(null);

    const mod = await import("../services/system-cms-pages.service");
    await mod.ensureSystemCmsPages();

    expect(mockUpdatePage).toHaveBeenCalledTimes(4);
    const updates = JSON.stringify(mockUpdatePage.mock.calls);
    expect(updates).not.toMatch(/Monroe[- ]based|based in Monroe|Monroe is close|Monroe is just/i);
    expect(updates).toContain("Charlotte-based glass company");
    expect(updates).toContain("Do you serve Indian Trail from Charlotte?");
    expect(updates).toContain("Charlotte-Based, Union County Service");
    expect(updates).toContain("Do you serve Matthews from Charlotte?");
    expect(updates).toContain("Charlotte-Based, Regular Fort Mill Service");
    expect(updates).toContain("South Charlotte home base");
  });

  it("restores three related service cards and unlinks service-area towns once", async () => {
    const areaBlock = {
      id: "areas",
      type: "rich-text",
      props: {
        title: "Serving the Greater Charlotte Area",
        content:
          '<p>Including: <a href="/service-areas/charlotte">Charlotte</a>, <a href="/service-areas/fort-mill">Fort Mill</a>, and surrounding areas. <a href="/contact">Contact us</a>.</p>',
      },
    };
    mockGetAllPages.mockResolvedValue([
      {
        id: "window-installation-id",
        slug: "services-window-installation",
        seoDescription: "Already clean.",
        content: {
          _system: { callFirstButtons2026: true },
          blocks: [
            areaBlock,
            { id: "related", type: "link-list", props: { title: "Related Services" } },
            { id: "cta", type: "cta", props: { heading: "Ready?" } },
          ],
        },
        updatedBy: "admin-id",
      },
      {
        id: "door-installation-id",
        slug: "services-door-installation",
        seoDescription: "Already clean.",
        content: {
          _system: {
            callFirstButtons2026: true,
            relatedServicesRestored2026: true,
            serviceAreaNamesUnlinked2026: true,
          },
          blocks: [
            areaBlock,
            { id: "related", type: "link-list", props: { title: "Related Services" } },
            { id: "cta", type: "cta", props: { heading: "Ready?" } },
          ],
        },
        updatedBy: "admin-id",
      },
    ]);
    mockGetPageBySlug.mockImplementation(async (slug: string) => ({
      id: `${slug}-id`,
      slug,
      status: "published",
      noindex: false,
      content: { blocks: [] },
      updatedBy: "admin-id",
    }));

    const mod = await import("../services/system-cms-pages.service");
    await mod.ensureSystemCmsPages();

    expect(mockUpdatePage).toHaveBeenCalledTimes(1);
    const [pageId, update] = mockUpdatePage.mock.calls[0];
    expect(pageId).toBe("window-installation-id");
    expect(update.updatedBy).toBe("admin-id");
    const blocks = update.content.blocks;
    expect(blocks.map((block: { type: string }) => block.type)).toEqual([
      "rich-text",
      "link-list",
      "cta",
    ]);
    expect(blocks[1].id).not.toBe("related");
    expect(blocks[1].props.title).toBe("Related Services");
    expect(blocks[1].props.links.map((link: { url: string }) => link.url)).toEqual([
      "/services/frameless-showers",
      "/services/door-installation",
      "/services/window-repair",
    ]);
    expect(blocks[0].props.content).toBe(
      '<p>Including: Charlotte, Fort Mill, and surrounding areas. <a href="/contact">Contact us</a>.</p>',
    );
    expect(update.content._system).toMatchObject({
      relatedServicesRestored2026: true,
      serviceAreaNamesUnlinked2026: true,
    });
  });

  it("removes the other services grid from rebuilt location pages", async () => {
    mockGetAllPages.mockResolvedValue([
      {
        id: "matthews-id",
        slug: "service-areas-matthews",
        seoTitle: getGlassLocationSearchCopy("service-areas-matthews")?.title,
        seoDescription: getGlassLocationSearchCopy("service-areas-matthews")?.description,
        updatedBy: "editor",
        content: {
          _system: {
            showerSearchPositioning2026: true,
            locationHero2026: true,
            cityShowerPage2026: true,
          },
          blocks: [
            { id: "faq", type: "faq", props: { title: "FAQs" } },
            { id: "services", type: "cards-grid", props: { title: "Other Services in Matthews" } },
            { id: "cta", type: "cta", props: { heading: "Ready?" } },
          ],
        },
      },
    ]);
    mockGetPageBySlug.mockResolvedValue(null);

    const { ensureSystemCmsPages } = await import("../services/system-cms-pages.service");
    await ensureSystemCmsPages();

    const update = mockUpdatePage.mock.calls.find(([id]) => id === "matthews-id")?.[1];
    expect(update?.content.blocks.map((block: { id: string }) => block.id)).toEqual(["faq", "cta"]);
  });

  it("keeps only layout props on the homepage services block without replacing other blocks", async () => {
    const heroBlock = {
      id: "hero",
      type: "hero",
      props: { heading: "Existing hero", backgroundImageAlt: "Existing alt" },
    };
    const faqBlock = { id: "faq", type: "faq", props: { items: [{ question: "Existing FAQ" }] } };
    mockGetAllPages.mockResolvedValue([
      {
        id: "home-id",
        slug: "home",
        seoDescription: "Existing homepage description.",
        content: {
          blocks: [
            heroBlock,
            {
              id: "services",
              type: "cards-grid",
              props: {
                anchorId: "services",
                title: "What We Offer",
                cards: [
                  {
                    title: "Frameless Showers",
                    link: "/services/frameless-showers",
                  },
                ],
              },
            },
            faqBlock,
          ],
        },
        updatedBy: "admin-id",
      },
    ]);
    mockGetPageBySlug.mockResolvedValue(null);

    const mod = await import("../services/system-cms-pages.service");
    await mod.ensureSystemCmsPages();

    expect(mockUpdatePage).toHaveBeenCalledTimes(1);
    const [pageId, update] = mockUpdatePage.mock.calls[0];
    expect(pageId).toBe("home-id");
    expect(update.updatedBy).toBe("admin-id");
    expect(update.content.blocks[0]).toEqual(heroBlock);
    expect(update.content.blocks[2]).toEqual(faqBlock);
    expect(update.content.blocks[1].props).not.toHaveProperty("cards");
    expect(update.content.blocks[1].props).toMatchObject({
      anchorId: "services",
      variant: "home-service-gallery",
    });

    mockUpdatePage.mockClear();
    mockGetAllPages.mockResolvedValue([
      { id: "home-id", slug: "home", seoDescription: "Existing homepage description.", ...update },
    ]);
    await mod.ensureSystemCmsPages();
    expect(mockUpdatePage).not.toHaveBeenCalled();
  });

  it("syncs written Google reviews, dates, and the two newest homepage reviews", async () => {
    const testimonialBlock = (items: Array<Record<string, unknown>>) => ({
      id: "reviews",
      type: "testimonials",
      props: { anchorId: "reviews", items },
    });
    mockGetAllPages.mockResolvedValue([
      {
        id: "reviews-id",
        slug: "reviews",
        seoDescription: "Reviews.",
        content: {
          blocks: [
            testimonialBlock([
              { name: "Frankie23 “Patricia”", quote: "Removed review" },
              { name: "Noah Clark", quote: "Existing Noah review" },
              { name: "Tapan Patel", quote: "Removed review" },
              { name: "RTrish", quote: "Removed review" },
            ]),
          ],
        },
        updatedBy: "admin-id",
      },
      {
        id: "home-id",
        slug: "home",
        seoDescription: "Home.",
        content: {
          blocks: [testimonialBlock([{ name: "Noah Clark", quote: "Existing Noah review" }])],
        },
        updatedBy: "admin-id",
      },
    ]);
    mockGetPageBySlug.mockResolvedValue(null);

    const mod = await import("../services/system-cms-pages.service");
    await mod.ensureSystemCmsPages();

    const reviewsUpdate = mockUpdatePage.mock.calls.find(([id]) => id === "reviews-id")?.[1];
    const reviewItems = reviewsUpdate.content.blocks[0].props.items;
    expect(reviewItems.slice(0, 5).map((item: { name: string }) => item.name)).toEqual([
      "Austin Quick",
      "Kristen Johnson",
      "Ty Roselli",
      "Hayes Bolton",
      "Benita D.",
    ]);
    expect(reviewItems.map((item: { name: string }) => item.name)).not.toContain(
      "Frankie23 “Patricia”",
    );
    expect(reviewItems.map((item: { name: string }) => item.name)).not.toContain("Tapan Patel");
    expect(reviewItems.map((item: { name: string }) => item.name)).not.toContain("RTrish");
    expect(reviewItems.find((item: { name: string }) => item.name === "Noah Clark")).toMatchObject({
      reviewDate: "2026-07-07",
    });

    const homeUpdate = mockUpdatePage.mock.calls.find(([id]) => id === "home-id")?.[1];
    expect(
      homeUpdate.content.blocks[0].props.items.map((item: { name: string }) => item.name),
    ).toEqual(["Austin Quick", "Kristen Johnson", "Noah Clark"]);
    expect(homeUpdate.content.blocks[0].props).toMatchObject({
      ctaText: "See All Reviews",
      ctaLink: "/reviews",
    });
    expect(reviewsUpdate.content.blocks[0].props).toMatchObject({
      variant: "google-grid",
      ctaText: "Read all reviews on Google",
    });
    expect(reviewsUpdate.content._system.reviewsGridLayout2026).toBe(true);
  });

  it("moves the Reviews page to the grid layout with a shorter hero and the homepage contact section", async () => {
    const contactBlock = {
      id: "home-contact",
      type: "contact-form",
      props: { formSlug: "contact-form" },
    };
    mockGetAllPages.mockResolvedValue([
      {
        id: "reviews-id",
        slug: "reviews",
        seoDescription: "Reviews.",
        content: {
          blocks: [
            { id: "hero", type: "hero", props: { variant: "glass-reviews", minHeight: "660" } },
            {
              id: "reviews",
              type: "testimonials",
              props: { anchorId: "reviews", variant: "google-carousel", items: [] },
            },
          ],
        },
        updatedBy: "admin-id",
      },
      {
        id: "home-id",
        slug: "home",
        seoDescription: "Home.",
        content: { blocks: [contactBlock] },
        updatedBy: "admin-id",
      },
    ]);
    mockGetPageBySlug.mockResolvedValue(null);

    const mod = await import("../services/system-cms-pages.service");
    await mod.ensureSystemCmsPages();

    const update = mockUpdatePage.mock.calls.find(([id]) => id === "reviews-id")?.[1];
    const [hero, reviews, contact] = update.content.blocks;
    expect(hero.props.minHeight).toBe("420");
    expect(reviews.props.variant).toBe("google-grid");
    expect(contact).toMatchObject({ type: "contact-form", props: contactBlock.props });
    expect(contact.id).not.toBe("home-contact");
  });

  it("adds new gallery photo batches to the gallery page on startup", async () => {
    mockGetAllPages.mockResolvedValue([
      {
        id: "gallery-id",
        slug: "gallery",
        updatedBy: "editor",
        content: {
          blocks: [
            {
              id: "categories",
              type: "cards-grid",
              props: { cards: [{ title: "Doors", buttonText: "1 Photos" }] },
            },
            ...["frameless-showers", "windows", "doors", "commercial-glass"].map((anchorId) => ({
              id: anchorId,
              type: "image-grid",
              props: { anchorId, images: [{ url: `/existing/${anchorId}.webp` }] },
            })),
          ],
        },
      },
    ]);
    mockGetPageBySlug.mockResolvedValue(null);

    const mod = await import("../services/system-cms-pages.service");
    await mod.ensureSystemCmsPages();

    const update = mockUpdatePage.mock.calls.find(([id]) => id === "gallery-id")?.[1];
    const doors = update.content.blocks.find(
      (block: { props: { anchorId?: string } }) => block.props.anchorId === "doors",
    );
    expect(doors.props.images[0].url).toBe(
      "/images/glass-door-pro/gallery/doors/storm-door-installation.webp",
    );
    expect(update.content.blocks[0].props.cards[0].buttonText).toBe("3 Photos");
  });

  it("fills town-page reviews blocks with the current Google reviews", async () => {
    mockGetAllPages.mockResolvedValue([
      {
        id: "matthews-id",
        slug: "service-areas-matthews",
        seoTitle: "Glass Shower Door Installation in Matthews, NC",
        seoDescription: "Matthews description",
        updatedBy: "editor",
        content: {
          _system: {
            showerSearchPositioning2026: true,
            locationHero2026: true,
            callFirstButtons2026: true,
          },
          blocks: [
            {
              id: "reviews",
              type: "testimonials",
              props: {
                title: "What Our Clients Say",
                items: [{ name: "Thomas F.", quote: "Doug was great." }],
              },
            },
          ],
        },
      },
    ]);
    mockGetPageBySlug.mockResolvedValue(null);

    const mod = await import("../services/system-cms-pages.service");
    await mod.ensureSystemCmsPages();

    const update = mockUpdatePage.mock.calls.find(([id]) => id === "matthews-id")?.[1];
    const names = update.content.blocks[0].props.items.map((item: { name: string }) => item.name);
    expect(names.slice(0, 2)).toEqual(["Austin Quick", "Kristen Johnson"]);
    expect(names.length).toBeGreaterThan(2);
    expect(names.at(-1)).toBe("Thomas F.");
  });
});
