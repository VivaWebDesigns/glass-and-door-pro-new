import { describe, expect, it } from "vitest";
import { getRelatedServicesProps, withRelatedServices } from "./glass-related-services";

const slugs = [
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

describe("related services", () => {
  it("gives every service page three other services", () => {
    for (const slug of slugs) {
      const links = getRelatedServicesProps(slug)?.links as { url: string }[];
      expect(links).toHaveLength(3);
      expect(links.map((link) => link.url)).not.toContain(`/${slug.replace("-", "/")}`);
    }
  });

  it("replaces an old block and places the new one before the closing CTA", () => {
    const content = {
      blocks: [
        { type: "faq" },
        { type: "link-list", props: { title: "Related Commercial Services" } },
        { type: "cta" },
      ],
    };
    const result = withRelatedServices(
      "services-commercial-window-replacement",
      content,
      () => "x",
    );
    expect(result?.blocks.map((block) => block.type)).toEqual(["faq", "link-list", "cta"]);
    expect(withRelatedServices("service-areas-matthews", content, () => "x")).toBeNull();
  });
});
