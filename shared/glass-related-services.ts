// Each service page ends with three related service cards before the closing CTA.
type RelatedServiceLink = { label: string; description: string; url: string };

const links: Record<string, RelatedServiceLink> = {
  "frameless-showers": {
    label: "Frameless Showers",
    description: "Custom frameless glass shower doors and enclosures.",
    url: "/services/frameless-showers",
  },
  "window-installation": {
    label: "Window Installation",
    description: "For whole-bathroom or whole-home remodels.",
    url: "/services/window-installation",
  },
  "door-installation": {
    label: "Door Installation",
    description: "Entry, patio, and interior doors.",
    url: "/services/door-installation",
  },
  "window-repair": {
    label: "Window Repair",
    description: "Foggy glass, broken panes, seal failures, and hardware.",
    url: "/services/window-repair",
  },
  "commercial-storefront-glass-installation": {
    label: "Commercial Storefront Glass Installation",
    description:
      "Aluminum framing, fixed glass panels, and storefront doors for new construction, tenant buildouts, and commercial renovations.",
    url: "/services/commercial-storefront-glass-installation",
  },
  "commercial-storefront-glass-replacement-repair": {
    label: "Commercial Storefront Glass Replacement & Repair",
    description:
      "Emergency board-up, broken panel replacement, and storefront glass repair for Charlotte businesses.",
    url: "/services/commercial-storefront-glass-replacement-repair",
  },
  "commercial-door-installation": {
    label: "Commercial Door Installation",
    description:
      "Aluminum entry doors, glass storefront doors, and complete commercial entrance systems.",
    url: "/services/commercial-door-installation",
  },
  "commercial-door-replacement-repair": {
    label: "Commercial Door Replacement & Repair",
    description:
      "Broken glass panels, hardware failure, misaligned frames, and worn closers repaired or replaced fast.",
    url: "/services/commercial-door-replacement-repair",
  },
  "commercial-window-replacement": {
    label: "Commercial Window Replacement",
    description: "Apartment and multi-family window replacement with fast mobilization.",
    url: "/services/commercial-window-replacement",
  },
};

const relatedBySlug: Record<string, string[]> = {
  "services-frameless-showers": ["window-installation", "door-installation", "window-repair"],
  "services-window-installation": ["frameless-showers", "door-installation", "window-repair"],
  "services-door-installation": ["frameless-showers", "window-installation", "window-repair"],
  "services-window-repair": ["frameless-showers", "window-installation", "door-installation"],
  "services-commercial-storefront-glass-installation": [
    "commercial-storefront-glass-replacement-repair",
    "commercial-door-installation",
    "commercial-window-replacement",
  ],
  "services-commercial-storefront-glass-replacement-repair": [
    "commercial-storefront-glass-installation",
    "commercial-door-replacement-repair",
    "commercial-window-replacement",
  ],
  "services-commercial-door-installation": [
    "commercial-door-replacement-repair",
    "commercial-storefront-glass-installation",
    "commercial-storefront-glass-replacement-repair",
  ],
  "services-commercial-door-replacement-repair": [
    "commercial-door-installation",
    "commercial-storefront-glass-replacement-repair",
    "commercial-window-replacement",
  ],
  "services-commercial-window-replacement": [
    "commercial-storefront-glass-installation",
    "commercial-storefront-glass-replacement-repair",
    "commercial-door-replacement-repair",
  ],
};

export function getRelatedServicesProps(slug: string): Record<string, unknown> | null {
  const keys = relatedBySlug[slug];
  if (!keys) return null;
  return {
    title: slug.startsWith("services-commercial-")
      ? "Related Commercial Services"
      : "Related Services",
    sectionBackgroundColor: "#ffffff",
    sectionPaddingTop: "md",
    sectionPaddingBottom: "md",
    links: keys.map((key) => links[key]),
  };
}

export function isRelatedServicesBlock(block: unknown) {
  if (!block || typeof block !== "object") return false;
  const { type, props } = block as { type?: unknown; props?: { title?: unknown } };
  return (
    type === "link-list" &&
    typeof props?.title === "string" &&
    /^Related (Commercial )?Services$/i.test(props.title.trim())
  );
}

// Replaces any existing related services block with the page's three cards,
// placed just before the closing CTA. Returns null for non-service pages.
export function withRelatedServices<T>(slug: string, content: T, makeId: () => string): T | null {
  const props = getRelatedServicesProps(slug);
  if (!props || !content || typeof content !== "object") return null;
  const blocks = (content as { blocks?: unknown }).blocks;
  if (!Array.isArray(blocks)) return null;
  const kept = blocks.filter((block) => !isRelatedServicesBlock(block));
  const ctaIndex = kept.findLastIndex(
    (block) => !!block && typeof block === "object" && (block as { type?: unknown }).type === "cta",
  );
  const insertAt = ctaIndex >= 0 ? ctaIndex : kept.length;
  const related = { id: makeId(), type: "link-list", props };
  return {
    ...content,
    blocks: [...kept.slice(0, insertAt), related, ...kept.slice(insertAt)],
  } as T;
}
