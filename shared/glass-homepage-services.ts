export const GLASS_HOMEPAGE_SERVICES_LAYOUT = {
  variant: "home-service-gallery",
  title: "Made for your home. Installed with care.",
  sectionEyebrow: "Services",
  subtitle:
    "Custom glass and door solutions for every space — from beautiful bathroom upgrades to reliable commercial storefronts. Quality work, expert installation, lasting results.",
  sectionBackgroundColor: "#ffffff",
} as const;

// The homepage lists every service by group. Names are plain text except the
// three core residential services, which link quietly to their pages; the
// "View All Services" button below carries everything else.
export type GlassHomepageServiceItem = { title: string; link?: string };

export const GLASS_HOMEPAGE_SERVICE_GROUPS: ReadonlyArray<{
  title: string;
  imagePath: string;
  items: ReadonlyArray<GlassHomepageServiceItem>;
}> = [
  {
    title: "Residential",
    imagePath: "/services/frameless-showers",
    items: [
      { title: "Frameless Showers", link: "/services/frameless-showers" },
      { title: "Window Installation", link: "/services/window-installation" },
      { title: "Door Installation", link: "/services/door-installation" },
      { title: "Window Repair" },
    ],
  },
  {
    title: "Commercial",
    imagePath: "/services/commercial-storefront-glass-installation",
    items: [
      { title: "Commercial Storefront Glass Installation" },
      { title: "Commercial Storefront Glass Replacement & Repair" },
      { title: "Commercial Door Installation" },
      { title: "Commercial Door Replacement & Repair" },
      { title: "Commercial Window Replacement" },
    ],
  },
];
