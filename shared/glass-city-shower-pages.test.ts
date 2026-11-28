import { describe, expect, it } from "vitest";
import {
  addCityLandmarksToPage,
  buildCityShowerPageContent,
  CHARLOTTE_NEARBY_AREAS,
  getCityShowerPageCopy,
} from "./glass-city-shower-pages";
import { GLASS_PRIMARY_SERVICE_AREAS } from "./glass-service-areas";
import { getCmsSlugForPublicPath } from "./glass-seo";
import { getGlassLocationSearchCopy } from "./glass-location-search";

const WAXHAW = "service-areas-waxhaw";
const buildWaxhawShowerPageContent = (content: unknown) =>
  buildCityShowerPageContent(WAXHAW, content as never);

function currentWaxhawContent() {
  return {
    _system: { showerSearchPositioning2026: true },
    blocks: [
      { id: "hero", type: "hero", props: { heading: "Glass Shower Door Installer in Waxhaw, NC" } },
      {
        id: "intro",
        type: "rich-text",
        props: {
          title: "Your Glass and Door Company in Waxhaw",
          content: "<p>Old copy.</p>",
          sectionBackgroundColor: "#ffffff",
        },
      },
      {
        id: "why",
        type: "cards-grid",
        props: { title: "Why Waxhaw Homeowners Choose Glass & Door Pro", cards: [] },
      },
      {
        id: "services",
        type: "cards-grid",
        props: {
          title: "Our Services in Waxhaw, NC",
          cards: [
            { title: "Frameless Showers", link: "/services/frameless-showers" },
            { title: "Window Installation", link: "/services/window-installation" },
            {
              title: "Commercial Services",
              link: "/services/commercial-storefront-glass-installation",
              buttonText: "Learn more about commercial services",
            },
          ],
        },
      },
      { id: "doug", type: "text-image", props: { title: "Meet Doug Adams" } },
      {
        id: "areas",
        type: "rich-text",
        props: { title: "Neighborhoods and Areas We Serve in and Around Waxhaw", content: "" },
      },
      {
        id: "gallery",
        type: "image-grid",
        props: {
          anchorId: "gallery",
          title: "Our Work in the Waxhaw Area",
          images: [{ url: "/images/glass-door-pro/gallery-shower2-1280w.webp", alt: "Old" }],
        },
      },
      { id: "reviews", type: "testimonials", props: { title: "What Our Clients Say" } },
      {
        id: "faq",
        type: "faq",
        props: {
          title: "Frequently Asked Questions — Waxhaw, NC",
          items: [{ question: "How do I know if my windows need replacement or just repair?" }],
        },
      },
      { id: "cta", type: "cta", props: { heading: "Ready to Get Started in Waxhaw?" } },
    ],
  };
}

function titles(content: unknown) {
  return (content as { blocks: Array<{ props: { title?: string; heading?: string } }> }).blocks.map(
    (block) => block.props.title ?? block.props.heading,
  );
}

describe("buildCityShowerPageContent", () => {
  it("leads with shower door sections and drops the other services grid", () => {
    const content = buildWaxhawShowerPageContent(currentWaxhawContent());

    expect(titles(content)).toEqual([
      "Glass Shower Door Installer in Waxhaw, NC",
      "Custom Glass Shower Doors in Waxhaw, NC",
      "Glass Shower Door Styles We Install in Waxhaw",
      "Glass and Hardware Options for Waxhaw Homes",
      "How a Glass Shower Door Install Works",
      "Why Waxhaw Homeowners Choose Glass & Door Pro",
      "Meet Doug Adams",
      "Neighborhoods We Serve in and Around Waxhaw",
      "Our Work in the Waxhaw Area",
      "What Our Clients Say",
      "Glass Shower Door FAQs — Waxhaw, NC",
      "Ready for a New Glass Shower Door in Waxhaw?",
    ]);
  });

  it("keeps existing block ids and leads the gallery with the Waxhaw job", () => {
    const content = buildWaxhawShowerPageContent(currentWaxhawContent()) as {
      _system: Record<string, unknown>;
      blocks: Array<{ id: string; props: Record<string, unknown> }>;
    };
    const byId = Object.fromEntries(content.blocks.map((block) => [block.id, block]));

    expect(content._system).toEqual({ showerSearchPositioning2026: true });
    expect(byId.intro.props.sectionBackgroundColor).toBe("#ffffff");
    expect(byId.intro.props.content).toContain("Cureton");
    expect(byId.services).toBeUndefined();
    expect(byId.gallery.props.images[0].url).toBe(
      "/images/glass-door-pro/gallery/frameless-showers/09.webp",
    );
    expect(byId.faq.props.items.map((item: { question: string }) => item.question)).not.toContain(
      "How do I know if my windows need replacement or just repair?",
    );
  });

  it("produces the same page when applied twice", () => {
    const once = buildWaxhawShowerPageContent(currentWaxhawContent());
    expect(buildWaxhawShowerPageContent(once)).toEqual(once);
  });

  it("rebuilds Charlotte with its own copy and keeps the business address", () => {
    const base = currentWaxhawContent();
    const charlotte = {
      ...base,
      blocks: base.blocks.map((block) =>
        block.id === "areas"
          ? {
              ...block,
              props: { ...block.props, title: "Charlotte Neighborhoods and Areas We Serve" },
            }
          : block.id === "why"
            ? {
                ...block,
                props: {
                  ...block.props,
                  title: "Why Charlotte Homeowners Choose Glass & Door Pro",
                },
              }
            : block,
      ),
    };
    const content = buildCityShowerPageContent("areas-served-charlotte-nc", charlotte as never) as {
      blocks: Array<{ id: string; props: Record<string, unknown> }>;
    };
    const byId = Object.fromEntries(content.blocks.map((block) => [block.id, block]));

    expect(byId.intro.props.title).toBe("Custom Glass Shower Doors in Charlotte, NC");
    expect(byId.intro.props.content).toContain("6135 Park South Drive");
    expect(byId["charlotte-shower-door-styles"]).toBeDefined();
    expect(byId.areas.props.title).toBe("Charlotte Neighborhoods We Serve");
    expect(byId.services).toBeUndefined();
    expect(byId.cta.props.heading).toBe("Ready for a New Glass Shower Door in Charlotte?");
    expect((byId.gallery.props.images as Array<{ url: string }>)[0].url).toBe(
      "/images/glass-door-pro/gallery/frameless-showers/01.webp",
    );
    const rewritten = [
      "intro",
      "charlotte-shower-door-styles",
      "charlotte-shower-door-options",
      "charlotte-shower-door-process",
      "why",
      "faq",
      "cta",
    ].map((id) => byId[id]);
    // Waxhaw template copy must not leak in; the areas list names Waxhaw as a nearby town.
    expect(JSON.stringify(rewritten)).not.toContain("Waxhaw");
  });

  it("lists every other city page, and only city pages, as Charlotte's nearby towns", () => {
    const listed = CHARLOTTE_NEARBY_AREAS.join(" ");
    for (const { label } of GLASS_PRIMARY_SERVICE_AREAS) {
      if (label !== "Charlotte") expect(listed).toContain(label);
    }
    for (const town of [
      "Mint Hill",
      "Huntersville",
      "Cornelius",
      "Davidson",
      "Concord",
      "Tega Cay",
      "Rock Hill",
    ]) {
      expect(listed).not.toContain(town);
    }
  });

  it("has shower copy for every city page that keeps its search intro", () => {
    for (const { href } of GLASS_PRIMARY_SERVICE_AREAS) {
      const slug = getCmsSlugForPublicPath(href) ?? "";
      const copy = getCityShowerPageCopy(slug);
      expect(copy, slug).not.toBeNull();
      expect(copy?.introContent).toContain(getGlassLocationSearchCopy(slug)?.intro);
    }
  });

  it("leaves pages without shower copy untouched", () => {
    const content = currentWaxhawContent();
    expect(buildCityShowerPageContent("home", content as never)).toBe(content);
  });

  it("leaves unrecognized content untouched", () => {
    const content = { blocks: [{ id: "hero", type: "hero", props: {} }] };
    expect(buildWaxhawShowerPageContent(content)).toBe(content);
  });
});

describe("addCityLandmarksToPage", () => {
  const areasBlock = (content: string) => ({
    blocks: [
      {
        id: "areas",
        type: "rich-text",
        props: { title: "Neighborhoods We Serve in and Around Stallings", content },
      },
    ],
  });
  const stored =
    "<p>Intro</p><ul><li>Fairhaven</li><li>Chestnut Square area and surrounding subdivisions</li></ul><p>Call us.</p>";

  it("adds the landmark sentence after the list and drops places outside the town", () => {
    const updated = addCityLandmarksToPage("service-areas-stallings", areasBlock(stored)) as {
      blocks: Array<{ props: { content: string } }>;
    };
    const html = updated.blocks[0].props.content;
    expect(html).not.toContain("Chestnut Square");
    expect(html).toMatch(
      /^<p>Intro<\/p><ul><li>Fairhaven<\/li><\/ul><p>From homes near Stallings Municipal Park.*Stallings\.<\/p><p>Call us\.<\/p>$/,
    );
    expect(addCityLandmarksToPage("service-areas-stallings", updated as never)).toBeNull();
  });

  it("replaces an earlier landmark sentence with the current one", () => {
    const old =
      "<ul><li>A</li></ul><p>From the historic downtown around the Waxhaw water tower to the homes near Cane Creek Park, we install glass shower doors across Waxhaw.</p><p>Call us.</p>";
    const updated = addCityLandmarksToPage("service-areas-waxhaw", areasBlock(old)) as {
      blocks: Array<{ props: { content: string } }>;
    };
    const html = updated.blocks[0].props.content;
    expect(html).not.toContain("Cane Creek Park");
    expect(html).toMatch(
      /^<ul><li>A<\/li><\/ul><p>From the historic Overhead Bridge.*Waxhaw\.<\/p><p>Call us\.<\/p>$/,
    );
  });

  it("puts the landmark sentence in every rebuilt town page", () => {
    for (const area of GLASS_PRIMARY_SERVICE_AREAS) {
      const slug = getCmsSlugForPublicPath(area.href);
      expect(getCityShowerPageCopy(slug)).not.toBeNull();
      expect(
        addCityLandmarksToPage(slug, areasBlock("<ul><li>A</li></ul>") as never),
      ).not.toBeNull();
    }
  });
});
