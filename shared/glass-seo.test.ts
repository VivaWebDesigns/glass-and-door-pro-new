import { describe, expect, it } from "vitest";
import {
  buildGlassLocalBusinessLd,
  buildGlassServiceLdForCmsPage,
  getGlassServiceSeoOverride,
  isGlassServicePageSlug,
} from "./glass-seo";

describe("glass SEO helpers", () => {
  it("identifies service-detail pages without treating the services hub as a detail page", () => {
    const serviceDetailSlugs = [
      "services-frameless-showers",
      "services-window-installation",
      "services-door-installation",
      "services-window-repair",
      "services-commercial-storefront-glass-installation",
      "services-commercial-storefront-glass-replacement-repair",
      "services-commercial-door-installation",
      "services-commercial-door-replacement-repair",
      "services-commercial-window-replacement",
    ];

    expect(serviceDetailSlugs.every(isGlassServicePageSlug)).toBe(true);
    expect(isGlassServicePageSlug("services")).toBe(false);
  });

  it("uses the exact public brand name in the business schema", () => {
    const business = buildGlassLocalBusinessLd();
    expect(business).toMatchObject({
      "@type": "HomeAndConstructionBusiness",
      additionalType: "https://www.wikidata.org/wiki/Q664283",
      name: "Glass & Door Pro",
      url: "https://glassanddoorpro.com/",
      logo: "https://glassanddoorpro.com/images/glass-door-pro/brand/logo-full-white-bg.png",
      sameAs: [
        "https://www.google.com/search?kgmid=/g/11nmlbmmkm",
        "https://www.yellowpages.com/charlotte-nc/mip/glass-door-pro-582730252",
        "https://www.manta.com/c/m1hf3j1/glass-door-pro",
        "https://www.provenexpert.com/en-us/glass-door-pro/",
      ],
      foundingDate: "2021",
      founder: { name: "Doug Adams", jobTitle: "Owner" },
      geo: { latitude: 35.147497, longitude: -80.842957 },
      hasMap: expect.stringContaining("35.147497,-80.842957"),
    });
    expect(business.areaServed).toHaveLength(11);
  });

  it("adds service-level areaServed to non-frameless service pages", () => {
    const schema = buildGlassServiceLdForCmsPage({
      slug: "services-window-installation",
      seoDescription: "Window installation",
    });

    expect(schema?.areaServed).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: "Charlotte" }),
        expect.objectContaining({ name: "Monroe" }),
        expect.objectContaining({ name: "Indian Trail" }),
      ]),
    );
  });

  it("provides stronger service SEO defaults", () => {
    expect(getGlassServiceSeoOverride("services-window-installation")).toMatchObject({
      title:
        "Window Installation & Replacement in Charlotte, NC | Glass & Door Pro",
    });
  });

  it("keeps commercial service SEO focused on Charlotte", () => {
    expect(
      getGlassServiceSeoOverride("services-commercial-storefront-glass-installation"),
    ).toMatchObject({
      title: "Storefront Glass Installation in Charlotte, NC | Glass & Door Pro",
      description: expect.stringContaining("Charlotte, NC"),
    });
  });

  it("adds all service child pages to the services hub OfferCatalog", () => {
    const schema = buildGlassServiceLdForCmsPage({
      slug: "services",
      seoDescription: "Meta Description:\nGlass and door services",
    });

    expect(schema?.description).toBe("Glass and door services");
    expect(schema?.hasOfferCatalog).toMatchObject({
      itemListElement: expect.arrayContaining([
        expect.objectContaining({
          itemOffered: expect.objectContaining({
            name: "Commercial Storefront Glass Installation",
            url: "https://glassanddoorpro.com/services/commercial-storefront-glass-installation",
          }),
        }),
        expect.objectContaining({
          itemOffered: expect.objectContaining({
            name: "Commercial Window Replacement",
            url: "https://glassanddoorpro.com/services/commercial-window-replacement",
          }),
        }),
      ]),
    });
    expect(
      (schema?.hasOfferCatalog as { itemListElement: unknown[] }).itemListElement,
    ).toHaveLength(9);
  });

  it("keeps the business record site-wide and puts the city on service-area page schema", () => {
    const businessSchema = buildGlassLocalBusinessLd();
    const serviceSchema = buildGlassServiceLdForCmsPage({
      slug: "service-areas-indian-land",
      seoDescription: "Indian Land service area",
    });

    expect(serviceSchema).toMatchObject({
      "@type": "Service",
      name: "Frameless Glass Shower Door Installer in Indian Land",
      hasOfferCatalog: {
        itemListElement: expect.arrayContaining([
          expect.objectContaining({
            itemOffered: expect.objectContaining({
              name: "Commercial Storefront Glass Installation",
              url: "https://glassanddoorpro.com/services/commercial-storefront-glass-installation",
            }),
          }),
          expect.objectContaining({
            itemOffered: expect.objectContaining({
              name: "Commercial Window Replacement",
              url: "https://glassanddoorpro.com/services/commercial-window-replacement",
            }),
          }),
        ]),
      },
    });
    expect(
      (serviceSchema?.hasOfferCatalog as { itemListElement: unknown[] }).itemListElement,
    ).toHaveLength(9);
    expect(serviceSchema?.areaServed).toMatchObject({
      "@type": "City",
      name: "Indian Land",
      containedInPlace: { "@type": "State", name: "South Carolina" },
    });
    expect(businessSchema.areaServed).toHaveLength(11);
    expect(businessSchema.openingHoursSpecification).toEqual([
      expect.objectContaining({ opens: "07:00", closes: "19:00" }),
    ]);
  });
});
