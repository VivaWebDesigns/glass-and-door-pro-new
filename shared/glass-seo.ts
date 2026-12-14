import { HOME_SOCIAL_IMAGE, SERVICES_HERO_IMAGE } from "./glass-hero-images";
import type { CmsPage } from "./schema";
import { normalizeSeoDescription } from "./seo-description";
import { getGlassLocationSearchCopy } from "./glass-location-search";

export type JsonLdObject = Record<string, unknown>;

export const GLASS_SITE_URL = "https://glassanddoorpro.com";
export const GLASS_BUSINESS_ID = `${GLASS_SITE_URL}/#business`;
export const GLASS_DEFAULT_OG_IMAGE = "/images/glass-door-pro/brand/logo-og-1200x630-white-bg.png";
export const GLASS_LOGO = "/images/glass-door-pro/brand/logo-full-white-bg.png";
export const GLASS_GOOGLE_PROFILE_URL = "https://www.google.com/search?kgmid=/g/11nmlbmmkm";
export const GLASS_MAPS_URL =
  "https://www.google.com/maps/place/Glass+%26+Door+Pro/@35.147497,-80.842957,17z/data=!3m1!4b1!4m6!3m5!1s0x885431aeeb05114b:0xf1416ba2a06e55d3!8m2!3d35.147497!4d-80.842957!16s%2Fg%2F11nmlbmmkm";
export const GLASS_LEGAL_NOINDEX_SLUGS = ["privacy-policy", "terms-of-service"] as const;

export function isGlassLegalNoindexSlug(slug: string) {
  return (GLASS_LEGAL_NOINDEX_SLUGS as readonly string[]).includes(slug);
}

const cityServiceOffers = [
  ["Frameless Shower Door Installation", "/services/frameless-showers"],
  ["Window Installation", "/services/window-installation"],
  ["Door Installation", "/services/door-installation"],
  ["Window Repair", "/services/window-repair"],
  [
    "Commercial Storefront Glass Installation",
    "/services/commercial-storefront-glass-installation",
  ],
  [
    "Commercial Storefront Glass Replacement & Repair",
    "/services/commercial-storefront-glass-replacement-repair",
  ],
  ["Commercial Door Installation", "/services/commercial-door-installation"],
  ["Commercial Door Replacement & Repair", "/services/commercial-door-replacement-repair"],
  ["Commercial Window Replacement", "/services/commercial-window-replacement"],
] as const;

const serviceHubOffers = [
  ["Frameless Showers", "/services/frameless-showers"],
  ["Window Installation", "/services/window-installation"],
  ["Window Repair", "/services/window-repair"],
  ["Door Installation", "/services/door-installation"],
  [
    "Commercial Storefront Glass Installation",
    "/services/commercial-storefront-glass-installation",
  ],
  [
    "Commercial Storefront Glass Replacement & Repair",
    "/services/commercial-storefront-glass-replacement-repair",
  ],
  ["Commercial Door Installation", "/services/commercial-door-installation"],
  ["Commercial Door Replacement & Repair", "/services/commercial-door-replacement-repair"],
  ["Commercial Window Replacement", "/services/commercial-window-replacement"],
] as const;

export const HOME_LINK_PREVIEW = {
  title: "Glass & Door Pro | Charlotte Windows, Doors & Showers",
  description:
    "Get a free quote from Doug for window installation, entry doors or custom frameless showers in Charlotte, NC.",
  image: HOME_SOCIAL_IMAGE,
  alt: "Black-framed windows and a glass entry door on a white brick home",
  width: "1200",
  height: "630",
};

export const GLASS_HUB_SEO = {
  services: {
    title: "Glass, Window & Door Services in Charlotte, NC | Glass & Door Pro",
    description:
      "Explore frameless showers, window installation and repair, entry doors, and commercial glass services in Charlotte, NC. Get a free quote from Doug.",
  },
  gallery: {
    title: "Glass, Window & Door Project Gallery | Glass & Door Pro",
    description:
      "See photos of frameless showers, replacement windows, entry doors, and commercial glass projects by Glass & Door Pro in the Charlotte area.",
  },
  reviews: {
    title: "Charlotte Customer Reviews | Glass & Door Pro",
    description:
      "Read what Charlotte homeowners and business owners say about Doug’s work on frameless showers, windows, doors, and commercial glass.",
  },
  "service-areas": {
    title: "Greater Charlotte Service Areas | Glass & Door Pro",
    description:
      "Explore Glass & Door Pro service areas across Charlotte, Union County, and nearby South Carolina for showers, windows, doors, repairs, and commercial glass.",
  },
};

export function getGlassTwitterSite(slug: string) {
  return [
    "services-window-installation",
    "services-window-repair",
    "services-door-installation",
  ].includes(slug)
    ? "@GlassDoorPro"
    : null;
}

const glassServiceAreas = [
  ["Charlotte", "North Carolina"],
  ["Monroe", "North Carolina"],
  ["Indian Trail", "North Carolina"],
  ["Matthews", "North Carolina"],
  ["Waxhaw", "North Carolina"],
  ["Weddington", "North Carolina"],
  ["Wesley Chapel", "North Carolina"],
  ["Stallings", "North Carolina"],
  ["Pineville", "North Carolina"],
  ["Fort Mill", "South Carolina"],
  ["Indian Land", "South Carolina"],
] as const;

function city(name: string, state = "North Carolina") {
  return {
    "@type": "City",
    name,
    containedInPlace: { "@type": "State", name: state },
  };
}

function buildGlassServiceAreaServed() {
  return glassServiceAreas.map(([name, state]) => city(name, state));
}

const servicePageNames: Record<
  string,
  {
    serviceType: string;
    name: string;
    description?: string;
    seoTitle?: string;
    seoDescription?: string;
    // Show seoTitle exactly as written, without the " | Glass & Door Pro" suffix.
    unbrandedTitle?: boolean;
    offerCatalogName?: string;
    offers?: string[];
    schemaAreaServed?: string[];
  }
> = {
  "services-frameless-showers": {
    serviceType: "Frameless Glass Shower Door Installation",
    name: "Custom Frameless Shower Door Installation",
    seoTitle: "Frameless Glass Shower Door Installation Charlotte NC",
    seoDescription:
      "Custom frameless glass shower doors measured, built and installed by Doug, with 15+ years of experience. Serving Charlotte, Matthews, Indian Trail, Waxhaw & Monroe.",
    unbrandedTitle: true,
    description:
      'Custom frameless glass shower door measurement, design, and installation. Tempered safety glass in 3/8" and 1/2" thicknesses, low-iron glass available, premium hardware in multiple finishes. Serving the greater Charlotte, NC metro and surrounding areas.',
  },
  "services-window-installation": {
    serviceType: "Window Installation & Replacement",
    name: "Window Installation & Replacement",
    seoTitle: "Window Installation & Replacement in Charlotte, NC | Glass & Door Pro",
    seoDescription:
      "Get a free quote for window installation and replacement in Charlotte, NC. Work directly with Doug from the first measurement to the final fit.",
    description:
      "Professional residential window installation and replacement serving Charlotte, Monroe, Indian Trail, Matthews, Waxhaw, and surrounding communities in the greater Charlotte metro area.",
    offerCatalogName: "Window Installation Services",
    schemaAreaServed: ["Charlotte", "Monroe", "Indian Trail", "Matthews", "Waxhaw"],
    offers: [
      "Double-Hung Window Replacement",
      "Casement Window Installation",
      "Sliding Window Replacement",
      "Picture Window Installation",
      "Bay Window Installation",
      "Energy-Efficient Window Replacement",
    ],
  },
  "services-door-installation": {
    serviceType: "Door Installation",
    name: "Door Installation",
    seoTitle: "Door Installation in Charlotte, NC | Glass & Door Pro",
    seoDescription:
      "Need a new entry, patio, or storm door in Charlotte, NC? Doug measures the opening and installs your door for a secure fit and smooth operation.",
    description:
      "Residential door installation services including entry doors, patio doors, storm doors, French doors, and exterior doors throughout Charlotte, Monroe, and the greater Charlotte metro area.",
    offerCatalogName: "Door Installation Services",
    schemaAreaServed: ["Charlotte", "Monroe", "Indian Trail", "Matthews", "Waxhaw"],
    offers: [
      "Entry Door Installation",
      "Patio Door Installation",
      "Storm Door Installation",
      "French Door Installation",
      "Exterior Door Replacement",
      "Door Frame Repair & Replacement",
    ],
  },
  "services-window-repair": {
    serviceType: "Window Repair",
    name: "Window Repair",
    seoTitle: "Window Repair in Charlotte, NC | Glass & Door Pro",
    seoDescription:
      "Get window repair in Charlotte, NC for foggy panes, broken seals, cracked glass, and faulty hardware. Ask Doug if your window can be repaired.",
    description:
      "Residential window repair services including foggy glass replacement, broken seal repair, IGU replacement, hardware repair, and weatherstripping. Serving Charlotte, Monroe, and the greater Charlotte metro area.",
    offerCatalogName: "Window Repair Services",
    schemaAreaServed: ["Charlotte", "Monroe", "Indian Trail", "Matthews", "Waxhaw"],
    offers: [
      "Foggy Window Repair",
      "Insulated Glass Unit (IGU) Replacement",
      "Broken Window Glass Replacement",
      "Window Hardware Repair",
      "Window Weatherstripping Replacement",
      "Window Screen Replacement",
    ],
  },
  "services-commercial-storefront-glass-installation": {
    serviceType: "Commercial Storefront Glass Installation",
    name: "Commercial Storefront Glass Installation",
    seoTitle: "Storefront Glass Installation in Charlotte, NC | Glass & Door Pro",
    seoDescription:
      "Plan your storefront glass installation in Charlotte, NC. Get aluminum framing, fixed glass panels, and entry doors for a new build or renovation.",
    description:
      "Commercial storefront glass installation for new construction, tenant buildouts, and commercial renovations in Charlotte, NC. Aluminum framing systems, fixed glass panels, and commercial glass doors.",
    offerCatalogName: "Commercial Storefront Glass Installation Services",
    schemaAreaServed: ["Charlotte"],
    offers: [
      "Aluminum Storefront Framing Installation",
      "Commercial Glass Panel Installation",
      "Commercial Glass Storefront Door Installation",
      "Tenant Buildout Glazing",
      "Commercial Renovation Glass Installation",
      "Commercial Entrance System Installation",
    ],
  },
  "services-commercial-storefront-glass-replacement-repair": {
    serviceType: "Commercial Storefront Glass Replacement & Repair",
    name: "Commercial Storefront Glass Replacement & Repair",
    seoTitle: "Storefront Glass Repair in Charlotte, NC | Glass & Door Pro",
    seoDescription:
      "Broken storefront glass in Charlotte, NC? Call (704) 771-6111 for emergency board-up, glass repair, and replacement for your commercial property.",
    description:
      "Emergency storefront glass board-up, repair, and replacement for Charlotte businesses. Broken storefront glass secured and replaced fast by a local owner-operator.",
    offerCatalogName: "Commercial Storefront Glass Replacement & Repair Services",
    schemaAreaServed: ["Charlotte"],
    offers: [
      "Emergency Storefront Glass Board-Up",
      "Commercial Storefront Glass Replacement",
      "Cracked Storefront Glass Repair",
      "Storefront Frame Damage Assessment",
      "Commercial Glass Specification & Upgrade",
      "Scheduled Storefront Glass Maintenance",
    ],
  },
  "services-commercial-door-installation": {
    serviceType: "Commercial Door Installation",
    name: "Commercial Door Installation",
    seoTitle: "Commercial Door Installation in Charlotte, NC | Glass & Door Pro",
    seoDescription:
      "Commercial door installation in Charlotte, NC. Aluminum entry doors, glass storefront doors, and entrance systems for new builds, buildouts, and renovations.",
    description:
      "Commercial door installation for new construction, tenant buildouts, and business renovations in Charlotte, NC. Aluminum entry doors, glass storefront doors, and complete commercial entrance systems.",
    offerCatalogName: "Commercial Door Installation Services",
    schemaAreaServed: ["Charlotte"],
    offers: [
      "Aluminum Storefront Entry Door Installation",
      "Commercial Glass Door Installation",
      "ADA-Compliant Commercial Entrance Installation",
      "Tenant Buildout Entry Door Installation",
      "Multi-Door Entrance System Installation",
      "Commercial Door Hardware Installation",
    ],
  },
  "services-commercial-door-replacement-repair": {
    serviceType: "Commercial Door Replacement & Repair",
    name: "Commercial Door Replacement & Repair",
    seoTitle: "Commercial Door Repair in Charlotte, NC | Glass & Door Pro",
    seoDescription:
      "Get commercial door repair in Charlotte, NC for damaged glass, worn closers, and faulty hardware. Doug also replaces doors and repairs frames.",
    description:
      "Commercial door repair and replacement for Charlotte businesses. Broken glass panels, hardware failures, misaligned frames, and worn closers repaired fast by a local owner-operator.",
    offerCatalogName: "Commercial Door Replacement & Repair Services",
    schemaAreaServed: ["Charlotte"],
    offers: [
      "Commercial Door Glass Panel Replacement",
      "Commercial Door Closer Repair & Replacement",
      "Misaligned Commercial Door Repair",
      "Commercial Door Lock & Latch Repair",
      "Commercial Door Threshold & Weatherstripping Replacement",
      "Full Commercial Door Replacement",
    ],
  },
  "services-commercial-window-replacement": {
    serviceType: "Apartment & Multi-Family Window Replacement",
    name: "Apartment & Multi-Family Window Replacement",
    seoTitle: "Multi-Family Window Replacement in Charlotte, NC | Glass & Door Pro",
    seoDescription:
      "Get a quote for multi-family window replacement in Charlotte, NC. Doug helps apartment managers and builders replace damaged or incorrectly sized windows.",
    description:
      "Fast apartment and multi-family window replacement in Charlotte, NC. Wrong windows ordered, construction damage, pre-occupancy replacement, and warranty period issues resolved quickly by a local owner-operator.",
    offerCatalogName: "Apartment & Multi-Family Window Replacement Services",
    schemaAreaServed: ["Charlotte"],
    offers: [
      "Wrong Window Order Replacement",
      "Construction Damage Window Replacement",
      "Pre-Occupancy Window Replacement",
      "Warranty Period Window Replacement",
      "Unit Turnover Window Replacement",
      "Multi-Unit Window Replacement Projects",
    ],
  },
};

const cityPageData: Record<string, { city: string; state: string }> = {
  "areas-served-monroe-nc": {
    city: "Monroe",
    state: "North Carolina",
  },
  "areas-served-charlotte-nc": {
    city: "Charlotte",
    state: "North Carolina",
  },
  "service-areas-indian-trail": {
    city: "Indian Trail",
    state: "North Carolina",
  },
  "service-areas-stallings": {
    city: "Stallings",
    state: "North Carolina",
  },
  "service-areas-wesley-chapel": {
    city: "Wesley Chapel",
    state: "North Carolina",
  },
  "service-areas-waxhaw": {
    city: "Waxhaw",
    state: "North Carolina",
  },
  "service-areas-matthews": {
    city: "Matthews",
    state: "North Carolina",
  },
  "service-areas-weddington": {
    city: "Weddington",
    state: "North Carolina",
  },
  "service-areas-indian-land": {
    city: "Indian Land",
    state: "South Carolina",
  },
  "service-areas-fort-mill": {
    city: "Fort Mill",
    state: "South Carolina",
  },
  "service-areas-pineville": {
    city: "Pineville",
    state: "North Carolina",
  },
};

export function absoluteGlassUrl(path: string | null | undefined, siteUrl = GLASS_SITE_URL) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  return `${siteUrl.replace(/\/$/, "")}${path.startsWith("/") ? "" : "/"}${path}`;
}

export function getCmsPublicPath(slug: string) {
  if (!slug || slug === "home") return "/";
  if (slug.startsWith("services-")) return `/services/${slug.replace(/^services-/, "")}`;
  if (slug === "areas-served-charlotte-nc") return "/service-areas/charlotte";
  if (slug === "areas-served-monroe-nc") return "/service-areas/monroe";
  if (slug.startsWith("service-areas-"))
    return `/service-areas/${slug.replace(/^service-areas-/, "")}`;
  if (slug.startsWith("areas-served-"))
    return `/areas-served/${slug.replace(/^areas-served-/, "")}`;
  return `/${slug}`;
}

export function getCmsSlugForPublicPath(pathname: string) {
  if (pathname === "/") return "home";

  const serviceMatch = pathname.match(/^\/services\/([^/]+)$/);
  if (serviceMatch) return `services-${serviceMatch[1]}`;

  const serviceAreaMatch = pathname.match(/^\/service-areas\/([^/]+)$/);
  if (serviceAreaMatch) {
    if (serviceAreaMatch[1] === "charlotte") return "areas-served-charlotte-nc";
    if (serviceAreaMatch[1] === "monroe") return "areas-served-monroe-nc";
    return `service-areas-${serviceAreaMatch[1]}`;
  }

  const areaMatch = pathname.match(/^\/areas-served\/([^/]+)$/);
  if (areaMatch) return `areas-served-${areaMatch[1]}`;

  const slug = pathname.replace(/^\/+/, "");
  return slug && !slug.includes("/") ? slug : null;
}

export function getGlassServiceSeoOverride(slug: string) {
  const serviceData = servicePageNames[slug];
  if (!serviceData?.seoTitle && !serviceData?.seoDescription) return null;
  return {
    title: serviceData.seoTitle,
    description: serviceData.seoDescription,
    unbrandedTitle: serviceData.unbrandedTitle === true,
  };
}

export function getGlassPageSeo(slug: string) {
  if (Object.hasOwn(GLASS_HUB_SEO, slug)) {
    return GLASS_HUB_SEO[slug as keyof typeof GLASS_HUB_SEO];
  }
  return getGlassServiceSeoOverride(slug);
}

export function getGlassShareImage(slug: string, pageImage?: string | null) {
  return slug === "services" ? SERVICES_HERO_IMAGE : pageImage;
}

export function isGlassServicePageSlug(slug: string) {
  return Boolean(servicePageNames[slug]);
}

const businessServiceNames: Record<string, string> = {
  "/services/frameless-showers": "Frameless Shower Door Installation",
  "/services/window-installation": "Window Installation & Replacement",
  "/services/door-installation": "Residential Door Installation",
};

const businessExpertise = [
  "Glass installation and glazing",
  "Frameless shower doors",
  "Custom glass shower enclosures",
  "Semi-frameless shower doors",
  "Sliding glass shower doors",
  "Tempered safety glass",
  "Low-iron glass",
  "Residential window installation",
  "Replacement windows",
  "Energy-efficient window installation",
  "Insulated glass unit replacement",
  "Foggy window repair",
  "Broken window glass replacement",
  "Window seal failure",
  "Residential door installation",
  "Entry door installation",
  "Patio door installation",
  "Storm door installation",
  "French door installation",
  "Door frame repair and replacement",
  "Commercial storefront glass installation",
  "Commercial storefront glass replacement",
  "Commercial storefront glass repair",
  "Aluminum storefront system installation",
  "Commercial glazing",
  "Emergency glass board-up",
  "Commercial door installation",
  "Commercial door replacement",
  "Commercial door repair",
  "Commercial glass door installation",
  "Aluminum entrance door installation",
  "Commercial door hardware installation and replacement",
  "Commercial door frame repair and alignment",
  "Commercial window replacement",
  "Apartment and multi-family window replacement",
  "New construction window replacement",
];

const businessImages = [
  "frameless-showers/01.webp",
  "windows/11.webp",
  "doors/04.webp",
  "commercial-glass/commercial-storefront-glass-installation.webp",
];

// The GBP website link points to the homepage. Its full business record is also
// the Organization, with the same identity used by every publisher and provider.
export function buildGlassSiteLd(isHome: boolean, siteUrl = GLASS_SITE_URL): JsonLdObject[] {
  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${GLASS_SITE_URL}/#website`,
    name: "Glass & Door Pro",
    alternateName: ["Glass and Door Pro", "glassanddoorpro.com"],
    url: `${GLASS_SITE_URL}/`,
    publisher: { "@id": GLASS_BUSINESS_ID },
  };

  if (isHome) {
    return [
      website,
      buildGlassLocalBusinessLd(siteUrl),
      {
        "@context": "https://schema.org",
        "@type": "Service",
        "@id": `${GLASS_SITE_URL}/#service`,
        name: "Glass, Window & Door Installation and Repair",
        serviceType: "Residential and commercial glass, window and door services",
        url: `${GLASS_SITE_URL}/`,
        provider: { "@id": GLASS_BUSINESS_ID },
      },
    ];
  }

  return [
    website,
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": GLASS_BUSINESS_ID,
      name: "Glass & Door Pro",
      url: `${GLASS_SITE_URL}/`,
      logo: absoluteGlassUrl(GLASS_LOGO, siteUrl),
    },
  ];
}

export function buildGlassLocalBusinessLd(siteUrl = GLASS_SITE_URL): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    additionalType: "https://www.wikidata.org/wiki/Q664283",
    "@id": GLASS_BUSINESS_ID,
    name: "Glass & Door Pro",
    url: `${GLASS_SITE_URL}/`,
    telephone: "+1-704-771-6111",
    email: "Doug@GlassandDoorPro.com",
    logo: absoluteGlassUrl(GLASS_LOGO, siteUrl),
    image: businessImages.map((path) =>
      absoluteGlassUrl(`/images/glass-door-pro/gallery/${path}`, siteUrl),
    ),
    description: [
      "Glass & Door Pro is an owner-operated glass, window, and door company based in Charlotte, NC. We specialize in custom frameless shower doors and glass enclosures. We also install, replace, and repair residential windows and install entry, patio, storm, and French doors.",
      "For commercial properties, we install and repair storefront glass and provide emergency board-up services. We install, repair, and replace commercial doors. We also replace windows in apartments and multi-family buildings.",
      "Owner Doug Adams brings more than 15 years of industry experience to every project. We serve Greater Charlotte and surrounding communities in North and South Carolina.",
    ].join("\n\n"),
    foundingDate: "2021",
    founder: {
      "@type": "Person",
      "@id": `${GLASS_SITE_URL}/#doug-adams`,
      name: "Doug Adams",
      jobTitle: "Owner",
      worksFor: { "@id": GLASS_BUSINESS_ID },
    },
    knowsAbout: businessExpertise,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Glass, Window & Door Services",
      itemListElement: serviceHubOffers.map(([name, path]) => {
        const url = absoluteGlassUrl(path, siteUrl);
        return {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            "@id": `${url}#service`,
            name: businessServiceNames[path] ?? name,
            url,
          },
        };
      }),
    },
    sameAs: [
      GLASS_GOOGLE_PROFILE_URL,
      "https://www.yellowpages.com/charlotte-nc/mip/glass-door-pro-582730252",
      "https://www.manta.com/c/m1hf3j1/glass-door-pro",
      "https://www.provenexpert.com/en-us/glass-door-pro/",
    ],
    hasMap: GLASS_MAPS_URL,
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: "6135 Park South Drive Suite 542",
      addressLocality: "Charlotte",
      addressRegion: "NC",
      postalCode: "28210",
      addressCountry: "US",
    },
    geo: { "@type": "GeoCoordinates", latitude: 35.147497, longitude: -80.842957 },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "07:00",
        closes: "19:00",
      },
    ],
    areaServed: buildGlassServiceAreaServed(),
  };
}

export function buildGlassServiceLdForCmsPage(
  page: Pick<CmsPage, "slug" | "seoDescription">,
  siteUrl = GLASS_SITE_URL,
): JsonLdObject | null {
  const seoDescription = normalizeSeoDescription(page.seoDescription);
  const cityData = cityPageData[page.slug];
  if (cityData) {
    const locationCopy = getGlassLocationSearchCopy(page.slug);
    return {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${absoluteGlassUrl(getCmsPublicPath(page.slug), siteUrl)}#service`,
      name: locationCopy?.title,
      description: locationCopy?.description,
      provider: { "@id": GLASS_BUSINESS_ID },
      areaServed: {
        "@type": "City",
        name: cityData.city,
        containedInPlace: { "@type": "State", name: cityData.state },
      },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Glass and Door Services",
        itemListElement: cityServiceOffers.map(([name, path]) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            "@id": `${absoluteGlassUrl(path, siteUrl)}#service`,
            name,
            url: absoluteGlassUrl(path, siteUrl),
          },
        })),
      },
    };
  }

  if (page.slug === "services") {
    return {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${absoluteGlassUrl("/services", siteUrl)}#service`,
      serviceType: "Glass and Door Services",
      name: "Glass and Door Services",
      description: seoDescription || undefined,
      provider: { "@id": GLASS_BUSINESS_ID },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Glass and Door Services",
        itemListElement: serviceHubOffers.map(([name, path]) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            "@id": `${absoluteGlassUrl(path, siteUrl)}#service`,
            name,
            url: absoluteGlassUrl(path, siteUrl),
          },
        })),
      },
    };
  }

  const serviceData = servicePageNames[page.slug];
  if (!serviceData) return null;
  const explicitAreaServed = serviceData.schemaAreaServed?.map((name) => city(name));

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${absoluteGlassUrl(getCmsPublicPath(page.slug), siteUrl)}#service`,
    serviceType: serviceData.serviceType,
    name: serviceData.name,
    description: serviceData.description || seoDescription || undefined,
    provider: { "@id": GLASS_BUSINESS_ID },
    areaServed:
      explicitAreaServed?.length === 1
        ? explicitAreaServed[0]
        : explicitAreaServed?.length
          ? explicitAreaServed
          : buildGlassServiceAreaServed(),
    ...(serviceData.offers?.length
      ? {
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: serviceData.offerCatalogName || `${serviceData.name} Services`,
            itemListElement: serviceData.offers.map((name) => ({
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name,
              },
            })),
          },
        }
      : {
          offers: {
            "@type": "Offer",
            availability: "https://schema.org/InStock",
            url: absoluteGlassUrl(getCmsPublicPath(page.slug), siteUrl),
          },
        }),
  };
}

export function buildGlassBreadcrumbItems(
  page: Pick<CmsPage, "slug" | "title">,
  siteUrl = GLASS_SITE_URL,
) {
  const publicPath = getCmsPublicPath(page.slug);
  const canonicalUrl = publicPath === "/" ? `${siteUrl}/` : absoluteGlassUrl(publicPath, siteUrl);

  if (page.slug.startsWith("services-")) {
    return [
      { name: "Home", url: `${siteUrl}/` },
      { name: "Services", url: `${siteUrl}/services` },
      { name: page.title, url: canonicalUrl },
    ];
  }

  if (page.slug.startsWith("areas-served-") || page.slug.startsWith("service-areas-")) {
    return [
      { name: "Home", url: `${siteUrl}/` },
      { name: "Service Areas", url: `${siteUrl}/service-areas` },
      { name: page.title, url: canonicalUrl },
    ];
  }

  return [
    { name: "Home", url: `${siteUrl}/` },
    { name: page.title, url: canonicalUrl },
  ];
}
